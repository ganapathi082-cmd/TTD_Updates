import { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  BedDouble,
  CalendarCheck,
  Car,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { api } from '../lib/api';
import type {
  AdminOverviewStats,
  BookingRecord,
  CabVehicle,
  HotelRoom,
  PortalSettings,
  SSDCounterLog,
  SSDCounterStatus,
} from '../types/domain';
import { formatRelativeTime, getSsdStatusClasses } from './TempleArtworks';

type AdminTab = 'dashboard' | 'cabs' | 'rooms' | 'bookings' | 'ttdSync';

interface AdminPortalProps {
  token: string | null;
  onTokenChange: (token: string | null) => void;
  onExitToCustomer: () => void;
  onDataMutated: () => void;
  onOpenReceipt: (bookingId: string) => void;
}

export function AdminPortal({
  token,
  onTokenChange,
  onExitToCustomer,
  onDataMutated,
  onOpenReceipt,
}: AdminPortalProps) {
  const { t, lang, toggleLang, pick, formatINR } = useI18n();

  const [authLoading, setAuthLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [envPasscodeActive, setEnvPasscodeActive] = useState(false);
  const [adminProfile, setAdminProfile] = useState<{ email: string; name: string } | null>(null);

  // Auth form fields
  const [authName, setAuthName] = useState('Operations Manager');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Console state
  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [overview, setOverview] = useState<AdminOverviewStats | null>(null);
  const [cabs, setCabs] = useState<CabVehicle[]>([]);
  const [rooms, setRooms] = useState<HotelRoom[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [settings, setSettings] = useState<PortalSettings | null>(null);
  const [counters, setCounters] = useState<SSDCounterLog[]>([]);
  const [toast, setToast] = useState('');
  const [loadingData, setLoadingData] = useState(false);

  // Bookings filter & editing
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [editingBooking, setEditingBooking] = useState<BookingRecord | null>(null);

  // New room modal
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [newRoom, setNewRoom] = useState({
    hotelNameEn: '',
    hotelNameTe: '',
    categoryEn: 'Executive AC Room',
    categoryTe: 'ఎగ్జిక్యూటివ్ ఏసీ గది',
    areaEn: 'Alipiri Road, Tirupati',
    areaTe: 'అలిపిరి రోడ్, తిరుపతి',
    baseNightlyRate: 2400,
    weekendSurgePercent: 10,
    totalRooms: 6,
    availableRooms: 6,
    maxGuests: 3,
    ac: true,
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  }, []);

  // Check auth status
  useEffect(() => {
    let active = true;
    setAuthLoading(true);
    api
      .adminAuthStatus(token)
      .then((res) => {
        if (!active) return;
        setSetupRequired(res.setupRequired);
        setEnvPasscodeActive(res.envPasscodeActive);
        if (res.authenticated && res.admin) {
          setAdminProfile(res.admin);
        } else {
          setAdminProfile(null);
          if (token) onTokenChange(null);
        }
      })
      .catch(() => {
        if (active) setAdminProfile(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, onTokenChange]);

  const loadTabData = useCallback(
    async (activeToken: string, activeTab: AdminTab) => {
      setLoadingData(true);
      try {
        if (activeTab === 'dashboard') {
          const res = await api.adminOverview(activeToken);
          setOverview(res.stats);
        } else if (activeTab === 'cabs') {
          const res = await api.adminCabs(activeToken);
          setCabs(res.cabs);
        } else if (activeTab === 'rooms') {
          const res = await api.adminRooms(activeToken);
          setRooms(res.rooms);
        } else if (activeTab === 'bookings') {
          const res = await api.adminBookings(activeToken);
          setBookings(res.bookings);
        } else if (activeTab === 'ttdSync') {
          const res = await api.adminTtdSync(activeToken);
          setSettings(res.settings);
          setCounters(res.counters);
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to load data.');
      } finally {
        setLoadingData(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (token && adminProfile) {
      loadTabData(token, tab);
    }
  }, [token, adminProfile, tab, loadTabData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      if (setupRequired) {
        const res = await api.adminSetup({
          name: authName.trim(),
          email: authEmail.trim(),
          password: authPassword,
        });
        setAdminProfile(res.admin);
        setSetupRequired(false);
        onTokenChange(res.token);
      } else {
        const res = await api.adminLogin({
          email: envPasscodeActive ? authEmail.trim() || 'admin@srivariservicetirupati.in' : authEmail.trim(),
          password: authPassword,
        });
        setAdminProfile(res.admin);
        onTokenChange(res.token);
      }
      setAuthPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0F172A] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-md h-64 rounded-2xl bg-slate-800/70 animate-pulse" />
      </div>
    );
  }

  // Admin Login / First-Run Setup Gate
  if (!token || !adminProfile) {
    return (
      <div className="min-h-screen bg-[#0F172A] kolam-bg-dark text-white flex flex-col">
        <header className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onExitToCustomer}
            className="inline-flex items-center gap-2 text-xs text-slate-300 hover:text-[#F59E0B] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t.admin.backToCustomer}
          </button>
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4AF37]/40 text-xs font-medium text-[#FDE68A] cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" />
            {lang === 'en' ? 'EN | తెలుగు' : 'తెలుగు | EN'}
          </button>
        </header>

        <div className="flex-1 flex items-center justify-center p-5">
          <form
            onSubmit={handleAuthSubmit}
            className="w-full max-w-md rounded-2xl bg-slate-900/95 border border-[#D4AF37]/30 p-7 shadow-2xl space-y-5"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#D4AF37]/15 text-[#F59E0B] flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display text-xl font-semibold text-white">
                  {setupRequired ? t.admin.setupTitle : t.admin.loginTitle}
                </h1>
                <p className="text-xs text-slate-400">{t.brandName}</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {setupRequired
                ? t.admin.setupDesc
                : envPasscodeActive
                ? t.admin.envPasscodeHint
                : t.admin.loginDesc}
            </p>

            {authError && (
              <div className="rounded-lg bg-red-500/15 border border-red-400/30 px-3.5 py-2.5 text-xs text-red-200">
                {authError}
              </div>
            )}

            {setupRequired && (
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">{t.admin.nameLabel}</label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            )}

            {(!envPasscodeActive || setupRequired) && (
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">{t.admin.emailLabel}</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="admin@srivariservicetirupati.in"
                  className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-300 mb-1.5">
                {envPasscodeActive && !setupRequired ? t.admin.passcodeLabel : t.admin.passwordLabel}
              </label>
              <input
                type="password"
                required
                minLength={setupRequired ? 8 : 1}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-3 rounded-lg bg-[#D4AF37] hover:bg-[#F59E0B] disabled:opacity-60 text-[#0F172A] font-semibold text-sm cursor-pointer transition-colors"
            >
              {setupRequired ? t.admin.setupBtn : t.admin.loginBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navItems: Array<{ key: AdminTab; icon: typeof LayoutDashboard; label: string }> = [
    { key: 'dashboard', icon: LayoutDashboard, label: t.admin.tabs.dashboard },
    { key: 'cabs', icon: Car, label: t.admin.tabs.cabs },
    { key: 'rooms', icon: BedDouble, label: t.admin.tabs.rooms },
    { key: 'bookings', icon: CalendarCheck, label: t.admin.tabs.bookings },
    { key: 'ttdSync', icon: ShieldCheck, label: t.admin.tabs.ttdSync },
  ];

  const handleSaveCab = async (cab: CabVehicle) => {
    try {
      await api.adminUpdateCabPricing(token, cab.id, cab);
      showToast(t.admin.cabsManager.savedMsg);
      onDataMutated();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleSaveRoom = async (room: HotelRoom) => {
    try {
      await api.adminUpdateRoom(token, room.id, room);
      showToast(t.admin.roomsManager.savedMsg);
      onDataMutated();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.adminCreateRoom(token, newRoom);
      setRooms((prev) => [res.room, ...prev]);
      setShowAddRoom(false);
      setNewRoom({ ...newRoom, hotelNameEn: '', hotelNameTe: '' });
      showToast(t.admin.roomsManager.savedMsg);
      onDataMutated();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Create failed');
    }
  };

  const handleUpdateBooking = async (b: BookingRecord, extra?: Record<string, unknown>) => {
    try {
      const res = await api.adminUpdateBooking(token, b.id, {
        status: b.status,
        assignedDriverName: b.assignedDriverName,
        assignedDriverPhone: b.assignedDriverPhone,
        assignedVehicleNo: b.assignedVehicleNo,
        assignedRoomNo: b.assignedRoomNo,
        ...extra,
      });
      setBookings((prev) => prev.map((x) => (x.id === b.id ? res.booking : x)));
      setEditingBooking(null);
      showToast('Booking updated');
      onDataMutated();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handleUpdateCounter = async (counter: SSDCounterLog) => {
    try {
      const res = await api.adminUpdateSsd(token, counter.id, {
        status: counter.status,
        slotsRemainingNoteEn: counter.slotsRemainingNoteEn,
        slotsRemainingNoteTe: counter.slotsRemainingNoteTe,
        messageEn: counter.messageEn,
        messageTe: counter.messageTe,
      });
      setCounters((prev) => prev.map((c) => (c.id === counter.id ? res.counter : c)));
      showToast('SSD status updated live');
      onDataMutated();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handleSaveSettings = async () => {
    if (!settings) return;
    try {
      const res = await api.adminUpdateSettings(token, settings);
      setSettings(res.settings);
      showToast('Announcements updated live');
      onDataMutated();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleRefreshSync = async () => {
    try {
      const res = await api.adminRefreshTtd(token);
      setSettings(res.settings);
      setCounters(res.counters);
      showToast('Sync check completed');
      onDataMutated();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Sync failed');
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (bookingStatusFilter !== 'all' && b.status !== bookingStatusFilter) return false;
    if (!bookingSearch.trim()) return true;
    const q = bookingSearch.toLowerCase();
    return (
      b.referenceCode.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      b.customerPhone.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#0F172A] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#0F172A] text-white flex flex-col shrink-0">
        <div className="px-5 py-5 border-b border-slate-800">
          <div className="font-display text-lg font-semibold text-[#FDE68A] leading-tight">
            {t.brandName}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">{t.admin.portalTitle}</p>
        </div>

        <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-1 p-3 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left ${
                  tab === item.key
                    ? 'bg-[#D4AF37] text-[#0F172A] font-semibold'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 flex lg:flex-col gap-2">
          <button
            type="button"
            onClick={onExitToCustomer}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t.admin.backToCustomer}
          </button>
          <button
            type="button"
            onClick={() => {
              onTokenChange(null);
              setAdminProfile(null);
            }}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-300 hover:bg-red-950/40 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t.admin.signOut}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500 truncate">
            {t.admin.portalTitle} / <span className="font-semibold text-[#0F172A]">{t.admin.tabs[tab]}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-500">{adminProfile.name}</span>
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-[#0F172A] hover:border-[#D4AF37] cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-[#6B0F1A]" />
              {lang === 'en' ? 'EN | తెలుగు' : 'తెలుగు | EN'}
            </button>
          </div>
        </header>

        {toast && (
          <div className="mx-6 mt-4 rounded-lg bg-[#0F172A] text-[#FDE68A] px-4 py-2.5 text-xs font-medium">
            {toast}
          </div>
        )}

        <main className="p-6 space-y-6 flex-1 overflow-x-hidden">
          {loadingData && (
            <div className="text-xs text-slate-500">Loading...</div>
          )}

          {/* OVERVIEW DASHBOARD */}
          {tab === 'dashboard' && overview && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">
                {[
                  { label: t.admin.kpi.todayRevenue, value: formatINR(overview.todayRevenue) },
                  { label: t.admin.kpi.totalRevenue, value: formatINR(overview.totalRevenue) },
                  { label: t.admin.kpi.activeCabs, value: String(overview.activeCabBookings) },
                  {
                    label: t.admin.kpi.occupancy,
                    value: `${overview.occupiedRooms} / ${overview.totalRooms}`,
                  },
                  { label: t.admin.kpi.pendingPayments, value: String(overview.pendingPayments) },
                  { label: t.admin.kpi.ssdAlerts, value: String(overview.ssdAlertCount) },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white rounded-xl border border-slate-200 p-4">
                    <p className="text-[11px] text-slate-500 mb-1">{kpi.label}</p>
                    <p className="font-mono text-xl font-bold text-[#0F172A] tabular-nums">{kpi.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h2 className="font-semibold text-sm text-[#0F172A] mb-4">{t.admin.charts.revenueTitle}</h2>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overview.revenueTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#475569' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                      <Tooltip formatter={(val) => formatINR(Number(val || 0))} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="rooms" name={t.admin.charts.roomsSeries} fill="#6B0F1A" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="cabs" name={t.admin.charts.cabsSeries} fill="#D4AF37" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200">
                  <h2 className="font-semibold text-sm text-[#0F172A]">{t.admin.charts.recentBookings}</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-5 py-3 font-medium">ID</th>
                        <th className="px-5 py-3 font-medium">Customer</th>
                        <th className="px-5 py-3 font-medium">Service</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 font-medium text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 tabular-nums">
                      {overview.recentBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3 font-mono font-semibold text-[#6B0F1A]">{b.referenceCode}</td>
                          <td className="px-5 py-3">{b.customerName}</td>
                          <td className="px-5 py-3 max-w-xs truncate">{pick(b.itemNameEn, b.itemNameTe)}</td>
                          <td className="px-5 py-3">{t.status[b.status]}</td>
                          <td className="px-5 py-3 text-right font-mono font-medium">
                            {formatINR(b.pricingBreakdown.totalAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* CAB DYNAMIC PRICING MANAGER */}
          {tab === 'cabs' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-semibold text-lg text-[#0F172A]">{t.admin.cabsManager.title}</h1>
                <p className="text-xs text-slate-500">{t.admin.cabsManager.subtitle}</p>
              </div>
              <div className="space-y-4">
                {cabs.map((cab) => (
                  <div key={cab.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-semibold text-sm text-[#0F172A]">{pick(cab.nameEn, cab.nameTe)}</h2>
                        <p className="text-xs text-slate-500">{pick(cab.modelsEn, cab.modelsTe)}</p>
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={cab.available}
                          onChange={(e) =>
                            setCabs((prev) =>
                              prev.map((x) => (x.id === cab.id ? { ...x, available: e.target.checked } : x))
                            )
                          }
                          className="accent-[#6B0F1A]"
                        />
                        {t.status.available}
                      </label>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs tabular-nums">
                      {(
                        [
                          ['baseAirportFare', t.admin.cabsManager.airport],
                          ['baseRailwayFare', t.admin.cabsManager.railway],
                          ['ghatOneWayFare', t.admin.cabsManager.ghatOneWay],
                          ['ghatRoundTripFare', t.admin.cabsManager.ghatRound],
                          ['localTemplePackageFare', t.admin.cabsManager.localPkg],
                          ['perKmRate', t.admin.cabsManager.perKm],
                          ['driverBetaNight', t.admin.cabsManager.nightBeta],
                          ['ghatTollFee', t.admin.cabsManager.ghatToll],
                          ['discountPercent', t.admin.cabsManager.discount],
                          ['gstPercent', t.admin.cabsManager.gst],
                        ] as const
                      ).map(([field, label]) => (
                        <div key={field}>
                          <label className="block text-[11px] text-slate-500 mb-1">{label}</label>
                          <input
                            type="number"
                            value={cab[field]}
                            onChange={(e) =>
                              setCabs((prev) =>
                                prev.map((x) =>
                                  x.id === cab.id ? { ...x, [field]: Number(e.target.value) } : x
                                )
                              )
                            }
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleSaveCab(cab)}
                        className="px-4 py-2 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] text-white text-xs font-semibold cursor-pointer"
                      >
                        {t.admin.cabsManager.savePricing}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ROOMS INVENTORY MANAGER */}
          {tab === 'rooms' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-semibold text-lg text-[#0F172A]">{t.admin.roomsManager.title}</h1>
                  <p className="text-xs text-slate-500">{t.admin.roomsManager.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddRoom((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.admin.roomsManager.addRoom}
                </button>
              </div>

              {showAddRoom && (
                <form
                  onSubmit={handleCreateRoom}
                  className="bg-white rounded-xl border border-[#D4AF37] p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"
                >
                  <input
                    required
                    placeholder="Hotel Name (EN)"
                    value={newRoom.hotelNameEn}
                    onChange={(e) => setNewRoom({ ...newRoom, hotelNameEn: e.target.value })}
                    className="rounded-lg border border-slate-300 px-3 py-2"
                  />
                  <input
                    placeholder="హోటల్ పేరు (TE)"
                    value={newRoom.hotelNameTe}
                    onChange={(e) => setNewRoom({ ...newRoom, hotelNameTe: e.target.value })}
                    className="rounded-lg border border-slate-300 px-3 py-2"
                  />
                  <input
                    required
                    placeholder="Category (EN)"
                    value={newRoom.categoryEn}
                    onChange={(e) => setNewRoom({ ...newRoom, categoryEn: e.target.value })}
                    className="rounded-lg border border-slate-300 px-3 py-2"
                  />
                  <input
                    type="number"
                    placeholder="Nightly Rate"
                    value={newRoom.baseNightlyRate}
                    onChange={(e) => setNewRoom({ ...newRoom, baseNightlyRate: Number(e.target.value) })}
                    className="rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                  <input
                    type="number"
                    placeholder="Total Rooms"
                    value={newRoom.totalRooms}
                    onChange={(e) =>
                      setNewRoom({
                        ...newRoom,
                        totalRooms: Number(e.target.value),
                        availableRooms: Number(e.target.value),
                      })
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 font-mono"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#6B0F1A] text-white font-semibold py-2 cursor-pointer"
                  >
                    {t.admin.roomsManager.saveChanges}
                  </button>
                </form>
              )}

              <div className="space-y-4">
                {rooms.map((room) => (
                  <div key={room.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">Hotel (EN)</label>
                        <input
                          value={room.hotelNameEn}
                          onChange={(e) =>
                            setRooms((prev) =>
                              prev.map((x) => (x.id === room.id ? { ...x, hotelNameEn: e.target.value } : x))
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">హోటల్ (TE)</label>
                        <input
                          value={room.hotelNameTe}
                          onChange={(e) =>
                            setRooms((prev) =>
                              prev.map((x) => (x.id === room.id ? { ...x, hotelNameTe: e.target.value } : x))
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">{t.admin.roomsManager.rate}</label>
                        <input
                          type="number"
                          value={room.baseNightlyRate}
                          onChange={(e) =>
                            setRooms((prev) =>
                              prev.map((x) =>
                                x.id === room.id ? { ...x, baseNightlyRate: Number(e.target.value) } : x
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">{t.admin.roomsManager.surge}</label>
                        <input
                          type="number"
                          value={room.weekendSurgePercent}
                          onChange={(e) =>
                            setRooms((prev) =>
                              prev.map((x) =>
                                x.id === room.id ? { ...x, weekendSurgePercent: Number(e.target.value) } : x
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          {t.admin.roomsManager.available}
                        </label>
                        <input
                          type="number"
                          value={room.availableRooms}
                          onChange={(e) =>
                            setRooms((prev) =>
                              prev.map((x) =>
                                x.id === room.id ? { ...x, availableRooms: Number(e.target.value) } : x
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">{t.admin.roomsManager.total}</label>
                        <input
                          type="number"
                          value={room.totalRooms}
                          onChange={(e) =>
                            setRooms((prev) =>
                              prev.map((x) =>
                                x.id === room.id ? { ...x, totalRooms: Number(e.target.value) } : x
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={room.active}
                          onChange={(e) =>
                            setRooms((prev) =>
                              prev.map((x) => (x.id === room.id ? { ...x, active: e.target.checked } : x))
                            )
                          }
                          className="accent-[#6B0F1A]"
                        />
                        Active on Portal
                      </label>
                      <button
                        type="button"
                        onClick={() => handleSaveRoom(room)}
                        className="px-4 py-2 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] text-white text-xs font-semibold cursor-pointer"
                      >
                        {t.admin.roomsManager.saveChanges}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BOOKINGS & RECEIPTS MANAGER */}
          {tab === 'bookings' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-semibold text-lg text-[#0F172A]">{t.admin.bookingsManager.title}</h1>
                <p className="text-xs text-slate-500">{t.admin.bookingsManager.subtitle}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <input
                  type="text"
                  placeholder={t.admin.bookingsManager.searchPlaceholder}
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  className="flex-1 min-w-[220px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs"
                />
                <select
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="all">{t.admin.bookingsManager.allStatuses}</option>
                  <option value="confirmed">{t.status.confirmed}</option>
                  <option value="pending">{t.status.pending}</option>
                  <option value="completed">{t.status.completed}</option>
                  <option value="cancellation_requested">{t.status.cancellation_requested}</option>
                  <option value="cancelled">{t.status.cancelled}</option>
                </select>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">ID</th>
                        <th className="px-4 py-3 font-medium">Pilgrim</th>
                        <th className="px-4 py-3 font-medium">Type</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Payment</th>
                        <th className="px-4 py-3 font-medium text-right">Total</th>
                        <th className="px-4 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 tabular-nums">
                      {filteredBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-mono font-semibold text-[#6B0F1A]">{b.referenceCode}</td>
                          <td className="px-4 py-3">
                            <div className="font-medium">{b.customerName}</div>
                            <div className="text-[11px] text-slate-500 font-mono">{b.customerPhone}</div>
                          </td>
                          <td className="px-4 py-3">{b.kind}</td>
                          <td className="px-4 py-3">{t.status[b.status]}</td>
                          <td className="px-4 py-3">{t.status[b.paymentStatus]}</td>
                          <td className="px-4 py-3 text-right font-mono font-medium">
                            {formatINR(b.pricingBreakdown.totalAmount)}
                          </td>
                          <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setEditingBooking({ ...b })}
                              className="text-[#6B0F1A] hover:underline font-medium cursor-pointer"
                            >
                              Manage
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenReceipt(b.id)}
                              className="text-slate-600 hover:underline cursor-pointer"
                            >
                              {t.admin.bookingsManager.receipt}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {editingBooking && (
                <div className="bg-white rounded-xl border border-[#D4AF37] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm font-mono text-[#4A0A12]">
                      {editingBooking.referenceCode} — {editingBooking.customerName}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingBooking(null)}
                      className="text-xs text-slate-500 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    {editingBooking.kind === 'CAB' ? (
                      <>
                        <input
                          placeholder={t.admin.bookingsManager.assignDriver}
                          value={editingBooking.assignedDriverName || ''}
                          onChange={(e) =>
                            setEditingBooking({ ...editingBooking, assignedDriverName: e.target.value })
                          }
                          className="rounded-lg border border-slate-300 px-3 py-2"
                        />
                        <input
                          placeholder={t.admin.bookingsManager.driverPhone}
                          value={editingBooking.assignedDriverPhone || ''}
                          onChange={(e) =>
                            setEditingBooking({ ...editingBooking, assignedDriverPhone: e.target.value })
                          }
                          className="rounded-lg border border-slate-300 px-3 py-2 font-mono"
                        />
                        <input
                          placeholder={t.admin.bookingsManager.vehicleNo}
                          value={editingBooking.assignedVehicleNo || ''}
                          onChange={(e) =>
                            setEditingBooking({ ...editingBooking, assignedVehicleNo: e.target.value })
                          }
                          className="rounded-lg border border-slate-300 px-3 py-2 font-mono"
                        />
                      </>
                    ) : (
                      <input
                        placeholder={t.admin.bookingsManager.roomNo}
                        value={editingBooking.assignedRoomNo || ''}
                        onChange={(e) =>
                          setEditingBooking({ ...editingBooking, assignedRoomNo: e.target.value })
                        }
                        className="rounded-lg border border-slate-300 px-3 py-2"
                      />
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdateBooking(editingBooking)}
                      className="px-4 py-2 rounded-lg bg-[#6B0F1A] text-white text-xs font-semibold cursor-pointer"
                    >
                      {t.admin.bookingsManager.saveAssignment}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateBooking(editingBooking, { status: 'completed' })}
                      className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium cursor-pointer"
                    >
                      {t.admin.bookingsManager.markCompleted}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateBooking(editingBooking, {
                          status: 'cancelled',
                          paymentStatus: 'refunded',
                        })
                      }
                      className="px-4 py-2 rounded-lg bg-red-50 text-red-700 text-xs font-semibold cursor-pointer"
                    >
                      {t.admin.bookingsManager.issueRefund}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TTD SYNC & SSD OVERRIDE */}
          {tab === 'ttdSync' && settings && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-semibold text-lg text-[#0F172A]">{t.admin.ttdManager.title}</h1>
                  <p className="text-xs text-slate-500">{t.admin.ttdManager.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={handleRefreshSync}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {t.admin.ttdManager.refreshSync}
                </button>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 text-xs">
                <div className="text-slate-500 tabular-nums">
                  {t.ticker.lastSynced}: {formatRelativeTime(settings.lastSyncedAt, lang)} ·{' '}
                  {pick(settings.syncNoteEn, settings.syncNoteTe)}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      {t.admin.ttdManager.announcementEn}
                    </label>
                    <textarea
                      rows={3}
                      value={settings.announcementEn}
                      onChange={(e) => setSettings({ ...settings, announcementEn: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      {t.admin.ttdManager.announcementTe}
                    </label>
                    <textarea
                      rows={3}
                      value={settings.announcementTe}
                      onChange={(e) => setSettings({ ...settings, announcementTe: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveSettings}
                    className="px-4 py-2 rounded-lg bg-[#6B0F1A] text-white font-semibold cursor-pointer"
                  >
                    {t.admin.ttdManager.saveSettings}
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {counters.map((counter) => (
                  <div key={counter.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-semibold text-sm text-[#0F172A]">
                        {pick(counter.counterNameEn, counter.counterNameTe)}
                      </h2>
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 rounded font-semibold ${getSsdStatusClasses(counter.status)}`}>
                          {t.status[counter.status]}
                        </span>
                        <select
                          value={counter.status}
                          onChange={(e) =>
                            setCounters((prev) =>
                              prev.map((c) =>
                                c.id === counter.id ? { ...c, status: e.target.value as SSDCounterStatus } : c
                              )
                            )
                          }
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5"
                        >
                          <option value="available">{t.status.available}</option>
                          <option value="fast_filling">{t.status.fast_filling}</option>
                          <option value="exhausted">{t.status.exhausted}</option>
                          <option value="suspended">{t.status.suspended}</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          {t.admin.ttdManager.noteEn}
                        </label>
                        <input
                          value={counter.slotsRemainingNoteEn}
                          onChange={(e) =>
                            setCounters((prev) =>
                              prev.map((c) =>
                                c.id === counter.id ? { ...c, slotsRemainingNoteEn: e.target.value } : c
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">
                          {t.admin.ttdManager.noteTe}
                        </label>
                        <input
                          value={counter.slotsRemainingNoteTe}
                          onChange={(e) =>
                            setCounters((prev) =>
                              prev.map((c) =>
                                c.id === counter.id ? { ...c, slotsRemainingNoteTe: e.target.value } : c
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleUpdateCounter(counter)}
                        className="px-4 py-2 rounded-lg bg-[#6B0F1A] text-white font-semibold cursor-pointer"
                      >
                        {t.admin.ttdManager.updateCounter}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
