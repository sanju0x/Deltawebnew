"use strict";

const mysql = require("mysql2/promise");

const namespace = process.env.MYSQL_NAMESPACE || "deltaweb";
const apply = process.argv.includes("--apply");
const cutoff = Date.now() - 120000;

async function main() {
  if (process.env.MYSQL_HOST !== "db.mum-1.endercloud.in" ||
      Number(process.env.MYSQL_PORT || 3306) !== 3306 ||
      process.env.MYSQL_DATABASE !== "s1116_delta" || namespace !== "deltaweb") {
    throw new Error("Database target does not match the approved server-presence cleanup target.");
  }
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    connectTimeout: 10000,
  });
  try {
    if (apply) await connection.beginTransaction();
    const [rows] = await connection.execute(
      `SELECT document_id, document FROM delta_documents WHERE namespace_name = ? AND collection_name = ?${apply ? " FOR UPDATE" : ""}`,
      [namespace, "bot_guilds"]
    );
    const stale = rows.filter((row) => {
      const document = typeof row.document === "string" ? JSON.parse(row.document) : row.document;
      const seenAt = Date.parse(document.seenAt);
      return Number.isFinite(seenAt) && seenAt < cutoff;
    });
    console.log(`Server presence: ${rows.length} total, ${stale.length} older than two minutes.`);
    if (apply && stale.length) {
      const ids = stale.map((row) => row.document_id);
      const placeholders = ids.map(() => "?").join(",");
      const [result] = await connection.execute(
        `DELETE FROM delta_documents WHERE namespace_name = ? AND collection_name = ? AND document_id IN (${placeholders})`,
        [namespace, "bot_guilds", ...ids]
      );
      if (result.affectedRows !== stale.length) throw new Error("Deleted row count differed from the stale row count.");
      await connection.commit();
      console.log(`Deleted ${result.affectedRows} stale server-presence records.`);
    } else {
      if (apply) await connection.rollback();
      console.log(apply ? "No stale records to delete." : "Dry run only. Pass --apply to delete these records.");
    }
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
