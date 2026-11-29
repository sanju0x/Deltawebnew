type SqlFilterValue<T> = T extends readonly (infer Item)[] ? Item : T;
type SqlFieldFilter<T> = T | SqlFilterValue<T> | {
  $in?: SqlFilterValue<T>[];
  $nin?: SqlFilterValue<T>[];
  $ne?: T | SqlFilterValue<T>;
  $gt?: T;
  $gte?: T;
  $lt?: T;
  $lte?: T;
  $exists?: boolean;
};
export type SqlFilter<T = Record<string, unknown>> = {
  [Key in keyof T]?: SqlFieldFilter<T[Key]>;
} & {
  $or?: SqlFilter<T>[];
  $and?: SqlFilter<T>[];
  [key: string]: unknown;
};
export interface SqlCursor<T> {
  sort(value: Record<string, number>): SqlCursor<T>;
  project(value: Record<string, unknown>): SqlCursor<T>;
  skip(value: number): SqlCursor<T>;
  limit(value: number): SqlCursor<T>;
  next(): Promise<T | null>;
  toArray(): Promise<T[]>;
}
export interface SqlCollection<T extends Record<string, any> = Record<string, any>> {
  find(filter?: SqlFilter<T>, options?: { projection?: Record<string, unknown> }): SqlCursor<T>;
  findOne(filter?: SqlFilter<T>, options?: { projection?: Record<string, unknown> }): Promise<T | null>;
  insertOne(document: Omit<T, "_id"> & { _id?: any }): Promise<{ insertedId: any }>;
  updateOne(filter: SqlFilter<T>, update: unknown, options?: { upsert?: boolean }): Promise<{ matchedCount: number; modifiedCount: number; upsertedCount: number; upsertedId: unknown }>;
  updateMany(filter: SqlFilter<T>, update: unknown, options?: { upsert?: boolean }): Promise<{ matchedCount: number; modifiedCount: number; upsertedCount: number }>;
  deleteOne(filter: SqlFilter<T>): Promise<{ deletedCount: number }>;
  deleteMany(filter: SqlFilter<T>): Promise<{ deletedCount: number }>;
  findOneAndUpdate(filter: SqlFilter<T>, update: unknown, options?: Record<string, unknown>): Promise<T | null>;
  findOneAndDelete(filter: SqlFilter<T>, options?: Record<string, unknown>): Promise<T | null>;
  bulkWrite(operations: unknown[]): Promise<Record<string, number | boolean>>;
  createIndex(keys: Record<string, number>, options?: Record<string, unknown>): Promise<string>;
}
export interface SqlDb { collection<T extends Record<string, any> = Record<string, any>>(name: string): SqlCollection<T>; }
export function configured(): boolean;
export function isDocumentId(value: unknown): value is string;
export function getDb(namespace?: string): SqlDb;
export function initialize(): Promise<void>;
