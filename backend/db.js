import mysql from "mysql2/promise";

export const primaryPool = mysql.createPool(
  process.env.DATABASE_URL ?? "mysql://app:secret@localhost:3306/appdb"
);
export const replicaPool = mysql.createPool(
  process.env.REPLICA_URL ?? process.env.DATABASE_URL ?? "mysql://app:secret@localhost:3307/appdb"
);