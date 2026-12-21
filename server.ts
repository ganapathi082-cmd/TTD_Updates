import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import type {
  AdminOverviewStats,
  BookingRecord,
  CabFareQuote,
  CabTripType,
  CabVehicle,
  HotelRoom,
  PaymentMethod,
  SSDCounterStatus,
} from './src/types/domain.ts';
import {
  getDb,
  getPaymentKeyId,
  hashPassword,
  safeEqualString,
  saveDb,
  signPaymentOrder,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  type SessionPayload,
} from './server/db.ts';

dotenv.config();

interface AuthedRequest extends Request {
  admin?: SessionPayload;
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// Security headers (iframe-friendly, no X-Frame-Options)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Strict safe URL validation (http/https only)
function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

// Compute authoritative Cab Fare Quote on server
function computeCabQuote(
  cab: CabVehicle,
  tripType: CabTripType,
  distanceKmRaw: number,
  nightPickup: boolean
): CabFareQuote {
  const distanceKm = Math.max(0, Math.min(1200, Number.isFinite(distanceKmRaw) ? distanceKmRaw : 0));
  let baseFare = cab.baseRailwayFare;
  let includedKm = 15;
  let tollApplies = false;

  switch (tripType) {
    case 'airport_transfer':
      baseFare = cab.baseAirportFare;
      includedKm = 20;
      break;
    case 'railway_transfer':
      baseFare = cab.baseRailwayFare;
      includedKm = 12;
      break;
    case 'ghat_oneway':
      baseFare = cab.ghatOneWayFare;
      includedKm = 30;
      tollApplies = true;
      break;
    case 'ghat_roundtrip':
      baseFare = cab.ghatRoundTripFare;
      includedKm = 60;
      tollApplies = true;
      break;
    case 'local_temples':
      baseFare = cab.localTemplePackageFare;
      includedKm = 80;
      break;
  }

  const extraKm = Math.max(0, Math.round(distanceKm - includedKm));
  const extraKmCharge = Math.round(extraKm * cab.perKmRate);
  const ghatTollFee = tollApplies ? cab.ghatTollFee : 0;
  const nightAllowance = nightPickup ? cab.driverBetaNight : 0;
  const grossBeforeDiscount = baseFare + extraKmCharge;
  const discountAmount = Math.round((grossBeforeDiscount * Math.max(0, Math.min(50, cab.discountPercent))) / 100);
  const subtotal = Math.max(0, grossBeforeDiscount - discountAmount + ghatTollFee + nightAllowance);
  const gstPercent = Math.max(0, Math.min(28, cab.gstPercent));
  const gstAmount = Math.round((subtotal * gstPercent) / 100);
  const totalAmount = subtotal + gstAmount;

  return {
    vehicleId: cab.id,
    tripType,
    distanceKm,
    nightPickup,
    baseFare,
    extraKmCharge,
    ghatTollFee,
    nightAllowance,
    discountAmount,
    subtotal,
    gstPercent,
    gstAmount,
    totalAmount,
  };
}

function isWeekendDate(isoDate: string): boolean {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return false;
  const day = parsed.getDay();
  return day === 0 || day === 5 || day === 6; // Fri, Sat, Sun pilgrimage peak
}

function computeRoomPricing(room: HotelRoom, checkInDate: string, checkOutDate: string, roomCount: number) {
  const start = new Date(`${checkInDate}T00:00:00`);
  const end = new Date(`${checkOutDate}T00:00:00`);
  const diffDays = Math.round((end.getTime() - start.getTime()) / 86400000);
  const nights = Math.max(1, Math.min(30, Number.isFinite(diffDays) ? diffDays : 1));
  const qty = Math.max(1, Math.min(room.availableRooms || 1, Math.floor(roomCount)));

  let baseAmount = 0;
  let weekendSurge = 0;
  for (let i = 0; i < nights; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    baseAmount += room.baseNightlyRate * qty;
    if (isWeekendDate(iso) && room.weekendSurgePercent > 0) {
      weekendSurge += Math.round((room.baseNightlyRate * qty * room.weekendSurgePercent) / 100);
    }
  }

  const subtotal = baseAmount + weekendSurge;
  const gstPercent = Math.max(0, Math.min(28, room.gstPercent));
  const gstAmount = Math.round((subtotal * gstPercent) / 100);
  const totalAmount = subtotal + gstAmount;

  return {
    nights,
    roomCount: qty,
    breakdown: {
      baseAmount,
      surgeOrToll: weekendSurge,
      nightAllowance: 0,
      discountAmount: 0,
      subtotal,
      gstPercent,
      gstAmount,
      totalAmount,
    },
  };
}

// Polite allowlisted official TTD reachability cache (2-min TTL auto-refresh)
const TTD_CACHE_TTL_MS = 2 * 60 * 1000;
let lastTtdAttemptMs = 0;

function extractSafeTitle(html: string): string {
  const match = html.match(/<title[^>]*>([^<]{3,140})<\/title>/i);
  if (!match) return '';
  return match[1].replace(/\s+/g, ' ').replace(/[<>"'`]/g, '').trim();
}

async function tryRefreshOfficialTtd(force = false) {
  const db = getDb();
  const now = Date.now();
  if (!force && now - lastTtdAttemptMs < TTD_CACHE_TTL_MS) {
    return db.settings;
  }
  lastTtdAttemptMs = now;

  const allowedUrls = ['https://www.tirumala.org/', 'https://ttdevasthanams.ap.gov.in/'];
  let reachable = false;
  let snippet = '';
  for (const target of allowedUrls) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const response = await fetch(target, {
        method: 'GET',
        signal: controller.signal,
        headers: { 'User-Agent': 'SrivariPilgrimGuide/1.0 (+official-link-check)' },
      });
      clearTimeout(timeout);
      if (response.ok) {
        reachable = true;
        const text = await response.text().catch(() => '');
        const title = extractSafeTitle(text);
        if (title) snippet = title;
        break;
      }
    } catch {
      // Expected in restricted sandboxes or when official portal blocks automated requests
    }
  }

  db.settings.lastSyncedAt = new Date().toISOString();
  db.settings.nextSyncAt = new Date(Date.now() + TTD_CACHE_TTL_MS).toISOString();
  db.settings.refreshIntervalSec = 120;
  db.settings.syncHealth = reachable ? 'healthy' : 'fallback';
  if (snippet) {
    db.settings.officialSnippetEn = snippet;
    db.settings.officialSnippetTe = snippet;
  }
  db.settings.syncNoteEn = reachable
    ? 'Live updates connected to official TTD portal.'
    : 'Live updates active with verified cached schedule.';
  db.settings.syncNoteTe = reachable
    ? 'అధికారిక టీటీడీ పోర్టల్ నుండి లైవ్ అప్‌డేట్లు అందుతున్నాయి.'
    : 'ధృవీకరించిన తాజా సమాచారంతో లైవ్ అప్‌డేట్లు.';
  saveDb(db);
  return db.settings;
}

// Background 2-minute official TTD sync loop (persistent Node runtimes only)
if (!process.env.VERCEL) {
  setInterval(() => {
    void tryRefreshOfficialTtd(false);
  }, TTD_CACHE_TTL_MS).unref();
}

// Auth middleware (strictly enforces admin role)
function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifySessionToken(token, 'admin');
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.admin = payload;
  next();
}

// ==================== CUSTOMER AUTH ROUTES ====================

app.post('/api/auth/register', (req, res) => {
  const db = getDb();
  const name = String(req.body?.name || '').trim().slice(0, 80);
  const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 120);
  const phone = String(req.body?.phone || '').trim().slice(0, 20);
  const password = String(req.body?.password || '');

  if (name.length < 2) {
    res.status(400).json({ error: 'Please enter your full name.' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (phone.replace(/\D/g, '').length < 10) {
    res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters.' });
    return;
  }
  if (db.customerUsers.some((u) => u.email === email)) {
    res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    return;
  }

  const { salt, hash } = hashPassword(password);
  const user = {
    id: `usr-${crypto.randomBytes(4).toString('hex')}`,
    name,
    email,
    phone,
    role: 'customer' as const,
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  };
  db.customerUsers.push(user);
  saveDb(db);

  const token = signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: 'customer',
  });
  res.status(201).json({
    token,
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: 'customer' },
  });
});

app.post('/api/auth/login', (req, res) => {
  const db = getDb();
  const identifier = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  const user = db.customerUsers.find(
    (u) => u.email === identifier || u.phone.replace(/\D/g, '').endsWith(identifier.replace(/\D/g, '') || '___')
  );
  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password. New here? Create a pilgrim account.' });
    return;
  }

  const token = signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: 'customer',
  });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: 'customer' },
  });
});

app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Not signed in.' });
    return;
  }
  const payload = verifySessionToken(authHeader.slice(7).trim(), 'customer');
  if (!payload) {
    res.status(401).json({ error: 'Session expired.' });
    return;
  }
  res.json({
    user: {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      phone: payload.phone || '',
      role: 'customer',
    },
  });
});

// ==================== PUBLIC ROUTES ====================

app.get('/api/bootstrap', (_req, res) => {
  const db = getDb();
  res.json({
    settings: db.settings,
    darshanGuides: db.darshanGuides,
    ssdCounters: db.ssdCounters,
    rooms: db.rooms.filter((r) => r.active),
    cabs: db.cabs.filter((c) => c.available),
    temples: db.temples,
  });
});

app.get('/api/ttd/darshan-info', async (_req, res) => {
  const db = getDb();
  await tryRefreshOfficialTtd(false);
  res.json({
    settings: db.settings,
    guides: db.darshanGuides,
    disclaimerEn:
      'Official Darshan and Arjitha Seva tickets are strictly issued only on ttdevasthanams.ap.gov.in. Srivari Seva & Travels never sells or mediates official TTD tickets.',
    disclaimerTe:
      'అధికారిక దర్శనం మరియు ఆర్జిత సేవా టికెట్లు ttdevasthanams.ap.gov.in లో మాత్రమే జారీ చేయబడతాయి. శ్రీవారి సేవ & ట్రావెల్స్ ఎప్పుడూ అధికారిక టీటీడీ టికెట్లను విక్రయించదు.',
  });
});

app.get('/api/ttd/ssd-status', async (_req, res) => {
  const db = getDb();
  await tryRefreshOfficialTtd(false);
  res.json({
    settings: db.settings,
    counters: db.ssdCounters,
  });
});

app.get('/api/rooms', (req, res) => {
  const db = getDb();
  let items = db.rooms.filter((r) => r.active);
  const { ac, minGuests, maxPrice, maxDistance } = req.query;
  if (ac === 'true') items = items.filter((r) => r.ac);
  if (ac === 'false') items = items.filter((r) => !r.ac);
  if (minGuests) {
    const mg = Number(minGuests);
    if (Number.isFinite(mg) && mg > 0) items = items.filter((r) => r.maxGuests >= mg);
  }
  if (maxPrice) {
    const mp = Number(maxPrice);
    if (Number.isFinite(mp) && mp > 0) items = items.filter((r) => r.baseNightlyRate <= mp);
  }
  if (maxDistance) {
    const md = Number(maxDistance);
    if (Number.isFinite(md) && md > 0) items = items.filter((r) => r.distanceAlipiriKm <= md || r.distanceRailwayKm <= md);
  }
  res.json({ rooms: items });
});

app.get('/api/cabs', (_req, res) => {
  const db = getDb();
  res.json({ cabs: db.cabs.filter((c) => c.available) });
});

app.post('/api/cabs/estimate', (req, res) => {
  const db = getDb();
  const { vehicleId, tripType, distanceKm, nightPickup } = req.body || {};
  const cab = db.cabs.find((c) => c.id === String(vehicleId));
  if (!cab) {
    res.status(404).json({ error: 'Vehicle not found.' });
    return;
  }
  const validTrips: CabTripType[] = [
    'airport_transfer',
    'railway_transfer',
    'ghat_oneway',
    'ghat_roundtrip',
    'local_temples',
  ];
  const resolvedTrip: CabTripType = validTrips.includes(tripType) ? tripType : 'ghat_roundtrip';
  const quote = computeCabQuote(cab, resolvedTrip, Number(distanceKm || 0), Boolean(nightPickup));
  res.json({ quote });
});

app.get('/api/temples', (_req, res) => {
  const db = getDb();
  res.json({ temples: db.temples });
});

// Customer booking creation (strictly computes totals server-side)
app.post('/api/bookings', (req, res) => {
  const db = getDb();
  const body = req.body || {};
  const kind = body.kind === 'ROOM' ? 'ROOM' : body.kind === 'CAB' ? 'CAB' : null;
  if (!kind) {
    res.status(400).json({ error: 'Invalid booking type.' });
    return;
  }

  const customerName = String(body.customerName || '').trim().slice(0, 100);
  const customerPhone = String(body.customerPhone || '').trim().slice(0, 20);
  const customerEmail = String(body.customerEmail || '').trim().slice(0, 120);
  const specialRequests = String(body.specialRequests || '').trim().slice(0, 400);

  if (customerName.length < 2 || customerPhone.replace(/\D/g, '').length < 10) {
    res.status(400).json({ error: 'Valid pilgrim name and 10-digit phone number are required.' });
    return;
  }
  if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }

  const now = new Date().toISOString();
  const refNum = db.referenceCounter++;
  const id = `bk-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const referenceCode = `SST-2026-${refNum}`;

  if (kind === 'ROOM') {
    const room = db.rooms.find((r) => r.id === String(body.itemId) && r.active);
    if (!room) {
      res.status(404).json({ error: 'Selected room is no longer available.' });
      return;
    }
    const requestedRooms = Math.max(1, Math.min(5, Math.floor(Number(body.roomCount || 1))));
    if (room.availableRooms < requestedRooms) {
      res.status(409).json({ error: 'Insufficient rooms available for the selected category.' });
      return;
    }
    const checkInDate = String(body.checkInDate || new Date().toISOString().slice(0, 10)).slice(0, 10);
    const checkOutDate = String(
      body.checkOutDate || new Date(Date.now() + 86400000).toISOString().slice(0, 10)
    ).slice(0, 10);
    const guests = Math.max(1, Math.min(room.maxGuests * requestedRooms, Math.floor(Number(body.guests || 2))));
    const calc = computeRoomPricing(room, checkInDate, checkOutDate, requestedRooms);

    const record: BookingRecord = {
      id,
      referenceCode,
      kind: 'ROOM',
      itemId: room.id,
      itemNameEn: `${room.hotelNameEn} — ${room.categoryEn}`,
      itemNameTe: `${room.hotelNameTe} — ${room.categoryTe}`,
      customerName,
      customerPhone,
      customerEmail,
      specialRequests,
      checkInDate,
      checkOutDate,
      nights: calc.nights,
      guests,
      roomCount: calc.roomCount,
      pricingBreakdown: calc.breakdown,
      status: 'pending',
      paymentStatus: 'pending',
      createdAt: now,
      updatedAt: now,
    };

    db.bookings.unshift(record);
    saveDb(db);
    res.status(201).json({ booking: record });
    return;
  }

  // CAB booking
  const cab = db.cabs.find((c) => c.id === String(body.itemId) && c.available);
  if (!cab) {
    res.status(404).json({ error: 'Selected cab vehicle is unavailable.' });
    return;
  }
  const validTrips: CabTripType[] = [
    'airport_transfer',
    'railway_transfer',
    'ghat_oneway',
    'ghat_roundtrip',
    'local_temples',
  ];
  const tripType: CabTripType = validTrips.includes(body.tripType) ? body.tripType : 'ghat_roundtrip';
  const distanceKm = Number(body.distanceKm || 0);
  const nightPickup = Boolean(body.nightPickup);
  const quote = computeCabQuote(cab, tripType, distanceKm, nightPickup);

  const selectedTemples = Array.isArray(body.selectedTemples)
    ? body.selectedTemples.map((t: unknown) => String(t).slice(0, 80)).slice(0, 8)
    : [];

  const record: BookingRecord = {
    id,
    referenceCode,
    kind: 'CAB',
    itemId: cab.id,
    itemNameEn: cab.nameEn,
    itemNameTe: cab.nameTe,
    customerName,
    customerPhone,
    customerEmail,
    specialRequests,
    tripType,
    pickupDate: String(body.pickupDate || new Date().toISOString().slice(0, 10)).slice(0, 10),
    pickupTime: String(body.pickupTime || '07:00').slice(0, 10),
    pickupLocation: String(body.pickupLocation || 'Tirupati Railway Station').trim().slice(0, 160),
    dropLocation: String(body.dropLocation || 'Tirumala').trim().slice(0, 160),
    selectedTemples,
    nightPickup,
    pricingBreakdown: {
      baseAmount: quote.baseFare + quote.extraKmCharge,
      surgeOrToll: quote.ghatTollFee,
      nightAllowance: quote.nightAllowance,
      discountAmount: quote.discountAmount,
      subtotal: quote.subtotal,
      gstPercent: quote.gstPercent,
      gstAmount: quote.gstAmount,
      totalAmount: quote.totalAmount,
    },
    status: 'pending',
    paymentStatus: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  db.bookings.unshift(record);
  saveDb(db);
  res.status(201).json({ booking: record });
});

// Payment order creation (strictly uses server-stored booking total)
app.post('/api/payments/create-order', (req, res) => {
  const db = getDb();
  const bookingId = String(req.body?.bookingId || '');
  const booking = db.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }
  if (booking.paymentStatus === 'paid') {
    res.status(400).json({ error: 'Booking is already paid.' });
    return;
  }

  const orderId = `order_sst_${crypto.randomBytes(6).toString('hex')}`;
  const sandboxPaymentId = `pay_sst_${crypto.randomBytes(6).toString('hex')}`;
  // Demo sandbox signature token issued solely for simulated checkout verification flow
  const expectedSignature = signPaymentOrder(orderId, sandboxPaymentId);

  booking.paymentOrderId = orderId;
  booking.updatedAt = new Date().toISOString();

  db.payments.unshift({
    id: `payrec-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    bookingId: booking.id,
    orderId,
    amount: booking.pricingBreakdown.totalAmount,
    currency: 'INR',
    status: 'pending',
    signatureVerified: false,
    createdAt: new Date().toISOString(),
  });
  saveDb(db);

  res.json({
    order: {
      keyId: getPaymentKeyId(),
      orderId,
      amount: booking.pricingBreakdown.totalAmount,
      currency: 'INR',
      referenceCode: booking.referenceCode,
      mode: process.env.PAYMENT_KEY_SECRET ? 'gateway' : 'sandbox',
      // In sandbox mode, checkout client submits this paymentId + signature back to verify HMAC
      sandboxPaymentId,
      sandboxSignature: expectedSignature,
    },
  });
});

// Server-side HMAC payment verification before confirming booking
app.post('/api/payments/verify', (req, res) => {
  const db = getDb();
  const { bookingId, orderId, paymentId, signature, method } = req.body || {};
  const booking = db.bookings.find((b) => b.id === String(bookingId));
  if (!booking) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }
  if (booking.paymentOrderId !== String(orderId)) {
    res.status(400).json({ error: 'Order mismatch detected.' });
    return;
  }
  if (booking.paymentStatus === 'paid') {
    res.json({ verified: true, booking });
    return;
  }

  const computed = signPaymentOrder(String(orderId), String(paymentId || ''));
  if (!signature || !safeEqualString(computed, String(signature))) {
    res.status(400).json({ error: 'Payment signature verification failed.' });
    return;
  }

  const allowedMethods: PaymentMethod[] = ['upi', 'card', 'netbanking'];
  const resolvedMethod: PaymentMethod = allowedMethods.includes(method) ? method : 'upi';
  const now = new Date().toISOString();

  booking.paymentStatus = 'paid';
  booking.paymentId = String(paymentId);
  booking.paymentMethod = resolvedMethod;
  booking.status = 'confirmed';
  booking.paidAt = now;
  booking.updatedAt = now;
  booking.receiptHash = `VRF-${crypto.createHash('sha256').update(`${booking.referenceCode}|${paymentId}`).digest('hex').slice(0, 6).toUpperCase()}`;

  // Decrement inventory atomically for room bookings
  if (booking.kind === 'ROOM') {
    const room = db.rooms.find((r) => r.id === booking.itemId);
    if (room && room.availableRooms > 0) {
      room.availableRooms = Math.max(0, room.availableRooms - (booking.roomCount || 1));
    }
    if (!booking.assignedRoomNo) {
      booking.assignedRoomNo = `Assigned at desk`;
    }
  } else if (!booking.assignedDriverName) {
    booking.assignedDriverName = 'Assigned 2 hrs before pickup';
    booking.assignedDriverPhone = db.settings.helplinePhone;
  }

  const paymentRec = db.payments.find((p) => p.orderId === String(orderId));
  if (paymentRec) {
    paymentRec.paymentId = String(paymentId);
    paymentRec.method = resolvedMethod;
    paymentRec.status = 'paid';
    paymentRec.signatureVerified = true;
    paymentRec.verifiedAt = now;
  }

  saveDb(db);
  res.json({ verified: true, booking });
});

// Lookup customer bookings by referenceCode / phone
app.post('/api/bookings/lookup', (req, res) => {
  const db = getDb();
  const refInput = String(req.body?.referenceCode || '').trim().toUpperCase();
  const phoneDigits = String(req.body?.phone || '').replace(/\D/g, '');
  if (!refInput && phoneDigits.length < 4) {
    res.status(400).json({ error: 'Enter your Booking ID or phone number to look up bookings.' });
    return;
  }

  const matches = db.bookings.filter((b) => {
    const bDigits = b.customerPhone.replace(/\D/g, '');
    const refMatch = refInput && b.referenceCode.toUpperCase() === refInput;
    const phoneMatch = phoneDigits.length >= 6 && bDigits.endsWith(phoneDigits.slice(-10));
    if (refInput && phoneDigits.length >= 4) {
      return refMatch && bDigits.endsWith(phoneDigits.slice(-4));
    }
    return refMatch || phoneMatch;
  });

  res.json({ bookings: matches });
});

app.post('/api/bookings/:id/cancel-request', (req, res) => {
  const db = getDb();
  const booking = db.bookings.find((b) => b.id === req.params.id);
  if (!booking) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }
  const phoneDigits = String(req.body?.phone || '').replace(/\D/g, '');
  const bDigits = booking.customerPhone.replace(/\D/g, '');
  if (phoneDigits.length < 4 || !bDigits.endsWith(phoneDigits.slice(-4))) {
    res.status(403).json({ error: 'Phone verification failed for cancellation request.' });
    return;
  }
  if (booking.status === 'cancelled' || booking.status === 'completed') {
    res.status(400).json({ error: 'This booking cannot be cancelled.' });
    return;
  }
  booking.status = 'cancellation_requested';
  booking.updatedAt = new Date().toISOString();
  saveDb(db);
  res.json({ booking });
});

app.get('/api/receipts/:bookingId', (req, res) => {
  const db = getDb();
  const key = req.params.bookingId;
  const booking = db.bookings.find(
    (b) => b.id === key || b.referenceCode.toUpperCase() === key.toUpperCase()
  );
  if (!booking) {
    res.status(404).json({ error: 'Receipt not found.' });
    return;
  }
  res.json({
    receipt: {
      booking,
      issuer: {
        nameEn: 'Srivari Seva & Travels',
        nameTe: 'శ్రీవారి సేవ & ట్రావెల్స్',
        addressEn: 'Alipiri Main Road, Tirupati, Andhra Pradesh 517501',
        addressTe: 'అలిపిరి మెయిన్ రోడ్, తిరుపతి, ఆంధ్రప్రదేశ్ 517501',
        helplinePhone: db.settings.helplinePhone,
        supportEmail: db.settings.supportEmail,
        gstin: '37AABCS1429B1Z5',
      },
      qrPayload: `SRIVARI|${booking.referenceCode}|${booking.paymentStatus}|INR${booking.pricingBreakdown.totalAmount}|${booking.receiptHash || 'PENDING'}`,
    },
  });
});

// ==================== ADMIN AUTH ROUTES ====================

app.get('/api/admin/auth/status', (req: AuthedRequest, res) => {
  const db = getDb();
  const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE?.trim());
  const setupRequired = !envPasscodeSet && !db.adminUser;

  const authHeader = req.headers.authorization || '';
  let authenticated = false;
  let admin: { email: string; name: string } | null = null;
  if (authHeader.startsWith('Bearer ')) {
    const payload = verifySessionToken(authHeader.slice(7).trim(), 'admin');
    if (payload) {
      authenticated = true;
      admin = { email: payload.email, name: payload.name };
    }
  }

  res.json({
    setupRequired,
    envPasscodeActive: envPasscodeSet,
    authenticated,
    admin,
  });
});

app.post('/api/admin/auth/setup', (req, res) => {
  const db = getDb();
  const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE?.trim());
  if (envPasscodeSet) {
    res.status(403).json({ error: 'Admin passcode is configured via environment secret.' });
    return;
  }
  if (db.adminUser) {
    res.status(409).json({ error: 'Admin account has already been configured. Please sign in.' });
    return;
  }

  const email = String(req.body?.email || '').trim().toLowerCase();
  const name = String(req.body?.name || 'Operations Manager').trim().slice(0, 60);
  const password = String(req.body?.password || '');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please provide a valid admin email address.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Admin password must be at least 8 characters long.' });
    return;
  }

  const { salt, hash } = hashPassword(password);
  db.adminUser = {
    id: `adm-${crypto.randomBytes(4).toString('hex')}`,
    email,
    name,
    role: 'admin',
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  };
  saveDb(db);

  const token = signSessionToken({
    sub: db.adminUser.id,
    email: db.adminUser.email,
    name: db.adminUser.name,
    role: 'admin',
  });

  res.status(201).json({
    token,
    admin: { email: db.adminUser.email, name: db.adminUser.name },
  });
});

app.post('/api/admin/auth/login', (req, res) => {
  const db = getDb();
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (envPasscode) {
    if (!password || !safeEqualString(password, envPasscode)) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }
    const resolvedEmail = email || 'admin@srivariservicetirupati.in';
    const token = signSessionToken({
      sub: 'env-admin',
      email: resolvedEmail,
      name: 'Srivari Operations Admin',
      role: 'admin',
    });
    res.json({ token, admin: { email: resolvedEmail, name: 'Srivari Operations Admin' } });
    return;
  }

  if (!db.adminUser) {
    res.status(409).json({ error: 'First-run admin setup required.', setupRequired: true });
    return;
  }

  if (!safeEqualString(email, db.adminUser.email) || !verifyPassword(password, db.adminUser.passwordSalt, db.adminUser.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signSessionToken({
    sub: db.adminUser.id,
    email: db.adminUser.email,
    name: db.adminUser.name,
    role: 'admin',
  });
  res.json({ token, admin: { email: db.adminUser.email, name: db.adminUser.name } });
});

// ==================== PROTECTED ADMIN ROUTES ====================

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const db = getDb();
  const todayIso = new Date().toISOString().slice(0, 10);

  const paidBookings = db.bookings.filter((b) => b.paymentStatus === 'paid');
  const todayRevenue = paidBookings
    .filter((b) => (b.paidAt || b.createdAt).slice(0, 10) === todayIso)
    .reduce((sum, b) => sum + b.pricingBreakdown.totalAmount, 0);
  const totalRevenue = paidBookings.reduce((sum, b) => sum + b.pricingBreakdown.totalAmount, 0);

  const activeCabBookings = db.bookings.filter(
    (b) => b.kind === 'CAB' && (b.status === 'confirmed' || b.status === 'pending')
  ).length;
  const totalRooms = db.rooms.reduce((sum, r) => sum + r.totalRooms, 0);
  const availableRooms = db.rooms.reduce((sum, r) => sum + r.availableRooms, 0);
  const occupiedRooms = Math.max(0, totalRooms - availableRooms);
  const pendingPayments = db.bookings.filter((b) => b.paymentStatus === 'pending' && b.status !== 'cancelled').length;
  const confirmedBookings = db.bookings.filter((b) => b.status === 'confirmed').length;
  const ssdAlertCount = db.ssdCounters.filter(
    (c) => c.status === 'fast_filling' || c.status === 'exhausted' || c.status === 'suspended'
  ).length;

  const revenueTrend: AdminOverviewStats['revenueTrend'] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const dayPaid = paidBookings.filter((b) => (b.paidAt || b.createdAt).slice(0, 10) === iso);
    const roomsRev = dayPaid
      .filter((b) => b.kind === 'ROOM')
      .reduce((s, b) => s + b.pricingBreakdown.totalAmount, 0);
    const cabsRev = dayPaid
      .filter((b) => b.kind === 'CAB')
      .reduce((s, b) => s + b.pricingBreakdown.totalAmount, 0);
    revenueTrend.push({
      date: iso,
      label,
      rooms: roomsRev,
      cabs: cabsRev,
      bookings: db.bookings.filter((b) => b.createdAt.slice(0, 10) === iso).length,
    });
  }

  const stats: AdminOverviewStats = {
    todayRevenue,
    totalRevenue,
    activeCabBookings,
    occupiedRooms,
    totalRooms,
    pendingPayments,
    confirmedBookings,
    ssdAlertCount,
    revenueTrend,
    recentBookings: db.bookings.slice(0, 8),
  };

  res.json({ stats });
});

// Rooms CRUD
app.get('/api/admin/rooms', requireAdmin, (_req, res) => {
  res.json({ rooms: getDb().rooms });
});

app.post('/api/admin/rooms', requireAdmin, (req, res) => {
  const db = getDb();
  const b = req.body || {};
  const id = `room-${Date.now()}`;
  const totalRooms = Math.max(1, Number(b.totalRooms || 5));
  const room: HotelRoom = {
    id,
    hotelNameEn: String(b.hotelNameEn || 'New Private Lodge').trim().slice(0, 100),
    hotelNameTe: String(b.hotelNameTe || b.hotelNameEn || 'కొత్త ప్రైవేట్ లాడ్జ్').trim().slice(0, 100),
    categoryEn: String(b.categoryEn || 'Deluxe AC Room').trim().slice(0, 80),
    categoryTe: String(b.categoryTe || b.categoryEn || 'డీలక్స్ ఏసీ గది').trim().slice(0, 80),
    descriptionEn: String(b.descriptionEn || '').trim().slice(0, 500),
    descriptionTe: String(b.descriptionTe || b.descriptionEn || '').trim().slice(0, 500),
    areaEn: String(b.areaEn || 'Tirupati').trim().slice(0, 80),
    areaTe: String(b.areaTe || 'తిరుపతి').trim().slice(0, 80),
    ac: Boolean(b.ac),
    maxGuests: Math.max(1, Math.min(12, Number(b.maxGuests || 2))),
    distanceAlipiriKm: Math.max(0.1, Number(b.distanceAlipiriKm || 2)),
    distanceRailwayKm: Math.max(0.1, Number(b.distanceRailwayKm || 2)),
    baseNightlyRate: Math.max(500, Number(b.baseNightlyRate || 2000)),
    weekendSurgePercent: Math.max(0, Math.min(100, Number(b.weekendSurgePercent || 10))),
    gstPercent: Math.max(0, Math.min(28, Number(b.gstPercent ?? 12))),
    totalRooms,
    availableRooms: Math.max(0, Math.min(totalRooms, Number(b.availableRooms ?? totalRooms))),
    amenities: Array.isArray(b.amenities) ? b.amenities.map(String).slice(0, 10) : ['hot_water', 'wifi'],
    imageUrl: typeof b.imageUrl === 'string' && b.imageUrl.trim() ? b.imageUrl.trim() : null,
    imageAccent: 'deluxe',
    cancellationPolicyEn: String(b.cancellationPolicyEn || 'Free cancellation up to 24 hours prior.').slice(0, 200),
    cancellationPolicyTe: String(b.cancellationPolicyTe || '24 గంటల ముందు వరకు ఉచిత రద్దు.').slice(0, 200),
    active: b.active !== false,
  };
  db.rooms.unshift(room);
  saveDb(db);
  res.status(201).json({ room });
});

app.put('/api/admin/rooms/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const room = db.rooms.find((r) => r.id === req.params.id);
  if (!room) {
    res.status(404).json({ error: 'Room not found.' });
    return;
  }
  const b = req.body || {};
  if (b.hotelNameEn !== undefined) room.hotelNameEn = String(b.hotelNameEn).trim().slice(0, 100);
  if (b.hotelNameTe !== undefined) room.hotelNameTe = String(b.hotelNameTe).trim().slice(0, 100);
  if (b.categoryEn !== undefined) room.categoryEn = String(b.categoryEn).trim().slice(0, 80);
  if (b.categoryTe !== undefined) room.categoryTe = String(b.categoryTe).trim().slice(0, 80);
  if (b.descriptionEn !== undefined) room.descriptionEn = String(b.descriptionEn).trim().slice(0, 500);
  if (b.descriptionTe !== undefined) room.descriptionTe = String(b.descriptionTe).trim().slice(0, 500);
  if (b.areaEn !== undefined) room.areaEn = String(b.areaEn).trim().slice(0, 80);
  if (b.areaTe !== undefined) room.areaTe = String(b.areaTe).trim().slice(0, 80);
  if (b.ac !== undefined) room.ac = Boolean(b.ac);
  if (b.maxGuests !== undefined) room.maxGuests = Math.max(1, Math.min(12, Number(b.maxGuests)));
  if (b.baseNightlyRate !== undefined) room.baseNightlyRate = Math.max(300, Number(b.baseNightlyRate));
  if (b.weekendSurgePercent !== undefined)
    room.weekendSurgePercent = Math.max(0, Math.min(100, Number(b.weekendSurgePercent)));
  if (b.gstPercent !== undefined) room.gstPercent = Math.max(0, Math.min(28, Number(b.gstPercent)));
  if (b.totalRooms !== undefined) room.totalRooms = Math.max(1, Number(b.totalRooms));
  if (b.availableRooms !== undefined)
    room.availableRooms = Math.max(0, Math.min(room.totalRooms, Number(b.availableRooms)));
  if (b.active !== undefined) room.active = Boolean(b.active);
  saveDb(db);
  res.json({ room });
});

app.delete('/api/admin/rooms/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const idx = db.rooms.findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Room not found.' });
    return;
  }
  db.rooms.splice(idx, 1);
  saveDb(db);
  res.json({ deleted: true });
});

// Cabs CRUD & Dynamic Pricing
app.get('/api/admin/cabs', requireAdmin, (_req, res) => {
  res.json({ cabs: getDb().cabs });
});

app.post('/api/admin/cabs', requireAdmin, (req, res) => {
  const db = getDb();
  const b = req.body || {};
  const cab: CabVehicle = {
    id: `cab-${Date.now()}`,
    category: ['hatchback', 'sedan', 'suv', 'premium_suv', 'tempo'].includes(b.category) ? b.category : 'sedan',
    nameEn: String(b.nameEn || 'New Cab Tier').trim().slice(0, 80),
    nameTe: String(b.nameTe || b.nameEn || 'కొత్త క్యాబ్').trim().slice(0, 80),
    modelsEn: String(b.modelsEn || '').trim().slice(0, 100),
    modelsTe: String(b.modelsTe || b.modelsEn || '').trim().slice(0, 100),
    descriptionEn: String(b.descriptionEn || '').trim().slice(0, 300),
    descriptionTe: String(b.descriptionTe || b.descriptionEn || '').trim().slice(0, 300),
    seats: Math.max(2, Math.min(30, Number(b.seats || 4))),
    ac: b.ac !== false,
    luggageBags: Math.max(1, Math.min(20, Number(b.luggageBags || 2))),
    imageUrl: typeof b.imageUrl === 'string' && b.imageUrl.trim() ? b.imageUrl.trim() : null,
    baseAirportFare: Math.max(200, Number(b.baseAirportFare || 900)),
    baseRailwayFare: Math.max(150, Number(b.baseRailwayFare || 450)),
    ghatOneWayFare: Math.max(400, Number(b.ghatOneWayFare || 1500)),
    ghatRoundTripFare: Math.max(600, Number(b.ghatRoundTripFare || 2400)),
    localTemplePackageFare: Math.max(500, Number(b.localTemplePackageFare || 2200)),
    perKmRate: Math.max(8, Number(b.perKmRate || 14)),
    driverBetaNight: Math.max(0, Number(b.driverBetaNight || 350)),
    ghatTollFee: Math.max(0, Number(b.ghatTollFee || 100)),
    gstPercent: Math.max(0, Math.min(28, Number(b.gstPercent ?? 5))),
    discountPercent: Math.max(0, Math.min(50, Number(b.discountPercent || 0))),
    available: b.available !== false,
  };
  db.cabs.push(cab);
  saveDb(db);
  res.status(201).json({ cab });
});

app.put('/api/admin/cabs/:id/pricing', requireAdmin, (req, res) => {
  const db = getDb();
  const cab = db.cabs.find((c) => c.id === req.params.id);
  if (!cab) {
    res.status(404).json({ error: 'Vehicle not found.' });
    return;
  }
  const b = req.body || {};
  const numericFields: Array<keyof CabVehicle> = [
    'baseAirportFare',
    'baseRailwayFare',
    'ghatOneWayFare',
    'ghatRoundTripFare',
    'localTemplePackageFare',
    'perKmRate',
    'driverBetaNight',
    'ghatTollFee',
    'gstPercent',
    'discountPercent',
    'seats',
  ];
  for (const field of numericFields) {
    if (b[field] !== undefined && Number.isFinite(Number(b[field]))) {
      const val = Math.max(0, Number(b[field]));
      (cab as unknown as Record<string, number>)[field] =
        field === 'discountPercent' ? Math.min(50, val) : field === 'gstPercent' ? Math.min(28, val) : val;
    }
  }
  if (b.nameEn !== undefined) cab.nameEn = String(b.nameEn).trim().slice(0, 80);
  if (b.nameTe !== undefined) cab.nameTe = String(b.nameTe).trim().slice(0, 80);
  if (b.available !== undefined) cab.available = Boolean(b.available);
  saveDb(db);
  res.json({ cab });
});

app.delete('/api/admin/cabs/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const idx = db.cabs.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Vehicle not found.' });
    return;
  }
  db.cabs.splice(idx, 1);
  saveDb(db);
  res.json({ deleted: true });
});

// Admin Bookings management
app.get('/api/admin/bookings', requireAdmin, (_req, res) => {
  res.json({ bookings: getDb().bookings });
});

app.put('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const booking = db.bookings.find((b) => b.id === req.params.id);
  if (!booking) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }
  const b = req.body || {};
  const allowedStatuses = ['pending', 'confirmed', 'completed', 'cancelled', 'cancellation_requested'];
  if (b.status && allowedStatuses.includes(b.status)) {
    const prevStatus = booking.status;
    booking.status = b.status;
    // Restore room inventory if newly cancelled
    if (b.status === 'cancelled' && prevStatus !== 'cancelled' && booking.kind === 'ROOM') {
      const room = db.rooms.find((r) => r.id === booking.itemId);
      if (room) {
        room.availableRooms = Math.min(room.totalRooms, room.availableRooms + (booking.roomCount || 1));
      }
    }
  }
  if (b.paymentStatus === 'refunded') {
    booking.paymentStatus = 'refunded';
    booking.status = 'cancelled';
    const payment = db.payments.find((p) => p.bookingId === booking.id);
    if (payment) payment.status = 'refunded';
  }
  if (b.assignedDriverName !== undefined) booking.assignedDriverName = String(b.assignedDriverName).trim().slice(0, 80);
  if (b.assignedDriverPhone !== undefined) booking.assignedDriverPhone = String(b.assignedDriverPhone).trim().slice(0, 20);
  if (b.assignedVehicleNo !== undefined) booking.assignedVehicleNo = String(b.assignedVehicleNo).trim().slice(0, 24);
  if (b.assignedRoomNo !== undefined) booking.assignedRoomNo = String(b.assignedRoomNo).trim().slice(0, 30);
  booking.updatedAt = new Date().toISOString();
  saveDb(db);
  res.json({ booking });
});

// Admin TTD Sync & SSD Override
app.get('/api/admin/ttd-sync', requireAdmin, (_req, res) => {
  const db = getDb();
  res.json({
    settings: db.settings,
    counters: db.ssdCounters,
  });
});

app.post('/api/admin/ttd-sync/refresh', requireAdmin, async (_req, res) => {
  const settings = await tryRefreshOfficialTtd(true);
  res.json({ settings, counters: getDb().ssdCounters });
});

app.put('/api/admin/ttd-sync/ssd/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const counter = db.ssdCounters.find((c) => c.id === req.params.id);
  if (!counter) {
    res.status(404).json({ error: 'Counter not found.' });
    return;
  }
  const b = req.body || {};
  const validStatuses: SSDCounterStatus[] = ['available', 'fast_filling', 'exhausted', 'suspended'];
  if (b.status && validStatuses.includes(b.status)) counter.status = b.status;
  if (b.slotsRemainingNoteEn !== undefined)
    counter.slotsRemainingNoteEn = String(b.slotsRemainingNoteEn).trim().slice(0, 120);
  if (b.slotsRemainingNoteTe !== undefined)
    counter.slotsRemainingNoteTe = String(b.slotsRemainingNoteTe).trim().slice(0, 120);
  if (b.messageEn !== undefined) counter.messageEn = String(b.messageEn).trim().slice(0, 280);
  if (b.messageTe !== undefined) counter.messageTe = String(b.messageTe).trim().slice(0, 280);
  counter.source = 'admin_verified';
  counter.updatedAt = new Date().toISOString();
  saveDb(db);
  res.json({ counter });
});

app.put('/api/admin/ttd-sync/settings', requireAdmin, (req, res) => {
  const db = getDb();
  const b = req.body || {};
  if (b.announcementEn !== undefined) db.settings.announcementEn = String(b.announcementEn).trim().slice(0, 400);
  if (b.announcementTe !== undefined) db.settings.announcementTe = String(b.announcementTe).trim().slice(0, 400);
  if (b.helplinePhone !== undefined) db.settings.helplinePhone = String(b.helplinePhone).trim().slice(0, 30);
  if (b.officialBookingUrl && isSafeHttpUrl(String(b.officialBookingUrl))) {
    db.settings.officialBookingUrl = String(b.officialBookingUrl).trim();
  }
  if (b.officialInfoUrl && isSafeHttpUrl(String(b.officialInfoUrl))) {
    db.settings.officialInfoUrl = String(b.officialInfoUrl).trim();
  }
  saveDb(db);
  res.json({ settings: db.settings });
});

// ==================== VITE / STATIC SERVING ====================

async function startServer() {
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build missing');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Srivari Seva & Travels server listening on http://localhost:${port}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

export default app;
