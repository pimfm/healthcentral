import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import { recalculateCorrelations } from "../correlation/engine";
import path from "path";

const DB_PATH = path.join(process.cwd(), "healthcentral.db");

const sqlite = new Database(DB_PATH);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

console.log("Calculating correlations...");
const count = recalculateCorrelations();
console.log(`Found ${count} correlations`);

sqlite.close();
