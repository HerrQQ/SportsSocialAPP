import initSqlJs, { Database as SqlJsDatabase, SqlJsStatic } from 'sql.js';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(__dirname, '..', 'data', 'sports_social.db');

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Database wrapper that mimics better-sqlite3 API using sql.js
class DatabaseWrapper {
  private db!: SqlJsDatabase;
  private SQL!: SqlJsStatic;
  private initialized = false;

  async init() {
    if (this.initialized) return;

    this.SQL = await initSqlJs();

    if (fs.existsSync(DB_PATH)) {
      const fileBuffer = fs.readFileSync(DB_PATH);
      this.db = new this.SQL.Database(fileBuffer);
    } else {
      this.db = new this.SQL.Database();
    }

    this.db.run('PRAGMA foreign_keys = ON');
    this.initialized = true;
  }

  save() {
    const data = this.db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }

  exec(sql: string) {
    this.db.run(sql);
    this.save();
    return this;
  }

  prepare(sql: string) {
    return new StatementWrapper(this.db, this.SQL, sql, () => this.save());
  }
}

class StatementWrapper {
  private db: SqlJsDatabase;
  private SQL: SqlJsStatic;
  private sql: string;
  private saveFn: () => void;

  constructor(db: SqlJsDatabase, SQL: SqlJsStatic, sql: string, saveFn: () => void) {
    this.db = db;
    this.SQL = SQL;
    this.sql = sql;
    this.saveFn = saveFn;
  }

  private escapeVal(val: any): string {
    if (val === undefined || val === null) return 'NULL';
    if (typeof val === 'number') return val.toString();
    return `'${String(val).replace(/'/g, "''")}'`;
  }

  private bindSql(params: any[]): string {
    const flatArr: any[] = [];
    for (const p of params) {
      if (Array.isArray(p)) flatArr.push(...p);
      else flatArr.push(p);
    }
    let idx = 0;
    return this.sql.replace(/\?/g, () => this.escapeVal(flatArr[idx++]));
  }

  run(...params: any[]) {
    try {
      const sqlToRun = params.length > 0 ? this.bindSql(params) : this.sql;
      this.db.run(sqlToRun);
      this.saveFn();
      const lastId = this.getLastInsertId();
      return { changes: this.db.getRowsModified(), lastInsertRowid: lastId };
    } catch (err: any) {
      console.error('SQL Error (run):', err.message);
      throw err;
    }
  }

  get(...params: any[]) {
    try {
      const sqlToRun = params.length > 0 ? this.bindSql(params) : this.sql;
      const results = this.db.exec(sqlToRun);
      if (results.length === 0 || results[0].values.length === 0) return undefined;
      return this.rowToObject(results[0].columns, results[0].values[0]);
    } catch (err: any) {
      console.error('SQL Error (get):', err.message);
      throw err;
    }
  }

  all(...params: any[]) {
    try {
      const sqlToRun = params.length > 0 ? this.bindSql(params) : this.sql;
      const results = this.db.exec(sqlToRun);
      if (results.length === 0) return [];
      return results[0].values.map((row: any[]) => this.rowToObject(results[0].columns, row));
    } catch (err: any) {
      console.error('SQL Error (all):', err.message);
      throw err;
    }
  }

  private rowToObject(columns: string[], values: any[]): any {
    const obj: any = {};
    columns.forEach((col, i) => { obj[col] = values[i]; });
    return obj;
  }

  private getLastInsertId(): number {
    try {
      const r = this.db.exec('SELECT last_insert_rowid() as id');
      if (r.length > 0 && r[0].values.length > 0) return r[0].values[0][0] as number;
    } catch { }
    return 0;
  }
}

const dbWrapper = new DatabaseWrapper();

const db = {
  prepare: (sql: string) => dbWrapper.prepare(sql),
  exec: (sql: string) => { dbWrapper.exec(sql); },
  save: () => dbWrapper.save(),
};

export async function initializeDatabase() {
  await dbWrapper.init();

  dbWrapper.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, phone TEXT UNIQUE, wechat_id TEXT,
      nickname TEXT NOT NULL, avatar_url TEXT,
      gender TEXT, birthday TEXT, city TEXT, bio TEXT,
      real_name TEXT, id_card_verified INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS skill_tags (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL,
      sport_type TEXT NOT NULL, level TEXT,
      years_played INTEGER, strengths TEXT,
      play_style TEXT, singles_doubles TEXT,
      is_verified INTEGER DEFAULT 0, verified_by TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL,
      type TEXT NOT NULL, sport_type TEXT,
      title TEXT NOT NULL, description TEXT NOT NULL,
      required_level TEXT, gender_preference TEXT,
      reward_amount REAL DEFAULT 0, reward_type TEXT,
      city TEXT, location TEXT, scheduled_time TEXT,
      max_participants INTEGER DEFAULT 2,
      current_participants INTEGER DEFAULT 1,
      status TEXT DEFAULT 'active', template_data TEXT,
      view_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      expires_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS match_requests (
      id TEXT PRIMARY KEY, post_id TEXT NOT NULL,
      from_user_id TEXT NOT NULL, to_user_id TEXT NOT NULL,
      message TEXT, status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
      FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(post_id, from_user_id)
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY, match_request_id TEXT NOT NULL,
      reviewer_id TEXT NOT NULL, reviewee_id TEXT NOT NULL,
      rating INTEGER, tags TEXT, comment TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (match_request_id) REFERENCES match_requests(id) ON DELETE CASCADE,
      FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (reviewee_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS verifications (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL,
      type TEXT, status TEXT DEFAULT 'pending',
      evidence TEXT, verified_by TEXT, verified_at TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY, match_request_id TEXT NOT NULL,
      sender_id TEXT NOT NULL, content TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (match_request_id) REFERENCES match_requests(id) ON DELETE CASCADE,
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS memberships (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL UNIQUE,
      plan_type TEXT, start_date TEXT NOT NULL,
      end_date TEXT, is_active INTEGER DEFAULT 1,
      amount_paid REAL, created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL,
      type TEXT, amount REAL NOT NULL,
      balance_before REAL, balance_after REAL,
      related_id TEXT, description TEXT,
      status TEXT DEFAULT 'completed',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS wallets (
      user_id TEXT PRIMARY KEY, balance REAL DEFAULT 0,
      frozen_balance REAL DEFAULT 0,
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  dbWrapper.save();
  console.log('✅ 数据库初始化完成 (sql.js)');
  return dbWrapper;
}

export default db;
