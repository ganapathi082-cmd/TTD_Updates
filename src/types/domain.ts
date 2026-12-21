export type Language = 'en' | 'te';

export type SSDCounterStatus = 'available' | 'fast_filling' | 'exhausted' | 'suspended';

export interface HotelRoom {
  id: string;
  hotelNameEn: string;
  hotelNameTe: string;
  categoryEn: string;
  categoryTe: string;
  descriptionEn: string;
  descriptionTe: string;
  areaEn: string;
  areaTe: string;
  ac: boolean;
  maxGuests: number;
  distanceAlipiriKm: number;
  distanceRailwayKm: number;
  baseNightlyRate: number;
  weekendSurgePercent: number;
  gstPercent: number;
  totalRooms: number;
  availableRooms: number;
  amenities: string[];
  imageUrl: string | null;
  imageAccent: 'suite' | 'deluxe' | 'heritage' | 'pilgrim';
  cancellationPolicyEn: string;
  cancellationPolicyTe: string;
  active: boolean;
}

export type CabCategory = 'hatchback' | 'sedan' | 'suv' | 'premium_suv' | 'tempo';

export interface CabVehicle {
  id: string;
  category: CabCategory;
  nameEn: string;
  nameTe: string;
  modelsEn: string;
  modelsTe: string;
  descriptionEn: string;
  descriptionTe: string;
  seats: number;
  ac: boolean;
  luggageBags: number;
  imageUrl: string | null;
  baseAirportFare: number;
  baseRailwayFare: number;
  ghatOneWayFare: number;
  ghatRoundTripFare: number;
  localTemplePackageFare: number;
  perKmRate: number;
  driverBetaNight: number;
  ghatTollFee: number;
  gstPercent: number;
  discountPercent: number;
  available: boolean;
}

export type CabTripType = 'airport_transfer' | 'railway_transfer' | 'ghat_oneway' | 'ghat_roundtrip' | 'local_temples';

export interface CabFareQuote {
  vehicleId: string;
  tripType: CabTripType;
  distanceKm: number;
  nightPickup: boolean;
  baseFare: number;
  extraKmCharge: number;
  ghatTollFee: number;
  nightAllowance: number;
  discountAmount: number;
  subtotal: number;
  gstPercent: number;
  gstAmount: number;
  totalAmount: number;
}

export interface TempleInfo {
  id: string;
  nameEn: string;
  nameTe: string;
  deityEn: string;
  deityTe: string;
  locationEn: string;
  locationTe: string;
  zone: 'tirupati' | 'tirumala' | 'nearby';
  timingsEn: string;
  timingsTe: string;
  distanceRailwayKm: number;
  travelMins: number;
  tipsEn: string;
  tipsTe: string;
  importanceEn?: string;
  importanceTe?: string;
  famousHighlightsEn?: string[];
  famousHighlightsTe?: string[];
  dressCodeEn: string;
  dressCodeTe: string;
  mapsUrl: string;
  imageUrl: string | null;
  featured: boolean;
}

export interface DarshanGuide {
  id: string;
  titleEn: string;
  titleTe: string;
  costLabelEn: string;
  costLabelTe: string;
  category: 'paid' | 'free' | 'slotted' | 'special';
  releaseScheduleEn: string;
  releaseScheduleTe: string;
  reportingTimeEn: string;
  reportingTimeTe: string;
  documentsEn: string;
  documentsTe: string;
  summaryEn: string;
  summaryTe: string;
  officialUrl: string;
  imageUrl?: string | null;
}

export interface SSDCounterLog {
  id: string;
  counterNameEn: string;
  counterNameTe: string;
  locationNoteEn: string;
  locationNoteTe: string;
  counterType: 'ssd' | 'dd';
  status: SSDCounterStatus;
  slotsRemainingNoteEn: string;
  slotsRemainingNoteTe: string;
  messageEn: string;
  messageTe: string;
  source: 'official_sync' | 'admin_verified';
  updatedAt: string;
  imageUrl?: string | null;
}

export interface PortalSettings {
  officialBookingUrl: string;
  officialInfoUrl: string;
  helplinePhone: string;
  supportEmail: string;
  announcementEn: string;
  announcementTe: string;
  lastSyncedAt: string;
  nextSyncAt?: string;
  refreshIntervalSec?: number;
  officialSnippetEn?: string;
  officialSnippetTe?: string;
  syncHealth: 'healthy' | 'fallback';
  syncNoteEn: string;
  syncNoteTe: string;
}

export interface PilgrimProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer';
}

export type BookingKind = 'ROOM' | 'CAB';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'cancellation_requested';
export type PaymentMethod = 'upi' | 'card' | 'netbanking';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface BookingRecord {
  id: string;
  referenceCode: string;
  kind: BookingKind;
  itemId: string;
  itemNameEn: string;
  itemNameTe: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  specialRequests: string;
  // Room details
  checkInDate?: string;
  checkOutDate?: string;
  nights?: number;
  guests?: number;
  roomCount?: number;
  assignedRoomNo?: string;
  // Cab details
  tripType?: CabTripType;
  pickupDate?: string;
  pickupTime?: string;
  pickupLocation?: string;
  dropLocation?: string;
  selectedTemples?: string[];
  nightPickup?: boolean;
  assignedDriverName?: string;
  assignedDriverPhone?: string;
  assignedVehicleNo?: string;
  // Authoritative Server Pricing
  pricingBreakdown: {
    baseAmount: number;
    surgeOrToll: number;
    nightAllowance: number;
    discountAmount: number;
    subtotal: number;
    gstPercent: number;
    gstAmount: number;
    totalAmount: number;
  };
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentOrderId?: string;
  paymentId?: string;
  paymentMethod?: PaymentMethod;
  receiptHash?: string;
  createdAt: string;
  paidAt?: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  orderId: string;
  paymentId?: string;
  method?: PaymentMethod;
  amount: number;
  currency: 'INR';
  status: PaymentStatus;
  signatureVerified: boolean;
  createdAt: string;
  verifiedAt?: string;
}

export interface AdminOverviewStats {
  todayRevenue: number;
  totalRevenue: number;
  activeCabBookings: number;
  occupiedRooms: number;
  totalRooms: number;
  pendingPayments: number;
  confirmedBookings: number;
  ssdAlertCount: number;
  revenueTrend: Array<{
    date: string;
    label: string;
    rooms: number;
    cabs: number;
    bookings: number;
  }>;
  recentBookings: BookingRecord[];
}
