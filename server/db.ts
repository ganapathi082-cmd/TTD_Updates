import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import type {
  BookingRecord,
  CabVehicle,
  DarshanGuide,
  HotelRoom,
  PaymentRecord,
  PortalSettings,
  SSDCounterLog,
  TempleInfo,
} from '../src/types/domain.ts';
import {
  SEED_BOOKINGS,
  SEED_CABS,
  SEED_DARSHAN_GUIDES,
  SEED_PAYMENTS,
  SEED_ROOMS,
  SEED_SETTINGS,
  SEED_SSD_COUNTERS,
  SEED_TEMPLES,
} from './seedData.ts';

export interface AdminUserRecord {
  id: string;
  email: string;
  name: string;
  role: 'admin';
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

export interface CustomerUserRecord {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: 'customer';
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

export interface DatabaseSchema {
  seedVersion: number;
  settings: PortalSettings;
  rooms: HotelRoom[];
  cabs: CabVehicle[];
  temples: TempleInfo[];
  darshanGuides: DarshanGuide[];
  ssdCounters: SSDCounterLog[];
  bookings: BookingRecord[];
  payments: PaymentRecord[];
  adminUser: AdminUserRecord | null;
  customerUsers: CustomerUserRecord[];
  referenceCounter: number;
}

const CURRENT_SEED_VERSION = 3;
const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'srivari-data')
  : path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'store.json');

function createInitialDb(): DatabaseSchema {
  return {
    seedVersion: CURRENT_SEED_VERSION,
    settings: structuredClone(SEED_SETTINGS),
    rooms: structuredClone(SEED_ROOMS),
    cabs: structuredClone(SEED_CABS),
    temples: structuredClone(SEED_TEMPLES),
    darshanGuides: structuredClone(SEED_DARSHAN_GUIDES),
    ssdCounters: structuredClone(SEED_SSD_COUNTERS),
    bookings: structuredClone(SEED_BOOKINGS),
    payments: structuredClone(SEED_PAYMENTS),
    adminUser: null,
    customerUsers: [],
    referenceCounter: 1008,
  };
}

let cachedDb: DatabaseSchema | null = null;

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getDb(): DatabaseSchema {
  if (cachedDb) return cachedDb;
  ensureDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
      const initial = createInitialDb();
      const needsSeedUpgrade = (parsed.seedVersion || 1) < CURRENT_SEED_VERSION;

      cachedDb = {
        ...initial,
        ...parsed,
        seedVersion: CURRENT_SEED_VERSION,
        settings: {
          ...initial.settings,
          ...(parsed.settings || {}),
          refreshIntervalSec: 120,
        },
        rooms: needsSeedUpgrade ? initial.rooms : parsed.rooms || initial.rooms,
        cabs: needsSeedUpgrade ? initial.cabs : parsed.cabs || initial.cabs,
        temples: needsSeedUpgrade ? initial.temples : parsed.temples || initial.temples,
        darshanGuides: needsSeedUpgrade
          ? initial.darshanGuides
          : parsed.darshanGuides || initial.darshanGuides,
        ssdCounters: needsSeedUpgrade ? initial.ssdCounters : parsed.ssdCounters || initial.ssdCounters,
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : initial.bookings,
        payments: Array.isArray(parsed.payments) ? parsed.payments : initial.payments,
        adminUser: parsed.adminUser || null,
        customerUsers: Array.isArray(parsed.customerUsers) ? parsed.customerUsers : [],
        referenceCounter:
          typeof parsed.referenceCounter === 'number' ? parsed.referenceCounter : initial.referenceCounter,
      };
      if (needsSeedUpgrade) {
        saveDb(cachedDb);
      }
      return cachedDb;
    } catch {
      cachedDb = createInitialDb();
      saveDb(cachedDb);
      return cachedDb;
    }
  }
  cachedDb = createInitialDb();
  saveDb(cachedDb);
  return cachedDb;
}

export function saveDb(db: DatabaseSchema): void {
  cachedDb = db;
  try {
    ensureDir();
    const tmpFile = `${DB_FILE}.tmp.${process.pid}`;
    fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
    fs.renameSync(tmpFile, DB_FILE);
  } catch {
    // Serverless or read-only filesystem: keep state in memory
  }
}

// Ephemeral in-memory fallback keys
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const EPHEMERAL_PAYMENT_SECRET = crypto.randomBytes(32).toString('hex');

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_SESSION_SECRET;
}

export function getPaymentSecret(): string {
  return process.env.PAYMENT_KEY_SECRET?.trim() || EPHEMERAL_PAYMENT_SECRET;
}

export function getPaymentKeyId(): string {
  return process.env.PAYMENT_KEY_ID?.trim() || 'rzp_test_srivari_sandbox';
}

export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function safeEqualString(a: string, b: string): boolean {
  const ab = Buffer.from(a, 'utf-8');
  const bb = Buffer.from(b, 'utf-8');
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  phone?: string;
  role: 'admin' | 'customer';
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const full: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
  };
  const encoded = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string,
  requiredRole?: 'admin' | 'customer'
): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  if (!safeEqualString(sig, expectedSig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    if (requiredRole && payload.role !== requiredRole) return null;
    return payload;
  } catch {
    return null;
  }
}

export function signPaymentOrder(orderId: string, paymentId: string): string {
  return crypto
    .createHmac('sha256', getPaymentSecret())
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}
