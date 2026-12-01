type MongoFilterValue<T> = T extends readonly (infer Item)[] ? Item : T;
type MongoFieldFilter<T> = T | MongoFilterValue<T> | {
  $in?: MongoFilterValue<T>[];
  $nin?: MongoFilterValue<T>[];
  $ne?: T | MongoFilterValue<T>;
  $gt?: T;
  $gte?: T;
  $lt?: T;
  $lte?: T;
  $exists?: boolean;
};
export type MongoFilter<T = Record<string, unknown>> = {
  [Key in keyof T]?: MongoFieldFilter<T[Key]>;
} & {
  $or?: MongoFilter<T>[];
  $and?: MongoFilter<T>[];
  [key: string]: unknown;
};
export interface MongoCursor<T> {
  sort(value: Record<string, number>): MongoCursor<T>;
  project(value: Record<string, unknown>): MongoCursor<T>;
  skip(value: number): MongoCursor<T>;
  limit(value: number): MongoCursor<T>;
  next(): Promise<T | null>;
  toArray(): Promise<T[]>;
}
export interface MongoCollection<T extends Record<string, any> = Record<string, any>> {
  find(filter?: MongoFilter<T>, options?: { projection?: Record<string, unknown> }): MongoCursor<T>;
  findOne(filter?: MongoFilter<T>, options?: { projection?: Record<string, unknown> }): Promise<T | null>;
  insertOne(document: Omit<T, "_id"> & { _id?: any }): Promise<{ insertedId: any }>;
  updateOne(filter: MongoFilter<T>, update: unknown, options?: { upsert?: boolean }): Promise<{ matchedCount: number; modifiedCount: number; upsertedCount: number; upsertedId: unknown }>;
  updateMany(filter: MongoFilter<T>, update: unknown, options?: { upsert?: boolean }): Promise<{ matchedCount: number; modifiedCount: number; upsertedCount: number }>;
  deleteOne(filter: MongoFilter<T>): Promise<{ deletedCount: number }>;
  deleteMany(filter: MongoFilter<T>): Promise<{ deletedCount: number }>;
  findOneAndUpdate(filter: MongoFilter<T>, update: unknown, options?: Record<string, unknown>): Promise<T | null>;
  findOneAndDelete(filter: MongoFilter<T>, options?: Record<string, unknown>): Promise<T | null>;
  bulkWrite(operations: unknown[]): Promise<Record<string, number | boolean>>;
  createIndex(keys: Record<string, number>, options?: Record<string, unknown>): Promise<string>;
}
export interface MongoDb { collection<T extends Record<string, any> = Record<string, any>>(name: string): MongoCollection<T>; }
export function configured(): boolean;
export function isDocumentId(value: unknown): value is string;
export function getDb(namespace?: string): MongoDb;
export function initialize(): Promise<void>;
