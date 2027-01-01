// Where the Graphics Studio keeps saved designs, brand kits and preferences: the browser's IndexedDB, with the
// developer's database, table names and record shapes (a port of openDB / storeDB / pref in app.js).
//
// This is the only module that saves anything. When the backend has endpoints for designs and kits, they
// replace the three functions below and nothing else in the studio changes.

import type { Design, KitData } from "@/utils/graphics-studio/types";

export type StoreTable = "designs" | "kits" | "prefs";

// A design saved from the Brands, Sports or Partner Offers editor. `thumb` is a 440px-wide JPEG data URL.
export interface SavedDesign {
  id: string;
  data: Design;
  thumb: string;
  updated: number;
}

// A saved brand kit ("brand") or school identity ("school"). `campaign` holds the two colours only the
// Campaigns editor uses.
export interface KitRecord extends KitData {
  id: string;
  kind: "brand" | "school";
  campaign?: { ink: string; symbol: string };
}

export interface PrefRecord {
  id: string;
  value: unknown;
}

// The ids of the three saved preferences: the active brand kit, the active school, and the favourites.
export const ACTIVE_KIT = "active";
export const ACTIVE_SCHOOL = "schoolActive";
export const FAVORITES = "dbrand.favorites.1";

let db: IDBDatabase | null = null;

// Opens the database (creating its tables the first time). Rejects where the browser has storage turned off
// (private windows); the studio then works for the session without saving.
export function openStore(): Promise<void> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("dime.brand.studio.v1", 1);
    req.onupgradeneeded = () => {
      for (const table of ["designs", "kits", "prefs"]) req.result.createObjectStore(table, { keyPath: "id" });
    };
    req.onsuccess = () => {
      db = req.result;
      resolve();
    };
    req.onerror = () => reject(req.error);
  });
}

export const storeIsOpen = () => !!db;

// One read or write on a table: "getAll", "put" (a record), "delete" (an id).
export function storeRequest<T = unknown>(table: StoreTable, method: "getAll" | "put" | "delete", arg?: unknown): Promise<T> {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(Error("Device storage unavailable"));
      return;
    }
    const tx = db.transaction(table, method.startsWith("get") ? "readonly" : "readwrite");
    const store = tx.objectStore(table);
    const q = method === "getAll" ? store.getAll() : method === "put" ? store.put(arg) : store.delete(arg as IDBValidKey);
    tx.oncomplete = () => resolve(q.result as T);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

// A new id for a saved design or kit.
export const uid = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
