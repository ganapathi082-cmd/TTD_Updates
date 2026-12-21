import { useState } from 'react';
import { Car, Check, Clock, ExternalLink, MapPin, Users, Wifi, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { HotelRoom, PortalSettings } from '../types/domain';
import { SafeImage } from './TempleArtworks';

interface RoomsViewProps {
  rooms: HotelRoom[];
  settings: PortalSettings;
  onBookRoom: (room: HotelRoom, bookingParams: { checkIn: string; checkOut: string; guests: number; roomCount: number }) => void;
}

export function RoomsView({ rooms, settings, onBookRoom }: RoomsViewProps) {
  const { t, pick, formatINR } = useI18n();
  const [activeTab, setActiveTab] = useState<'private' | 'official'>('private');
  const [selectedRoom, setSelectedRoom] = useState<HotelRoom | null>(null);
  const [checkIn, setCheckIn] = useState(() => new Date().toISOString().slice(0, 10));
  const [checkOut, setCheckOut] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [guests, setGuests] = useState(2);
  const [roomCount, setRoomCount] = useState(1);

  const amenityLabel = (key: string) => (t.rooms.amenities as Record<string, string>)[key] || key;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:py-12">
      <div className="mb-7">
        <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#4A0A12] mb-1.5">
          {pick('Private Hotels & Rooms', 'ప్రైవేట్ హోటళ్లు & గదులు')}
        </h1>
        <p className="text-sm text-[#57534E]">
          {pick(
            'Tap any stay photo to check amenities, rates, dates & book instantly.',
            'సౌకర్యాలు, ధరలు & బుకింగ్ కోసం ఏ హోటల్ ఫోటోనైనా క్లిక్ చేయండి.'
          )}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-stone-200/60 rounded-xl w-fit mb-8">
        <button
          type="button"
          onClick={() => setActiveTab('private')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            activeTab === 'private' ? 'bg-[#6B0F1A] text-white' : 'text-[#44403C]'
          }`}
        >
          {t.rooms.tabPrivate}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('official')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            activeTab === 'official' ? 'bg-[#6B0F1A] text-white' : 'text-[#44403C]'
          }`}
        >
          {t.rooms.tabOfficial}
        </button>
      </div>

      {activeTab === 'official' ? (
        <div className="rounded-2xl bg-[#FFFBEB] border border-[#D4AF37]/50 p-8 max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-[#4A0A12] mb-3">
            {t.rooms.officialTabTitle}
          </h2>
          <p className="text-sm text-[#44403C] leading-relaxed mb-6">{t.rooms.officialTabDesc}</p>
          <a
            href={settings.officialBookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#6B0F1A] text-white text-sm font-semibold"
          >
            {t.darshan.bookOfficial}
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      ) : (
        /* Clean Photo + Name ONLY Hotel Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => setSelectedRoom(room)}
              className="group relative h-72 rounded-2xl overflow-hidden text-left border border-stone-200/90 hover:border-[#D4AF37] shadow-sm hover:shadow-xl transition-all cursor-pointer bg-[#1C1917]"
            >
              <SafeImage
                src={room.imageUrl}
                alt={pick(room.hotelNameEn, room.hotelNameTe)}
                fallbackVariant="room"
                fallbackLabel={pick(room.hotelNameEn, room.hotelNameTe)}
                className="w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C070A]/90 via-[#1C070A]/18 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <h2 className="font-display text-2xl font-semibold text-white leading-snug">
                  {pick(room.hotelNameEn, room.hotelNameTe)}
                </h2>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Click-to-Open Hotel Detail & Booking Modal */}
      {selectedRoom && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedRoom(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-60 shrink-0">
              <SafeImage
                src={selectedRoom.imageUrl}
                alt={pick(selectedRoom.hotelNameEn, selectedRoom.hotelNameTe)}
                fallbackVariant="room"
                fallbackLabel={pick(selectedRoom.hotelNameEn, selectedRoom.hotelNameTe)}
                className="w-full h-full"
              />
              <button
                type="button"
                onClick={() => setSelectedRoom(null)}
                aria-label={t.rooms.close}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/92 text-[#1C1917] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/82 to-transparent p-5">
                <h2 className="font-display text-2xl font-semibold text-white">
                  {pick(selectedRoom.hotelNameEn, selectedRoom.hotelNameTe)}
                </h2>
                <p className="text-xs text-[#FDE68A]">
                  {pick(selectedRoom.categoryEn, selectedRoom.categoryTe)} · {selectedRoom.ac ? 'AC' : 'Non-AC'}
                </p>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <p className="text-sm text-[#44403C] leading-relaxed">
                {pick(selectedRoom.descriptionEn, selectedRoom.descriptionTe)}
              </p>

              <div className="flex flex-wrap gap-4 text-xs text-[#57534E] border-y border-stone-100 py-3 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#B8860B]" />
                  {pick(selectedRoom.areaEn, selectedRoom.areaTe)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#B8860B]" />
                  Max {selectedRoom.maxGuests}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#B8860B]" />
                  {selectedRoom.distanceAlipiriKm} km {t.rooms.distanceAlipiri}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-[#B8860B]" />
                  {selectedRoom.distanceRailwayKm} km {t.rooms.distanceRailway}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-[#B8860B]" />
                  {selectedRoom.availableRooms} {t.rooms.roomsLeft}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-[#44403C]">
                {selectedRoom.amenities.map((a) => (
                  <div key={a} className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#15803D]" />
                    <span>{amenityLabel(a)}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#FAF7F2] rounded-xl p-4 border border-stone-200/80 text-xs">
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1">{t.rooms.checkIn}</label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full rounded border border-stone-300 px-2 py-1.5 bg-white tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1">{t.rooms.checkOut}</label>
                  <input
                    type="date"
                    value={checkOut}
                    min={checkIn}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full rounded border border-stone-300 px-2 py-1.5 bg-white tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1">{t.rooms.guests}</label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full rounded border border-stone-300 px-2 py-1.5 bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1">{t.rooms.roomCount}</label>
                  <select
                    value={roomCount}
                    onChange={(e) => setRoomCount(Number(e.target.value))}
                    className="w-full rounded border border-stone-300 px-2 py-1.5 bg-white"
                  >
                    {[1, 2, 3].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="text-[11px] text-[#78716C]">
                <strong className="text-[#4A0A12]">{t.rooms.cancellation}:</strong>{' '}
                {pick(selectedRoom.cancellationPolicyEn, selectedRoom.cancellationPolicyTe)}
              </p>
            </div>

            <div className="px-6 py-4 bg-[#FAF7F2] border-t border-stone-200 flex items-center justify-between">
              <div className="font-mono font-bold text-lg text-[#4A0A12] tabular-nums">
                {formatINR(selectedRoom.baseNightlyRate)}{' '}
                <span className="font-sans text-xs font-normal text-[#78716C]">{t.rooms.perNight}</span>
              </div>
              <button
                type="button"
                disabled={selectedRoom.availableRooms < roomCount}
                onClick={() => {
                  const chosen = selectedRoom;
                  setSelectedRoom(null);
                  onBookRoom(chosen, { checkIn, checkOut, guests, roomCount });
                }}
                className="px-5 py-2.5 rounded-lg bg-[#6B0F1A] hover:bg-[#4A0A12] disabled:bg-stone-300 text-white text-xs font-semibold cursor-pointer"
              >
                {selectedRoom.availableRooms < roomCount ? t.rooms.soldOut : t.rooms.bookRoomBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
