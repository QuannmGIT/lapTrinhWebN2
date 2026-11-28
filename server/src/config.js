import "./dns.js";
import path from "node:path";
import crypto from "node:crypto";
import dotenv from "dotenv";
dotenv.config({ path: path.resolve(import.meta.dirname, "../.env") });
import session from "express-session";
import mongoose from "mongoose";
import MongoStore from "connect-mongo";

const mongoUri =
  process.env.MONGODB_URI || "mongodb://localhost:27017/wrecore_db";

const fallbackMemoryStore = new session.MemoryStore();

class ResilientSessionStore extends session.Store {
  constructor() {
    super();
    this._mongoStore = null;
    this._boundClient = null;
  }

  get activeStore() {
    if (mongoose.connection.readyState === 1) {
      const client =
        typeof mongoose.connection.getClient === "function"
          ? mongoose.connection.getClient()
          : null;
      if (client) {
        if (!this._mongoStore || this._boundClient !== client) {
          const store = MongoStore.create({
            client,
            collectionName: "sessions",
            ttl: 24 * 60 * 60,
          });
          store.on("error", (err) => {
            console.warn("⚠️ MongoStore session warning:", err.message);
          });
          if (store.clientP && typeof store.clientP.catch === "function") {
            store.clientP.catch(() => {});
          }
          if (store.collectionP && typeof store.collectionP.catch === "function") {
            store.collectionP.catch(() => {});
          }
          this._mongoStore = store;
          this._boundClient = client;
        }
        return this._mongoStore;
      }
    }
    return fallbackMemoryStore;
  }

  get(sid, cb) {
    this.activeStore.get(sid, (err, sess) => {
      if (err) return fallbackMemoryStore.get(sid, cb);
      return cb(null, sess);
    });
  }

  set(sid, sess, cb) {
    this.activeStore.set(sid, sess, (err) => {
      if (err) return fallbackMemoryStore.set(sid, sess, cb);
      return cb?.(null);
    });
  }

  destroy(sid, cb) {
    this.activeStore.destroy(sid, (err) => {
      if (err) return fallbackMemoryStore.destroy(sid, cb);
      return cb?.(null);
    });
  }

  touch(sid, sess, cb) {
    if (typeof this.activeStore.touch === "function") {
      this.activeStore.touch(sid, sess, (err) => {
        if (err && typeof fallbackMemoryStore.touch === "function") {
          return fallbackMemoryStore.touch(sid, sess, cb);
        }
        return cb?.(null);
      });
    } else {
      cb?.(null);
    }
  }
}

const sessionStore = new ResilientSessionStore();

const sessionSecret =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 24
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString("hex");

export const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri,
  store: sessionStore,
  name: "wre.sid",
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  proxy: true,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24,
    httpOnly: true,
    sameSite: "lax",
    secure: "auto",
  },
};
