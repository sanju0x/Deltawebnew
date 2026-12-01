"use strict";

const { randomBytes } = require("node:crypto");
const mysql = require("mysql2/promise");

let pool;
let initialized;
const locks = new Map();
const uniqueIndexes = new Map();

function statement(sql) {
    const configuredTimeout = Number(process.env.MYSQL_QUERY_TIMEOUT_MS || 15000);
    const timeout = Number.isFinite(configuredTimeout) ? Math.min(120000, Math.max(1000, configuredTimeout)) : 15000;
    return { sql, timeout };
}

function configured() {
    return !!(process.env.MYSQL_HOST && process.env.MYSQL_USER && process.env.MYSQL_DATABASE);
}

function isDocumentId(value) {
    return typeof value === "string" && /^[a-f0-9]{24}$/i.test(value);
}

function getPool() {
    if (!configured()) throw new Error("MYSQL_HOST, MYSQL_USER and MYSQL_DATABASE are required");
    if (!pool) pool = mysql.createPool({
        host: process.env.MYSQL_HOST,
        port: Number(process.env.MYSQL_PORT || 3306),
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD || "",
        database: process.env.MYSQL_DATABASE,
        waitForConnections: true,
        connectionLimit: Number(process.env.MYSQL_POOL_SIZE || 10),
        enableKeepAlive: true,
        charset: "utf8mb4",
        timezone: "Z",
        supportBigNumbers: true
    });
    return pool;
}

async function initialize() {
    if (!initialized) initialized = getPool().query(statement(`CREATE TABLE IF NOT EXISTS delta_documents (
        namespace_name VARCHAR(64) NOT NULL,
        collection_name VARCHAR(64) NOT NULL,
        document_id VARCHAR(191) NOT NULL,
        document JSON NOT NULL,
        updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        PRIMARY KEY (namespace_name, collection_name, document_id),
        KEY idx_delta_documents_collection (namespace_name, collection_name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`)).catch(error => {
        initialized = undefined;
        throw error;
    });
    await initialized;
}

function clone(value) {
    if (value === undefined) return undefined;
    return JSON.parse(JSON.stringify(value));
}

function comparable(value) {
    if (value instanceof Date) return value.getTime();
    if (typeof value === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(value)) return Date.parse(value);
    return value;
}

function getPath(source, path) {
    return path.split(".").reduce((value, key) => value == null ? undefined : value[key], source);
}

function setPath(target, path, value) {
    const keys = path.split(".");
    let node = target;
    for (const key of keys.slice(0, -1)) {
        if (!node[key] || typeof node[key] !== "object" || Array.isArray(node[key])) node[key] = {};
        node = node[key];
    }
    node[keys.at(-1)] = clone(value);
}

function unsetPath(target, path) {
    const keys = path.split(".");
    const parent = keys.slice(0, -1).reduce((value, key) => value?.[key], target);
    if (parent && typeof parent === "object") delete parent[keys.at(-1)];
}

function same(left, right) {
    left = comparable(left);
    right = comparable(right);
    if (left === right) return true;
    return left != null && right != null && typeof left === "object" && typeof right === "object" && JSON.stringify(left) === JSON.stringify(right);
}

function condition(value, expected) {
    if (!expected || typeof expected !== "object" || Array.isArray(expected) || expected instanceof Date) {
        return Array.isArray(value) ? value.some(item => same(item, expected)) : same(value, expected);
    }
    for (const [operator, operand] of Object.entries(expected)) {
        const current = comparable(value), wanted = comparable(operand);
        const values = Array.isArray(value) ? value : [value];
        if (operator === "$in" && !values.some(currentValue => operand.some(item => same(currentValue, item)))) return false;
        if (operator === "$nin" && values.some(currentValue => operand.some(item => same(currentValue, item)))) return false;
        if (operator === "$ne" && same(value, operand)) return false;
        if (operator === "$gt" && !(current > wanted)) return false;
        if (operator === "$gte" && !(current >= wanted)) return false;
        if (operator === "$lt" && !(current < wanted)) return false;
        if (operator === "$lte" && !(current <= wanted)) return false;
        if (operator === "$exists" && ((value !== undefined) !== !!operand)) return false;
    }
    return true;
}

function matches(document, filter = {}) {
    return Object.entries(filter).every(([key, expected]) => {
        if (key === "$or") return expected.some(item => matches(document, item));
        if (key === "$and") return expected.every(item => matches(document, item));
        return condition(getPath(document, key), expected);
    });
}

function expression(value, document) {
    if (typeof value === "string" && value.startsWith("$")) return getPath(document, value.slice(1));
    if (!value || typeof value !== "object" || Array.isArray(value)) return value;
    if ("$add" in value) return value.$add.reduce((sum, item) => sum + Number(expression(item, document) || 0), 0);
    if ("$max" in value) return Math.max(...value.$max.map(item => Number(expression(item, document) ?? -Infinity)));
    if ("$min" in value) return Math.min(...value.$min.map(item => Number(expression(item, document) ?? Infinity)));
    if ("$gte" in value) return comparable(expression(value.$gte[0], document)) >= comparable(expression(value.$gte[1], document));
    if ("$cond" in value) return expression(value.$cond[expression(value.$cond[0], document) ? 1 : 2], document);
    return value;
}

function applyUpdate(document, update, inserted = false) {
    const next = clone(document);
    if (Array.isArray(update)) {
        for (const stage of update) if (stage.$set) {
            const before = clone(next);
            for (const [key, value] of Object.entries(stage.$set)) setPath(next, key, expression(value, before));
        }
        return next;
    }
    for (const [key, value] of Object.entries(update.$set || {})) setPath(next, key, value);
    if (inserted) for (const [key, value] of Object.entries(update.$setOnInsert || {})) setPath(next, key, value);
    for (const key of Object.keys(update.$unset || {})) unsetPath(next, key);
    for (const [key, value] of Object.entries(update.$inc || {})) setPath(next, key, Number(getPath(next, key) || 0) + Number(value));
    for (const [key, value] of Object.entries(update.$push || {})) {
        const array = getPath(next, key);
        setPath(next, key, [...(Array.isArray(array) ? array : []), value]);
    }
    return next;
}

function project(document, projection) {
    if (document == null) return null;
    if (!projection) return clone(document);
    const included = Object.entries(projection).filter(([, value]) => value !== 0);
    if (included.length) {
        const result = {};
        if (projection._id !== 0 && document._id !== undefined) result._id = document._id;
        for (const [key, value] of included) {
            if (key === "_id") continue;
            if (value && typeof value === "object" && "$size" in value) setPath(result, key, (getPath(document, value.$size.slice(1)) || []).length);
            else if (getPath(document, key) !== undefined) setPath(result, key, getPath(document, key));
        }
        return result;
    }
    const result = clone(document);
    for (const [key, value] of Object.entries(projection)) if (value === 0) unsetPath(result, key);
    return result;
}

function sortDocuments(documents, specification = {}) {
    const entries = Object.entries(specification);
    return documents.sort((left, right) => {
        for (const [key, direction] of entries) {
            const a = comparable(getPath(left, key)), b = comparable(getPath(right, key));
            if (same(a, b)) continue;
            if (a == null) return -1 * direction;
            if (b == null) return direction;
            return (a < b ? -1 : 1) * direction;
        }
        return 0;
    });
}

async function locked(key, work) {
    const previous = locks.get(key) || Promise.resolve();
    let release;
    const current = new Promise(resolve => { release = resolve; });
    const chain = previous.then(() => current);
    locks.set(key, chain);
    await previous;
    try { return await work(); }
    finally { release(); if (locks.get(key) === chain) locks.delete(key); }
}

class Cursor {
    constructor(documents, projection) { this.documents = documents; this.projectionValue = projection; this.offset = 0; this.maximum = Infinity; }
    sort(value) { sortDocuments(this.documents, value); return this; }
    project(value) { this.projectionValue = value; return this; }
    skip(value) { this.offset = value; return this; }
    limit(value) { this.maximum = value; return this; }
    async toArray() { return this.documents.slice(this.offset, this.offset + this.maximum).map(row => project(row, this.projectionValue)); }
}

class Collection {
    constructor(namespace, name) { this.namespace = namespace; this.name = name; this.key = namespace + ":" + name; }
    async rows() {
        await initialize();
        const [rows] = await getPool().execute(statement("SELECT document FROM delta_documents WHERE namespace_name = ? AND collection_name = ?"), [this.namespace, this.name]);
        return rows.map(row => typeof row.document === "string" ? JSON.parse(row.document) : row.document);
    }
    async save(document) {
        await initialize();
        await this.assertUnique(document);
        await getPool().execute(statement(`INSERT INTO delta_documents (namespace_name, collection_name, document_id, document)
            VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE document = VALUES(document)`),
        [this.namespace, this.name, String(document._id), JSON.stringify(document)]);
    }
    async assertUnique(document) {
        for (const keys of uniqueIndexes.get(this.key) || []) {
            const duplicate = (await this.rows()).find(row => String(row._id) !== String(document._id) && keys.every(key => same(getPath(row, key), getPath(document, key))));
            if (duplicate) {
                const error = new Error(`Duplicate value for unique index on ${keys.join(", ")}`);
                error.code = 11000;
                throw error;
            }
        }
    }
    find(filter = {}, options = {}) { return new Cursor([], options.projection).tap = undefined; }
    async findOne(filter = {}, options = {}) { return project((await this.rows()).find(row => matches(row, filter)), options.projection); }
    async insertOne(input) {
        return locked(this.key, async () => {
            const document = clone(input);
            document._id ??= randomBytes(12).toString("hex");
            await initialize();
            await this.assertUnique(document);
            try { await getPool().execute(statement("INSERT INTO delta_documents (namespace_name, collection_name, document_id, document) VALUES (?, ?, ?, ?)"), [this.namespace, this.name, String(document._id), JSON.stringify(document)]); }
            catch (error) { if (error?.code === "ER_DUP_ENTRY") error.code = 11000; throw error; }
            return { acknowledged: true, insertedId: document._id };
        });
    }
    async updateOne(filter, update, options = {}) { return this.update(filter, update, options, false); }
    async updateMany(filter, update, options = {}) { return this.update(filter, update, options, true); }
    async update(filter, update, options, many) {
        return locked(this.key, async () => {
            const rows = await this.rows();
            const selected = rows.filter(row => matches(row, filter));
            const targets = many ? selected : selected.slice(0, 1);
            for (const row of targets) await this.save(applyUpdate(row, update));
            if (!targets.length && options.upsert) {
                const base = {};
                for (const [key, value] of Object.entries(filter)) if (!key.startsWith("$") && (!value || typeof value !== "object" || Array.isArray(value) || value instanceof Date)) setPath(base, key, value);
                base._id ??= randomBytes(12).toString("hex");
                const document = applyUpdate(base, update, true);
                await this.save(document);
                return { acknowledged: true, matchedCount: 0, modifiedCount: 0, upsertedCount: 1, upsertedId: document._id };
            }
            return { acknowledged: true, matchedCount: targets.length, modifiedCount: targets.length, upsertedCount: 0, upsertedId: null };
        });
    }
    async deleteOne(filter) { return this.remove(filter, false); }
    async deleteMany(filter) { return this.remove(filter, true); }
    async remove(filter, many) {
        return locked(this.key, async () => {
            const selected = (await this.rows()).filter(row => matches(row, filter));
            const targets = many ? selected : selected.slice(0, 1);
            if (targets.length) await getPool().query(statement("DELETE FROM delta_documents WHERE namespace_name = ? AND collection_name = ? AND document_id IN (?)"), [this.namespace, this.name, targets.map(row => String(row._id))]);
            return { acknowledged: true, deletedCount: targets.length };
        });
    }
    async findOneAndUpdate(filter, update, options = {}) {
        return locked(this.key, async () => {
            let rows = (await this.rows()).filter(row => matches(row, filter));
            if (options.sort) rows = sortDocuments(rows, options.sort);
            const before = rows[0];
            if (!before) {
                if (!options.upsert) return null;
                const base = {};
                for (const [key, value] of Object.entries(filter)) if (!key.startsWith("$") && (!value || typeof value !== "object" || Array.isArray(value) || value instanceof Date)) setPath(base, key, value);
                base._id ??= randomBytes(12).toString("hex");
                const inserted = applyUpdate(base, update, true);
                await this.save(inserted);
                return options.returnDocument === "after" ? clone(inserted) : null;
            }
            const after = applyUpdate(before, update);
            await this.save(after);
            return options.returnDocument === "after" ? clone(after) : clone(before);
        });
    }
    async findOneAndDelete(filter, options = {}) {
        return locked(this.key, async () => {
            const row = (await this.rows()).find(item => matches(item, filter));
            if (!row) return null;
            await getPool().execute(statement("DELETE FROM delta_documents WHERE namespace_name = ? AND collection_name = ? AND document_id = ?"), [this.namespace, this.name, String(row._id)]);
            return project(row, options.projection);
        });
    }
    async bulkWrite(operations) {
        let matchedCount = 0, modifiedCount = 0, upsertedCount = 0, deletedCount = 0;
        for (const operation of operations) {
            if (operation.updateOne) {
                const result = await this.updateOne(operation.updateOne.filter, operation.updateOne.update, { upsert: operation.updateOne.upsert });
                matchedCount += result.matchedCount; modifiedCount += result.modifiedCount; upsertedCount += result.upsertedCount;
            } else if (operation.deleteOne) deletedCount += (await this.deleteOne(operation.deleteOne.filter)).deletedCount;
        }
        return { acknowledged: true, matchedCount, modifiedCount, upsertedCount, deletedCount };
    }
    async createIndex(specification, options = {}) {
        await initialize();
        if (options.unique) {
            const keys = Object.keys(specification);
            const current = uniqueIndexes.get(this.key) || [];
            if (!current.some(index => JSON.stringify(index) === JSON.stringify(keys))) current.push(keys);
            uniqueIndexes.set(this.key, current);
            const rows = await this.rows();
            for (let index = 0; index < rows.length; index++) await this.assertUnique(rows[index]);
        }
        return "mysql_" + Object.keys(specification).join("_");
    }
}

// Existing call sites chain find() synchronously, while loading SQL is asynchronous. A lazy cursor
// preserves the existing chained call shape.
class LazyCursor {
    constructor(collection, filter, options) { this.collection = collection; this.filter = filter; this.projectionValue = options?.projection; this.sortValue = null; this.offset = 0; this.maximum = Infinity; }
    sort(value) { this.sortValue = value; return this; }
    project(value) { this.projectionValue = value; return this; }
    skip(value) { this.offset = value; return this; }
    limit(value) { this.maximum = value; return this; }
    async next() { return (await this.toArray())[0] || null; }
    async toArray() {
        let rows = (await this.collection.rows()).filter(row => matches(row, this.filter));
        if (this.sortValue) rows = sortDocuments(rows, this.sortValue);
        return rows.slice(this.offset, this.offset + this.maximum).map(row => project(row, this.projectionValue));
    }
}
Collection.prototype.find = function find(filter = {}, options = {}) { return new LazyCursor(this, filter, options); };

function getDb(namespace = process.env.MYSQL_NAMESPACE || "deltaweb") {
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(namespace)) throw new Error("Invalid SQL namespace");
    return { collection: name => {
        if (!/^[a-zA-Z0-9_-]{1,64}$/.test(name)) throw new Error("Invalid collection name");
        return new Collection(namespace, name);
    } };
}

module.exports = { configured, getDb, getPool, initialize, isDocumentId };
