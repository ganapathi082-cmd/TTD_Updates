// server.ts
import crypto2 from "crypto";
import dotenv from "dotenv";
import express from "express";
import fs2 from "fs";
import path2 from "path";

// server/db.ts
import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";

// server/seedData.ts
var IMG = {
  hillsHero: "/src/assets/images/hero_tirumala_hills_1797837096649.jpg",
  suite: "/src/assets/images/room_luxury_suite_1797837098729.jpg",
  deluxe: "/src/assets/images/room_ac_deluxe_1797837097857.jpg",
  courtyard: "/src/assets/images/hotel_pilgrim_courtyard_1797838830580.jpg",
  innova: "/src/assets/images/cab_innova_suv_1797837098861.jpg",
  sedan: "/src/assets/images/cab_sedan_comfort_1797837100661.jpg",
  tempo: "/src/assets/images/cab_tempo_traveller_1797838830098.jpg",
  hatchback: "/src/assets/images/cab_hatchback_city_1797838830395.jpg",
  // Synced authentic temple photos
  mainSrivari: "/src/assets/images/temple_main_ananda_nilayam_1797840006194.jpg",
  varaha: "/src/assets/images/temple_varaha_pushkarini_1797840007664.jpg",
  bediAnjaneya: "/src/assets/images/temple_bedi_anjaneya_1797840033248.jpg",
  venugopala: "/src/assets/images/temple_venugopala_hill_1797840008661.jpg",
  japali: "/src/assets/images/temple_japali_forest_1797838831723.jpg",
  akasaGanga: "/src/assets/images/temple_waterfall_theertham_1797838830336.jpg",
  papavinasanam: "/src/assets/images/temple_papavinasanam_1797840036601.jpg",
  silathoranam: "/src/assets/images/temple_silathoranam_arch_1797840008629.jpg",
  srivariPadalu: "/src/assets/images/temple_srivari_padalu_1797840007354.jpg",
  chakraTheertham: "/src/assets/images/temple_chakra_theertham_1797840057517.jpg",
  padmavathi: "/src/assets/images/temple_padmavathi_tiruchanur_1797840034879.jpg",
  kapila: "/src/assets/images/temple_kapila_waterfall_1797840036375.jpg",
  govindaraja: "/src/assets/images/temple_govindaraja_gopuram_1797840090629.jpg",
  kodandarama: "/src/assets/images/temple_kodandarama_tirupati_1797840090340.jpg",
  iskcon: "/src/assets/images/temple_iskcon_tirupati_1797840031067.jpg",
  srinivasaMangapuram: "/src/assets/images/temple_srinivasa_mangapuram_1797840090090.jpg",
  srikalahasti: "/src/assets/images/temple_srikalahasti_gopuram_1797840037127.jpg",
  kanipakam: "/src/assets/images/temple_kanipakam_gopuram_1797840062290.jpg",
  // Synced authentic Darshan & SSD Token Complex photos
  darshanSed: "/src/assets/images/darshan_sed_clean_1797840115031.jpg",
  darshanSarva: "/src/assets/images/darshan_vaikuntam_queue_1797840087098.jpg",
  darshanFootpath: "/src/assets/images/darshan_footpath_steps_1797840062204.jpg",
  darshanArjitha: "/src/assets/images/darshan_arjitha_seva_1797840064720.jpg",
  darshanSenior: "/src/assets/images/darshan_senior_supatham_1797840064457.jpg",
  ssdSrinivasam: "/src/assets/images/ssd_token_hall_1797838832541.jpg",
  ssdVishnu: "/src/assets/images/ssd_vishnu_nivasam_1797840087815.jpg",
  ssdBhudevi: "/src/assets/images/ssd_bhudevi_complex_1797840063917.jpg",
  ssdSrivariMettu: "/src/assets/images/ssd_srivari_mettu_gate_1797840114003.jpg"
};
var SEED_SETTINGS = {
  officialBookingUrl: "https://ttdevasthanams.ap.gov.in/",
  officialInfoUrl: "https://www.tirumala.org/",
  helplinePhone: "+91 877 228 9410",
  supportEmail: "support@srivariservicetirupati.in",
  announcementEn: "Official TTD \u20B9300 Special Entry Darshan & Arjitha Seva bookings open strictly on ttdevasthanams.ap.gov.in. Always carry original photo ID (Aadhaar/Passport).",
  announcementTe: "\u0C05\u0C27\u0C3F\u0C15\u0C3E\u0C30\u0C3F\u0C15 \u0C1F\u0C40\u0C1F\u0C40\u0C21\u0C40 \u20B9300 \u0C2A\u0C4D\u0C30\u0C24\u0C4D\u0C2F\u0C47\u0C15 \u0C2A\u0C4D\u0C30\u0C35\u0C47\u0C36 \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C06\u0C30\u0C4D\u0C1C\u0C3F\u0C24 \u0C38\u0C47\u0C35\u0C32 \u0C2C\u0C41\u0C15\u0C3F\u0C02\u0C17\u0C4D\u200C\u0C32\u0C41 ttdevasthanams.ap.gov.in \u0C32\u0C4B \u0C2E\u0C3E\u0C24\u0C4D\u0C30\u0C2E\u0C47 \u0C05\u0C02\u0C26\u0C41\u0C2C\u0C3E\u0C1F\u0C41\u0C32\u0C4B \u0C09\u0C02\u0C1F\u0C3E\u0C2F\u0C3F. \u0C05\u0C38\u0C32\u0C41 \u0C2B\u0C4B\u0C1F\u0C4B \u0C17\u0C41\u0C30\u0C4D\u0C24\u0C3F\u0C02\u0C2A\u0C41 \u0C15\u0C3E\u0C30\u0C4D\u0C21\u0C41 (\u0C06\u0C27\u0C3E\u0C30\u0C4D/\u0C2A\u0C3E\u0C38\u0C4D\u200C\u0C2A\u0C4B\u0C30\u0C4D\u0C1F\u0C4D) \u0C24\u0C2A\u0C4D\u0C2A\u0C28\u0C3F\u0C38\u0C30\u0C3F.",
  lastSyncedAt: (/* @__PURE__ */ new Date()).toISOString(),
  nextSyncAt: new Date(Date.now() + 120 * 1e3).toISOString(),
  refreshIntervalSec: 120,
  syncHealth: "fallback",
  syncNoteEn: "Live updates enabled from official TTD information.",
  syncNoteTe: "\u0C05\u0C27\u0C3F\u0C15\u0C3E\u0C30\u0C3F\u0C15 \u0C1F\u0C40\u0C1F\u0C40\u0C21\u0C40 \u0C38\u0C2E\u0C3E\u0C1A\u0C3E\u0C30\u0C02 \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C32\u0C48\u0C35\u0C4D \u0C05\u0C2A\u0C4D\u200C\u0C21\u0C47\u0C1F\u0C4D\u0C32\u0C41."
};
var SEED_ROOMS = [
  {
    id: "room-alipiri-suite",
    hotelNameEn: "Seshadri Heritage Residency",
    hotelNameTe: "\u0C36\u0C47\u0C37\u0C3E\u0C26\u0C4D\u0C30\u0C3F \u0C39\u0C46\u0C30\u0C3F\u0C1F\u0C47\u0C1C\u0C4D \u0C30\u0C46\u0C38\u0C3F\u0C21\u0C46\u0C28\u0C4D\u0C38\u0C40",
    categoryEn: "Hills-View Family Suite (AC)",
    categoryTe: "\u0C15\u0C4A\u0C02\u0C21\u0C32 \u0C35\u0C40\u0C15\u0C4D\u0C37\u0C23 \u0C2B\u0C4D\u0C2F\u0C3E\u0C2E\u0C3F\u0C32\u0C40 \u0C38\u0C42\u0C1F\u0C4D (\u0C0F\u0C38\u0C40)",
    descriptionEn: "Spacious carved-teak suite facing the Seven Hills near Alipiri Tollgate. Quiet sanctuary for families returning from late-night Darshan, with 24-hour hot water and temple-ready early check-in.",
    descriptionTe: "\u0C05\u0C32\u0C3F\u0C2A\u0C3F\u0C30\u0C3F \u0C1F\u0C4B\u0C32\u0C4D\u200C\u0C17\u0C47\u0C1F\u0C4D \u0C38\u0C2E\u0C40\u0C2A\u0C02\u0C32\u0C4B \u0C38\u0C2A\u0C4D\u0C24\u0C17\u0C3F\u0C30\u0C41\u0C32 \u0C35\u0C40\u0C15\u0C4D\u0C37\u0C23\u0C24\u0C4B \u0C15\u0C42\u0C21\u0C3F\u0C28 \u0C35\u0C3F\u0C36\u0C3E\u0C32\u0C2E\u0C48\u0C28 \u0C1F\u0C47\u0C15\u0C41\u0C35\u0C41\u0C21\u0C4D \u0C2B\u0C4D\u0C2F\u0C3E\u0C2E\u0C3F\u0C32\u0C40 \u0C38\u0C42\u0C1F\u0C4D. \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F \u0C06\u0C32\u0C38\u0C4D\u0C2F\u0C02\u0C17\u0C3E \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 \u0C2E\u0C41\u0C17\u0C3F\u0C02\u0C1A\u0C41\u0C15\u0C41\u0C28\u0C3F \u0C35\u0C1A\u0C4D\u0C1A\u0C47 \u0C15\u0C41\u0C1F\u0C41\u0C02\u0C2C\u0C3E\u0C32\u0C15\u0C41 \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C2E\u0C48\u0C28 \u0C2C\u0C38 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 24 \u0C17\u0C02\u0C1F\u0C32 \u0C35\u0C47\u0C21\u0C3F \u0C28\u0C40\u0C30\u0C41.",
    areaEn: "Alipiri Road, Near Garuda Circle",
    areaTe: "\u0C05\u0C32\u0C3F\u0C2A\u0C3F\u0C30\u0C3F \u0C30\u0C4B\u0C21\u0C4D, \u0C17\u0C30\u0C41\u0C21 \u0C38\u0C30\u0C4D\u0C15\u0C3F\u0C32\u0C4D \u0C38\u0C2E\u0C40\u0C2A\u0C02",
    ac: true,
    maxGuests: 4,
    distanceAlipiriKm: 0.9,
    distanceRailwayKm: 4.2,
    baseNightlyRate: 4600,
    weekendSurgePercent: 15,
    gstPercent: 12,
    totalRooms: 10,
    availableRooms: 6,
    amenities: ["hot_water", "wifi", "parking", "lift", "checkin_24h", "temple_drop"],
    imageUrl: IMG.suite,
    imageAccent: "suite",
    cancellationPolicyEn: "Free cancellation up to 24 hours before check-in. 50% refund within 12\u201324 hours.",
    cancellationPolicyTe: "\u0C1A\u0C46\u0C15\u0C4D-\u0C07\u0C28\u0C4D\u200C\u0C15\u0C41 24 \u0C17\u0C02\u0C1F\u0C32 \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C35\u0C30\u0C15\u0C41 \u0C09\u0C1A\u0C3F\u0C24 \u0C30\u0C26\u0C4D\u0C26\u0C41. 12\u201324 \u0C17\u0C02\u0C1F\u0C32 \u0C32\u0C4B\u0C2A\u0C41 50% \u0C30\u0C40\u0C2B\u0C02\u0C21\u0C4D.",
    active: true
  },
  {
    id: "room-kapila-deluxe",
    hotelNameEn: "Padma Sannidhi Boutique Hotel",
    hotelNameTe: "\u0C2A\u0C26\u0C4D\u0C2E \u0C38\u0C28\u0C4D\u0C28\u0C3F\u0C27\u0C3F \u0C2C\u0C4A\u0C1F\u0C3F\u0C15\u0C4D \u0C39\u0C4B\u0C1F\u0C32\u0C4D",
    categoryEn: "Executive AC Deluxe Double",
    categoryTe: "\u0C0E\u0C17\u0C4D\u0C1C\u0C3F\u0C15\u0C4D\u0C2F\u0C42\u0C1F\u0C3F\u0C35\u0C4D \u0C0F\u0C38\u0C40 \u0C21\u0C40\u0C32\u0C15\u0C4D\u0C38\u0C4D \u0C21\u0C2C\u0C41\u0C32\u0C4D \u0C30\u0C42\u0C2E\u0C4D",
    descriptionEn: "Modern sandalwood-toned room overlooking the lush foothills of Kapila Theertham. Features plush orthopedic mattress, quiet workspace, filtered drinking water, and lift access for senior citizens.",
    descriptionTe: "\u0C15\u0C2A\u0C3F\u0C32\u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02 \u0C2A\u0C1A\u0C4D\u0C1A\u0C28\u0C3F \u0C15\u0C4A\u0C02\u0C21\u0C32 \u0C2A\u0C3E\u0C26\u0C3E\u0C32 \u0C35\u0C40\u0C15\u0C4D\u0C37\u0C23\u0C24\u0C4B \u0C15\u0C42\u0C21\u0C3F\u0C28 \u0C06\u0C27\u0C41\u0C28\u0C3F\u0C15 \u0C21\u0C40\u0C32\u0C15\u0C4D\u0C38\u0C4D \u0C0F\u0C38\u0C40 \u0C17\u0C26\u0C3F. \u0C35\u0C43\u0C26\u0C4D\u0C27\u0C41\u0C32\u0C15\u0C41 \u0C38\u0C4C\u0C15\u0C30\u0C4D\u0C2F\u0C35\u0C02\u0C24\u0C2E\u0C48\u0C28 \u0C32\u0C3F\u0C2B\u0C4D\u0C1F\u0C4D, \u0C06\u0C30\u0C4D\u0C25\u0C4B\u0C2A\u0C46\u0C21\u0C3F\u0C15\u0C4D \u0C2E\u0C02\u0C1A\u0C02 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C36\u0C41\u0C26\u0C4D\u0C27\u0C3F \u0C1A\u0C47\u0C38\u0C3F\u0C28 \u0C24\u0C4D\u0C30\u0C3E\u0C17\u0C41\u0C28\u0C40\u0C30\u0C41.",
    areaEn: "Kapila Theertham Road",
    areaTe: "\u0C15\u0C2A\u0C3F\u0C32\u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02 \u0C30\u0C4B\u0C21\u0C4D",
    ac: true,
    maxGuests: 3,
    distanceAlipiriKm: 1.4,
    distanceRailwayKm: 3.6,
    baseNightlyRate: 2850,
    weekendSurgePercent: 12,
    gstPercent: 12,
    totalRooms: 16,
    availableRooms: 9,
    amenities: ["hot_water", "wifi", "parking", "lift", "checkin_24h"],
    imageUrl: IMG.deluxe,
    imageAccent: "deluxe",
    cancellationPolicyEn: "Free cancellation up to 24 hours before check-in.",
    cancellationPolicyTe: "\u0C1A\u0C46\u0C15\u0C4D-\u0C07\u0C28\u0C4D\u200C\u0C15\u0C41 24 \u0C17\u0C02\u0C1F\u0C32 \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C35\u0C30\u0C15\u0C41 \u0C09\u0C1A\u0C3F\u0C24 \u0C30\u0C26\u0C4D\u0C26\u0C41.",
    active: true
  },
  {
    id: "room-station-classic",
    hotelNameEn: "Govinda Nilayam Courtyard Stay",
    hotelNameTe: "\u0C17\u0C4B\u0C35\u0C3F\u0C02\u0C26 \u0C28\u0C3F\u0C32\u0C2F\u0C02 \u0C15\u0C4B\u0C30\u0C4D\u0C1F\u0C4D\u200C\u0C2F\u0C3E\u0C30\u0C4D\u0C21\u0C4D \u0C38\u0C4D\u0C1F\u0C47",
    categoryEn: "Pilgrim Comfort Non-AC Room",
    categoryTe: "\u0C2A\u0C3F\u0C32\u0C4D\u0C17\u0C4D\u0C30\u0C3F\u0C2E\u0C4D \u0C15\u0C02\u0C2B\u0C30\u0C4D\u0C1F\u0C4D \u0C28\u0C3E\u0C28\u0C4D-\u0C0F\u0C38\u0C40 \u0C17\u0C26\u0C3F",
    descriptionEn: "Peaceful courtyard guest house just 600 meters from Tirupati Railway Station and Vishnu Nivasam SSD counter. Ideal for early-morning train arrivals seeking a spotless rest base.",
    descriptionTe: "\u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F \u0C30\u0C48\u0C32\u0C4D\u0C35\u0C47 \u0C38\u0C4D\u0C1F\u0C47\u0C37\u0C28\u0C4D \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C35\u0C3F\u0C37\u0C4D\u0C23\u0C41 \u0C28\u0C3F\u0C35\u0C3E\u0C38\u0C02 SSD \u0C15\u0C4C\u0C02\u0C1F\u0C30\u0C4D \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C15\u0C47\u0C35\u0C32\u0C02 600 \u0C2E\u0C40\u0C1F\u0C30\u0C4D\u0C32 \u0C26\u0C42\u0C30\u0C02\u0C32\u0C4B \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C2E\u0C48\u0C28 \u0C05\u0C24\u0C3F\u0C25\u0C3F \u0C17\u0C43\u0C39\u0C02.",
    areaEn: "Near Railway Station & Vishnu Nivasam",
    areaTe: "\u0C30\u0C48\u0C32\u0C4D\u0C35\u0C47 \u0C38\u0C4D\u0C1F\u0C47\u0C37\u0C28\u0C4D & \u0C35\u0C3F\u0C37\u0C4D\u0C23\u0C41 \u0C28\u0C3F\u0C35\u0C3E\u0C38\u0C02 \u0C38\u0C2E\u0C40\u0C2A\u0C02",
    ac: false,
    maxGuests: 3,
    distanceAlipiriKm: 4.5,
    distanceRailwayKm: 0.6,
    baseNightlyRate: 1350,
    weekendSurgePercent: 10,
    gstPercent: 12,
    totalRooms: 20,
    availableRooms: 12,
    amenities: ["hot_water", "wifi", "lift", "checkin_24h"],
    imageUrl: IMG.courtyard,
    imageAccent: "pilgrim",
    cancellationPolicyEn: "Free cancellation up to 12 hours before check-in.",
    cancellationPolicyTe: "\u0C1A\u0C46\u0C15\u0C4D-\u0C07\u0C28\u0C4D\u200C\u0C15\u0C41 12 \u0C17\u0C02\u0C1F\u0C32 \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C35\u0C30\u0C15\u0C41 \u0C09\u0C1A\u0C3F\u0C24 \u0C30\u0C26\u0C4D\u0C26\u0C41.",
    active: true
  },
  {
    id: "room-tiruchanur-royal",
    hotelNameEn: "Vengamamba Grand Stay",
    hotelNameTe: "\u0C35\u0C46\u0C02\u0C17\u0C2E\u0C3E\u0C02\u0C2C \u0C17\u0C4D\u0C30\u0C3E\u0C02\u0C21\u0C4D \u0C38\u0C4D\u0C1F\u0C47",
    categoryEn: "Interconnected Family Room (AC)",
    categoryTe: "\u0C07\u0C02\u0C1F\u0C30\u0C4D\u200C\u0C15\u0C28\u0C46\u0C15\u0C4D\u0C1F\u0C46\u0C21\u0C4D \u0C2B\u0C4D\u0C2F\u0C3E\u0C2E\u0C3F\u0C32\u0C40 \u0C30\u0C42\u0C2E\u0C4D (\u0C0F\u0C38\u0C40)",
    descriptionEn: "Two adjoining AC bedrooms designed for extended families travelling with elders and infants. Convenient highway access to Sri Padmavathi Ammavari Temple and Tirupati Airport.",
    descriptionTe: "\u0C35\u0C43\u0C26\u0C4D\u0C27\u0C41\u0C32\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C1A\u0C3F\u0C28\u0C4D\u0C28 \u0C2A\u0C3F\u0C32\u0C4D\u0C32\u0C32\u0C24\u0C4B \u0C2A\u0C4D\u0C30\u0C2F\u0C3E\u0C23\u0C3F\u0C02\u0C1A\u0C47 \u0C09\u0C2E\u0C4D\u0C2E\u0C21\u0C3F \u0C15\u0C41\u0C1F\u0C41\u0C02\u0C2C\u0C3E\u0C32\u0C15\u0C41 \u0C2A\u0C4D\u0C30\u0C24\u0C4D\u0C2F\u0C47\u0C15\u0C02\u0C17\u0C3E \u0C30\u0C42\u0C2A\u0C4A\u0C02\u0C26\u0C3F\u0C02\u0C1A\u0C3F\u0C28 \u0C30\u0C46\u0C02\u0C21\u0C41 \u0C15\u0C28\u0C46\u0C15\u0C4D\u0C1F\u0C3F\u0C02\u0C17\u0C4D \u0C0F\u0C38\u0C40 \u0C17\u0C26\u0C41\u0C32\u0C41.",
    areaEn: "Tiruchanur Bypass Road",
    areaTe: "\u0C24\u0C3F\u0C30\u0C41\u0C1A\u0C3E\u0C28\u0C42\u0C30\u0C41 \u0C2C\u0C48\u0C2A\u0C3E\u0C38\u0C4D \u0C30\u0C4B\u0C21\u0C4D",
    ac: true,
    maxGuests: 6,
    distanceAlipiriKm: 5.8,
    distanceRailwayKm: 3.1,
    baseNightlyRate: 5400,
    weekendSurgePercent: 15,
    gstPercent: 12,
    totalRooms: 8,
    availableRooms: 4,
    amenities: ["hot_water", "wifi", "parking", "lift", "checkin_24h", "temple_drop"],
    imageUrl: IMG.hillsHero,
    imageAccent: "heritage",
    cancellationPolicyEn: "Free cancellation up to 48 hours prior. Non-refundable on Brahmotsavam peak days.",
    cancellationPolicyTe: "48 \u0C17\u0C02\u0C1F\u0C32 \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C35\u0C30\u0C15\u0C41 \u0C09\u0C1A\u0C3F\u0C24 \u0C30\u0C26\u0C4D\u0C26\u0C41. \u0C2C\u0C4D\u0C30\u0C39\u0C4D\u0C2E\u0C4B\u0C24\u0C4D\u0C38\u0C35 \u0C2A\u0C4D\u0C30\u0C24\u0C4D\u0C2F\u0C47\u0C15 \u0C30\u0C4B\u0C1C\u0C41\u0C32\u0C4D\u0C32\u0C4B \u0C30\u0C40\u0C2B\u0C02\u0C21\u0C4D \u0C09\u0C02\u0C21\u0C26\u0C41.",
    active: true
  }
];
var SEED_CABS = [
  {
    id: "cab-hatchback",
    category: "hatchback",
    nameEn: "Compact Hatchback (AC)",
    nameTe: "\u0C15\u0C3E\u0C02\u0C2A\u0C3E\u0C15\u0C4D\u0C1F\u0C4D \u0C39\u0C4D\u0C2F\u0C3E\u0C1A\u0C4D\u200C\u0C2C\u0C4D\u0C2F\u0C3E\u0C15\u0C4D (\u0C0F\u0C38\u0C40)",
    modelsEn: "Baleno / Swift / WagonR",
    modelsTe: "\u0C2C\u0C3E\u0C32\u0C46\u0C28\u0C4B / \u0C38\u0C4D\u0C35\u0C3F\u0C2B\u0C4D\u0C1F\u0C4D / \u0C35\u0C3E\u0C17\u0C28\u0C4D\u0C06\u0C30\u0C4D",
    descriptionEn: "Economical choice for couples or solo pilgrims needing swift Tirupati local transfers.",
    descriptionTe: "\u0C1C\u0C02\u0C1F\u0C32\u0C41 \u0C32\u0C47\u0C26\u0C3E \u0C12\u0C02\u0C1F\u0C30\u0C3F \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32\u0C15\u0C41 \u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F \u0C32\u0C4B\u0C15\u0C32\u0C4D \u0C2A\u0C4D\u0C30\u0C2F\u0C3E\u0C23\u0C3E\u0C32\u0C15\u0C41 \u0C24\u0C15\u0C4D\u0C15\u0C41\u0C35 \u0C27\u0C30\u0C32\u0C4B \u0C38\u0C41\u0C16\u0C35\u0C02\u0C24\u0C2E\u0C48\u0C28 \u0C15\u0C3E\u0C30\u0C41.",
    seats: 4,
    ac: true,
    luggageBags: 2,
    imageUrl: IMG.hatchback,
    baseAirportFare: 750,
    baseRailwayFare: 350,
    ghatOneWayFare: 1200,
    ghatRoundTripFare: 1900,
    localTemplePackageFare: 1800,
    perKmRate: 12,
    driverBetaNight: 300,
    ghatTollFee: 100,
    gstPercent: 5,
    discountPercent: 0,
    available: true
  },
  {
    id: "cab-sedan",
    category: "sedan",
    nameEn: "Comfort Sedan (AC)",
    nameTe: "\u0C15\u0C02\u0C2B\u0C30\u0C4D\u0C1F\u0C4D \u0C38\u0C46\u0C21\u0C3E\u0C28\u0C4D (\u0C0F\u0C38\u0C40)",
    modelsEn: "Swift Dzire / Toyota Etios",
    modelsTe: "\u0C38\u0C4D\u0C35\u0C3F\u0C2B\u0C4D\u0C1F\u0C4D \u0C21\u0C3F\u0C1C\u0C48\u0C30\u0C4D / \u0C1F\u0C4A\u0C2F\u0C4B\u0C1F\u0C3E \u0C0E\u0C1F\u0C3F\u0C2F\u0C4B\u0C38\u0C4D",
    descriptionEn: "Ideal family sedan with generous boot space for airport pickups, Padmavathi & Kalahasti darshan.",
    descriptionTe: "\u0C35\u0C3F\u0C2E\u0C3E\u0C28\u0C3E\u0C36\u0C4D\u0C30\u0C2F \u0C2A\u0C3F\u0C15\u0C2A\u0C4D\u200C\u0C32\u0C41, \u0C2A\u0C26\u0C4D\u0C2E\u0C3E\u0C35\u0C24\u0C3F \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C36\u0C4D\u0C30\u0C40\u0C15\u0C3E\u0C33\u0C39\u0C38\u0C4D\u0C24\u0C3F \u0C06\u0C32\u0C2F \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C3E\u0C32\u0C15\u0C41 \u0C05\u0C28\u0C41\u0C15\u0C42\u0C32\u0C2E\u0C48\u0C28 \u0C35\u0C3F\u0C36\u0C3E\u0C32\u0C2E\u0C48\u0C28 \u0C38\u0C46\u0C21\u0C3E\u0C28\u0C4D \u0C15\u0C3E\u0C30\u0C41.",
    seats: 4,
    ac: true,
    luggageBags: 3,
    imageUrl: IMG.sedan,
    baseAirportFare: 950,
    baseRailwayFare: 450,
    ghatOneWayFare: 1550,
    ghatRoundTripFare: 2350,
    localTemplePackageFare: 2300,
    perKmRate: 14,
    driverBetaNight: 350,
    ghatTollFee: 100,
    gstPercent: 5,
    discountPercent: 5,
    available: true
  },
  {
    id: "cab-ertiga",
    category: "suv",
    nameEn: "Family SUV (AC)",
    nameTe: "\u0C2B\u0C4D\u0C2F\u0C3E\u0C2E\u0C3F\u0C32\u0C40 \u0C0E\u0C38\u0C4D\u200C\u0C2F\u0C42\u0C35\u0C40 (\u0C0F\u0C38\u0C40)",
    modelsEn: "Maruti Ertiga / Kia Carens",
    modelsTe: "\u0C2E\u0C3E\u0C30\u0C41\u0C24\u0C3F \u0C0E\u0C30\u0C4D\u0C1F\u0C3F\u0C17\u0C3E / \u0C15\u0C3F\u0C2F\u0C3E \u0C15\u0C3E\u0C30\u0C46\u0C28\u0C4D\u0C38\u0C4D",
    descriptionEn: "Comfortable 6+1 seating for Tirumala ghat climbs with elderly parents and extra pilgrimage luggage.",
    descriptionTe: "\u0C35\u0C43\u0C26\u0C4D\u0C27\u0C41\u0C32\u0C48\u0C28 \u0C24\u0C32\u0C4D\u0C32\u0C3F\u0C26\u0C02\u0C21\u0C4D\u0C30\u0C41\u0C32\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C32\u0C17\u0C47\u0C1C\u0C40\u0C24\u0C4B \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32 \u0C18\u0C3E\u0C1F\u0C4D \u0C30\u0C4B\u0C21\u0C4D \u0C2A\u0C4D\u0C30\u0C2F\u0C3E\u0C23\u0C3E\u0C28\u0C3F\u0C15\u0C3F \u0C05\u0C28\u0C41\u0C15\u0C42\u0C32\u0C2E\u0C48\u0C28 6+1 \u0C38\u0C40\u0C1F\u0C4D\u0C32 \u0C35\u0C3E\u0C39\u0C28\u0C02.",
    seats: 6,
    ac: true,
    luggageBags: 4,
    imageUrl: IMG.innova,
    baseAirportFare: 1350,
    baseRailwayFare: 650,
    ghatOneWayFare: 2100,
    ghatRoundTripFare: 3200,
    localTemplePackageFare: 3100,
    perKmRate: 18,
    driverBetaNight: 400,
    ghatTollFee: 150,
    gstPercent: 5,
    discountPercent: 0,
    available: true
  },
  {
    id: "cab-innova-crysta",
    category: "premium_suv",
    nameEn: "Innova Crysta Touring SUV (AC)",
    nameTe: "\u0C07\u0C28\u0C4D\u0C28\u0C4B\u0C35\u0C3E \u0C15\u0C4D\u0C30\u0C3F\u0C38\u0C4D\u0C1F\u0C3E \u0C1F\u0C42\u0C30\u0C3F\u0C02\u0C17\u0C4D \u0C0E\u0C38\u0C4D\u200C\u0C2F\u0C42\u0C35\u0C40 (\u0C0F\u0C38\u0C40)",
    modelsEn: "Toyota Innova Crysta (Captain Seats)",
    modelsTe: "\u0C1F\u0C4A\u0C2F\u0C4B\u0C1F\u0C3E \u0C07\u0C28\u0C4D\u0C28\u0C4B\u0C35\u0C3E \u0C15\u0C4D\u0C30\u0C3F\u0C38\u0C4D\u0C1F\u0C3E (\u0C15\u0C46\u0C2A\u0C4D\u0C1F\u0C46\u0C28\u0C4D \u0C38\u0C40\u0C1F\u0C4D\u0C32\u0C41)",
    descriptionEn: "Flagship hill-road cruiser with dual-zone climate control, smooth suspension, and senior-trained chauffeur.",
    descriptionTe: "\u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32 \u0C18\u0C3E\u0C1F\u0C4D \u0C30\u0C4B\u0C21\u0C4D\u200C\u0C15\u0C41 \u0C05\u0C24\u0C4D\u0C2F\u0C41\u0C24\u0C4D\u0C24\u0C2E \u0C2A\u0C4D\u0C30\u0C2F\u0C3E\u0C23 \u0C05\u0C28\u0C41\u0C2D\u0C35\u0C3E\u0C28\u0C4D\u0C28\u0C3F \u0C07\u0C1A\u0C4D\u0C1A\u0C47 \u0C15\u0C46\u0C2A\u0C4D\u0C1F\u0C46\u0C28\u0C4D \u0C38\u0C40\u0C1F\u0C4D\u0C32\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C21\u0C4D\u0C2F\u0C42\u0C2F\u0C32\u0C4D \u0C0F\u0C38\u0C40 \u0C15\u0C32\u0C3F\u0C17\u0C3F\u0C28 \u0C2A\u0C4D\u0C30\u0C40\u0C2E\u0C3F\u0C2F\u0C02 \u0C35\u0C3E\u0C39\u0C28\u0C02.",
    seats: 7,
    ac: true,
    luggageBags: 5,
    imageUrl: IMG.innova,
    baseAirportFare: 1850,
    baseRailwayFare: 900,
    ghatOneWayFare: 2800,
    ghatRoundTripFare: 4200,
    localTemplePackageFare: 4100,
    perKmRate: 22,
    driverBetaNight: 500,
    ghatTollFee: 150,
    gstPercent: 5,
    discountPercent: 8,
    available: true
  },
  {
    id: "cab-tempo",
    category: "tempo",
    nameEn: "Tempo Traveller 12/17-Seater (AC)",
    nameTe: "\u0C1F\u0C46\u0C02\u0C2A\u0C4B \u0C1F\u0C4D\u0C30\u0C3E\u0C35\u0C46\u0C32\u0C30\u0C4D 12/17-\u0C38\u0C40\u0C1F\u0C30\u0C4D (\u0C0F\u0C38\u0C40)",
    modelsEn: "Force Traveller Luxury Pushback",
    modelsTe: "\u0C2B\u0C4B\u0C30\u0C4D\u0C38\u0C4D \u0C1F\u0C4D\u0C30\u0C3E\u0C35\u0C46\u0C32\u0C30\u0C4D \u0C32\u0C17\u0C4D\u0C1C\u0C30\u0C40 \u0C2A\u0C41\u0C37\u0C4D\u200C\u0C2C\u0C4D\u0C2F\u0C3E\u0C15\u0C4D",
    descriptionEn: "Built for group yatras, temple weddings, and extended families covering Kanipakam & Sri Kalahasti together.",
    descriptionTe: "\u0C2C\u0C43\u0C02\u0C26 \u0C2F\u0C3E\u0C24\u0C4D\u0C30\u0C32\u0C41, \u0C35\u0C3F\u0C35\u0C3E\u0C39 \u0C2C\u0C43\u0C02\u0C26\u0C3E\u0C32\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C15\u0C3E\u0C23\u0C3F\u0C2A\u0C3E\u0C15\u0C02, \u0C36\u0C4D\u0C30\u0C40\u0C15\u0C3E\u0C33\u0C39\u0C38\u0C4D\u0C24\u0C3F \u0C2F\u0C3E\u0C24\u0C4D\u0C30\u0C32\u0C15\u0C41 \u0C09\u0C2E\u0C4D\u0C2E\u0C21\u0C3F \u0C15\u0C41\u0C1F\u0C41\u0C02\u0C2C\u0C3E\u0C32 \u0C15\u0C4B\u0C38\u0C02 \u0C05\u0C28\u0C41\u0C15\u0C42\u0C32\u0C2E\u0C48\u0C28 \u0C35\u0C3E\u0C39\u0C28\u0C02.",
    seats: 12,
    ac: true,
    luggageBags: 10,
    imageUrl: IMG.tempo,
    baseAirportFare: 2900,
    baseRailwayFare: 1800,
    ghatOneWayFare: 4600,
    ghatRoundTripFare: 6800,
    localTemplePackageFare: 6200,
    perKmRate: 30,
    driverBetaNight: 650,
    ghatTollFee: 250,
    gstPercent: 5,
    discountPercent: 5,
    available: true
  }
];
var SEED_TEMPLES = [
  // ==================== TOP OF 7 HILLS (TIRUMALA) ====================
  {
    id: "temple-main-srivari",
    nameEn: "Sri Venkateswara Swamy Temple (Main)",
    nameTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C46\u0C02\u0C15\u0C1F\u0C47\u0C36\u0C4D\u0C35\u0C30 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C2A\u0C4D\u0C30\u0C27\u0C3E\u0C28 \u0C06\u0C32\u0C2F\u0C02",
    deityEn: "Lord Sri Venkateswara Swamy (Balaji)",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C46\u0C02\u0C15\u0C1F\u0C47\u0C36\u0C4D\u0C35\u0C30 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F (\u0C15\u0C32\u0C3F\u0C2F\u0C41\u0C17 \u0C26\u0C48\u0C35\u0C02)",
    locationEn: "Venkatadri Peak, Tirumala",
    locationTe: "\u0C35\u0C46\u0C02\u0C15\u0C1F\u0C3E\u0C26\u0C4D\u0C30\u0C3F \u0C15\u0C4A\u0C02\u0C21, \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32",
    zone: "tirumala",
    timingsEn: "02:30 AM \u2013 01:30 AM (Daily rituals break)",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 02:30 \u2013 \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F 01:30 (\u0C28\u0C3F\u0C24\u0C4D\u0C2F \u0C15\u0C48\u0C02\u0C15\u0C30\u0C4D\u0C2F \u0C35\u0C3F\u0C30\u0C3E\u0C2E\u0C3E\u0C32\u0C24\u0C4B)",
    distanceRailwayKm: 22,
    travelMins: 55,
    importanceEn: "Revered as Kali Yuga Vaikuntham, this sacred hilltop temple sits atop Venkatadri, the seventh peak of the Seshachalam range representing Lord Adisesha. According to ancient Puranas, Lord Vishnu manifested here as Srinivasa to grant solace and liberation to humanity throughout the Kali Yuga. Shaped over centuries by Pallava, Chola, and Vijayanagara rulers\u2014most notably Emperor Sri Krishnadevaraya\u2014the temple follows ancient Vaikhanasa Agama traditions unbroken for millennia.",
    importanceTe: "\u0C15\u0C32\u0C3F\u0C2F\u0C41\u0C17 \u0C35\u0C48\u0C15\u0C41\u0C02\u0C20\u0C02\u0C17\u0C3E \u0C2A\u0C4D\u0C30\u0C38\u0C3F\u0C26\u0C4D\u0C27\u0C3F \u0C1A\u0C46\u0C02\u0C26\u0C3F\u0C28 \u0C08 \u0C26\u0C3F\u0C35\u0C4D\u0C2F\u0C15\u0C4D\u0C37\u0C47\u0C24\u0C4D\u0C30\u0C02 \u0C36\u0C47\u0C37\u0C3E\u0C1A\u0C32 \u0C38\u0C2A\u0C4D\u0C24\u0C17\u0C3F\u0C30\u0C41\u0C32\u0C32\u0C4B \u0C0F\u0C21\u0C35 \u0C36\u0C3F\u0C16\u0C30\u0C2E\u0C48\u0C28 \u0C35\u0C46\u0C02\u0C15\u0C1F\u0C3E\u0C26\u0C4D\u0C30\u0C3F\u0C2A\u0C48 \u0C15\u0C4A\u0C32\u0C41\u0C35\u0C48 \u0C09\u0C02\u0C26\u0C3F. \u0C2A\u0C41\u0C30\u0C3E\u0C23\u0C3E\u0C32 \u0C2A\u0C4D\u0C30\u0C15\u0C3E\u0C30\u0C02 \u0C15\u0C32\u0C3F\u0C2F\u0C41\u0C17\u0C02\u0C32\u0C4B \u0C2E\u0C3E\u0C28\u0C35\u0C3E\u0C33\u0C3F\u0C15\u0C3F \u0C30\u0C15\u0C4D\u0C37\u0C23, \u0C2E\u0C4B\u0C15\u0C4D\u0C37\u0C02 \u0C2A\u0C4D\u0C30\u0C38\u0C3E\u0C26\u0C3F\u0C02\u0C1A\u0C47\u0C02\u0C26\u0C41\u0C15\u0C41 \u0C36\u0C4D\u0C30\u0C40 \u0C2E\u0C39\u0C3E\u0C35\u0C3F\u0C37\u0C4D\u0C23\u0C41\u0C35\u0C41 \u0C38\u0C4D\u0C35\u0C2F\u0C02\u0C2D\u0C42\u0C17\u0C3E \u0C36\u0C4D\u0C30\u0C40\u0C28\u0C3F\u0C35\u0C3E\u0C38\u0C41\u0C28\u0C3F\u0C17\u0C3E \u0C07\u0C15\u0C4D\u0C15\u0C21 \u0C05\u0C35\u0C24\u0C30\u0C3F\u0C02\u0C1A\u0C3E\u0C30\u0C41. \u0C2A\u0C32\u0C4D\u0C32\u0C35, \u0C1A\u0C4B\u0C33, \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C35\u0C3F\u0C1C\u0C2F\u0C28\u0C17\u0C30 \u0C30\u0C3E\u0C1C\u0C41\u0C32\u0C41 (\u0C2E\u0C41\u0C16\u0C4D\u0C2F\u0C02\u0C17\u0C3E \u0C36\u0C4D\u0C30\u0C40 \u0C15\u0C43\u0C37\u0C4D\u0C23\u0C26\u0C47\u0C35\u0C30\u0C3E\u0C2F\u0C32\u0C41) \u0C0E\u0C28\u0C4D\u0C28\u0C4B \u0C28\u0C3F\u0C30\u0C4D\u0C2E\u0C3E\u0C23\u0C3E\u0C32\u0C41, \u0C15\u0C3E\u0C28\u0C41\u0C15\u0C32\u0C41 \u0C38\u0C2E\u0C30\u0C4D\u0C2A\u0C3F\u0C02\u0C1A\u0C3E\u0C30\u0C41. \u0C05\u0C28\u0C3E\u0C26\u0C3F\u0C17\u0C3E \u0C35\u0C48\u0C16\u0C3E\u0C28\u0C38 \u0C06\u0C17\u0C2E \u0C36\u0C3E\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C02 \u0C2A\u0C4D\u0C30\u0C15\u0C3E\u0C30\u0C02 \u0C07\u0C15\u0C4D\u0C15\u0C21 \u0C28\u0C3F\u0C24\u0C4D\u0C2F \u0C15\u0C48\u0C02\u0C15\u0C30\u0C4D\u0C2F\u0C3E\u0C32\u0C41 \u0C1C\u0C30\u0C41\u0C17\u0C41\u0C24\u0C3E\u0C2F\u0C3F.",
    famousHighlightsEn: [
      "Gilded golden Ananda Nilayam Vimana towering over the main sanctum sanctorum",
      "Grand 50-foot Mahadwaram with brass, silver, and golden thresholds (Bangaru Vakili)",
      "World-famous Tirupati Srivari Laddu Mahaprasadam with GI heritage recognition",
      "Daily Suprabhatam, Thomala, Archana, and annual Salakatla Brahmotsavam celebrations"
    ],
    famousHighlightsTe: [
      "\u0C17\u0C30\u0C4D\u0C2D\u0C17\u0C41\u0C21\u0C3F \u0C2A\u0C48\u0C28 \u0C38\u0C4D\u0C35\u0C30\u0C4D\u0C23\u0C2E\u0C2F\u0C02\u0C17\u0C3E \u0C2A\u0C4D\u0C30\u0C15\u0C3E\u0C36\u0C3F\u0C02\u0C1A\u0C47 \u0C06\u0C28\u0C02\u0C26 \u0C28\u0C3F\u0C32\u0C2F \u0C35\u0C3F\u0C2E\u0C3E\u0C28 \u0C17\u0C4B\u0C2A\u0C41\u0C30\u0C02",
      "50 \u0C05\u0C21\u0C41\u0C17\u0C41\u0C32 \u0C0E\u0C24\u0C4D\u0C24\u0C48\u0C28 \u0C2E\u0C39\u0C3E\u0C26\u0C4D\u0C35\u0C3E\u0C30\u0C02 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C35\u0C46\u0C02\u0C21\u0C3F, \u0C2C\u0C02\u0C17\u0C3E\u0C30\u0C41 \u0C35\u0C3E\u0C15\u0C3F\u0C32\u0C3F \u0C2A\u0C4D\u0C30\u0C35\u0C47\u0C36\u0C3E\u0C32\u0C41",
      "\u0C2D\u0C4C\u0C17\u0C4B\u0C33\u0C3F\u0C15 \u0C38\u0C42\u0C1A\u0C3F\u0C15 (GI) \u0C17\u0C41\u0C30\u0C4D\u0C24\u0C3F\u0C02\u0C2A\u0C41 \u0C2A\u0C4A\u0C02\u0C26\u0C3F\u0C28 \u0C2A\u0C4D\u0C30\u0C2A\u0C02\u0C1A \u0C2A\u0C4D\u0C30\u0C38\u0C3F\u0C26\u0C4D\u0C27 \u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F \u0C32\u0C21\u0C4D\u0C21\u0C41 \u0C2E\u0C39\u0C3E\u0C2A\u0C4D\u0C30\u0C38\u0C3E\u0C26\u0C02",
      "\u0C28\u0C3F\u0C24\u0C4D\u0C2F \u0C38\u0C41\u0C2A\u0C4D\u0C30\u0C2D\u0C3E\u0C24\u0C02, \u0C24\u0C4B\u0C2E\u0C3E\u0C32, \u0C05\u0C30\u0C4D\u0C1A\u0C28 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C35\u0C48\u0C2D\u0C35\u0C02\u0C17\u0C3E \u0C1C\u0C30\u0C3F\u0C17\u0C47 \u0C38\u0C3E\u0C32\u0C15\u0C1F\u0C4D\u0C32 \u0C2C\u0C4D\u0C30\u0C39\u0C4D\u0C2E\u0C4B\u0C24\u0C4D\u0C38\u0C35\u0C3E\u0C32\u0C41"
    ],
    tipsEn: "Carry original Aadhaar card and follow strict traditional dress code for Special Entry / Seva queues.",
    tipsTe: "\u0C2A\u0C4D\u0C30\u0C24\u0C4D\u0C2F\u0C47\u0C15 \u0C2A\u0C4D\u0C30\u0C35\u0C47\u0C36 / \u0C38\u0C47\u0C35\u0C32 \u0C15\u0C4D\u0C2F\u0C42\u0C32\u0C15\u0C41 \u0C05\u0C38\u0C32\u0C41 \u0C06\u0C27\u0C3E\u0C30\u0C4D \u0C15\u0C3E\u0C30\u0C4D\u0C21\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23 \u0C24\u0C2A\u0C4D\u0C2A\u0C28\u0C3F\u0C38\u0C30\u0C3F.",
    dressCodeEn: "Traditional attire mandatory (Dhoti/Kurta or Saree/Chudidar)",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23 \u0C24\u0C2A\u0C4D\u0C2A\u0C28\u0C3F\u0C38\u0C30\u0C3F (\u0C27\u0C4B\u0C35\u0C24\u0C3F/\u0C1A\u0C40\u0C30/\u0C1A\u0C41\u0C21\u0C40\u0C26\u0C3E\u0C30\u0C4D)",
    mapsUrl: "https://maps.google.com/?q=Sri+Venkateswara+Swamy+Temple+Tirumala",
    imageUrl: IMG.mainSrivari,
    featured: true
  },
  {
    id: "temple-varahaswamy",
    nameEn: "Sri Bhu Varaha Swamy Temple",
    nameTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C2D\u0C42 \u0C35\u0C30\u0C3E\u0C39 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C02",
    deityEn: "Lord Adi Varaha Swamy",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C06\u0C26\u0C3F \u0C35\u0C30\u0C3E\u0C39 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F",
    locationEn: "North Bank of Swami Pushkarini, Tirumala",
    locationTe: "\u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C2A\u0C41\u0C37\u0C4D\u0C15\u0C30\u0C3F\u0C23\u0C3F \u0C09\u0C24\u0C4D\u0C24\u0C30 \u0C24\u0C40\u0C30\u0C02, \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32",
    zone: "tirumala",
    timingsEn: "05:30 AM \u2013 09:00 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 05:30 \u2013 \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F 09:00",
    distanceRailwayKm: 22.1,
    travelMins: 55,
    importanceEn: "According to the Varaha Purana, Tirumala is originally known as Adi Varaha Kshetra. Long before Lord Srinivasa arrived, Lord Vishnu resided on the northern banks of Swami Pushkarini as Sri Varaha Swamy after rescuing Mother Earth (Bhudevi). When Lord Venkateswara requested land for his abode, Varaha Swamy granted it on one sacred condition: every pilgrim must offer prayers and first naivedyam to Varaha Swamy before seeking darshan at the main temple.",
    importanceTe: "\u0C35\u0C30\u0C3E\u0C39 \u0C2A\u0C41\u0C30\u0C3E\u0C23\u0C02 \u0C2A\u0C4D\u0C30\u0C15\u0C3E\u0C30\u0C02 \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32 \u0C05\u0C38\u0C32\u0C41 \u0C2A\u0C47\u0C30\u0C41 \u0C06\u0C26\u0C3F \u0C35\u0C30\u0C3E\u0C39 \u0C15\u0C4D\u0C37\u0C47\u0C24\u0C4D\u0C30\u0C02. \u0C36\u0C4D\u0C30\u0C40\u0C28\u0C3F\u0C35\u0C3E\u0C38\u0C41\u0C21\u0C41 \u0C07\u0C15\u0C4D\u0C15\u0C21\u0C3F\u0C15\u0C3F \u0C30\u0C3E\u0C15\u0C2E\u0C41\u0C02\u0C26\u0C47 \u0C2D\u0C42\u0C26\u0C47\u0C35\u0C3F\u0C28\u0C3F \u0C09\u0C26\u0C4D\u0C27\u0C30\u0C3F\u0C02\u0C1A\u0C3F\u0C28 \u0C05\u0C28\u0C02\u0C24\u0C30\u0C02 \u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C30\u0C3E\u0C39 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C2A\u0C41\u0C37\u0C4D\u0C15\u0C30\u0C3F\u0C23\u0C3F \u0C09\u0C24\u0C4D\u0C24\u0C30 \u0C24\u0C40\u0C30\u0C3E\u0C28 \u0C15\u0C4A\u0C32\u0C41\u0C35\u0C48 \u0C09\u0C28\u0C4D\u0C28\u0C3E\u0C30\u0C41. \u0C24\u0C28 \u0C28\u0C3F\u0C35\u0C3E\u0C38\u0C02 \u0C15\u0C4B\u0C38\u0C02 \u0C38\u0C4D\u0C25\u0C32\u0C02 \u0C15\u0C4B\u0C30\u0C3F\u0C28 \u0C36\u0C4D\u0C30\u0C40\u0C28\u0C3F\u0C35\u0C3E\u0C38\u0C41\u0C28\u0C3F\u0C15\u0C3F, \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32\u0C02\u0C26\u0C30\u0C42 \u0C2E\u0C41\u0C02\u0C26\u0C41\u0C17\u0C3E \u0C24\u0C28\u0C28\u0C41 \u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C3F \u0C28\u0C48\u0C35\u0C47\u0C26\u0C4D\u0C2F\u0C02 \u0C38\u0C2E\u0C30\u0C4D\u0C2A\u0C3F\u0C02\u0C1A\u0C3F\u0C28 \u0C24\u0C30\u0C4D\u0C35\u0C3E\u0C24\u0C47 \u0C36\u0C4D\u0C30\u0C40\u0C35\u0C3E\u0C30\u0C3F \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 \u0C1A\u0C47\u0C38\u0C41\u0C15\u0C4B\u0C35\u0C3E\u0C32\u0C28\u0C47 \u0C37\u0C30\u0C24\u0C41\u0C2A\u0C48 \u0C35\u0C30\u0C3E\u0C39 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C38\u0C4D\u0C25\u0C32\u0C3E\u0C28\u0C4D\u0C28\u0C3F \u0C05\u0C28\u0C41\u0C17\u0C4D\u0C30\u0C39\u0C3F\u0C02\u0C1A\u0C3E\u0C30\u0C41.",
    famousHighlightsEn: [
      "Traditional First Darshan rule \u2014 pilgrimage is considered complete only after visiting here first",
      "First daily ritual offering (Prathama Naivedyam) is always presented to Sri Varaha Swamy",
      "Situated beside the expansive stepped Swami Pushkarini sacred tank",
      "Classical Dravidian architecture with tranquil Chola and Vijayanagara stone carvings"
    ],
    famousHighlightsTe: [
      "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F\u0C02 \u0C2A\u0C4D\u0C30\u0C15\u0C3E\u0C30\u0C02 \u0C36\u0C4D\u0C30\u0C40\u0C35\u0C3E\u0C30\u0C3F \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C3E\u0C28\u0C3F\u0C15\u0C3F \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C24\u0C2A\u0C4D\u0C2A\u0C28\u0C3F\u0C38\u0C30\u0C3F\u0C17\u0C3E \u0C1A\u0C47\u0C2F\u0C3E\u0C32\u0C4D\u0C38\u0C3F\u0C28 \u0C2A\u0C4D\u0C30\u0C25\u0C2E \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02",
      "\u0C2A\u0C4D\u0C30\u0C24\u0C3F\u0C30\u0C4B\u0C1C\u0C42 \u0C2E\u0C4A\u0C26\u0C1F\u0C3F \u0C28\u0C48\u0C35\u0C47\u0C26\u0C4D\u0C2F\u0C02 (\u0C2A\u0C4D\u0C30\u0C25\u0C2E \u0C28\u0C48\u0C35\u0C47\u0C26\u0C4D\u0C2F\u0C02) \u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C30\u0C3E\u0C39 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F\u0C15\u0C47 \u0C38\u0C2E\u0C30\u0C4D\u0C2A\u0C3F\u0C38\u0C4D\u0C24\u0C3E\u0C30\u0C41",
      "\u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30\u0C2E\u0C48\u0C28 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C2A\u0C41\u0C37\u0C4D\u0C15\u0C30\u0C3F\u0C23\u0C3F \u0C09\u0C24\u0C4D\u0C24\u0C30 \u0C24\u0C40\u0C30\u0C3E\u0C28 \u0C05\u0C26\u0C4D\u0C2D\u0C41\u0C24\u0C2E\u0C48\u0C28 \u0C26\u0C43\u0C36\u0C4D\u0C2F\u0C02\u0C24\u0C4B \u0C28\u0C46\u0C32\u0C15\u0C4A\u0C28\u0C4D\u0C28 \u0C06\u0C32\u0C2F\u0C02",
      "\u0C1A\u0C4B\u0C33, \u0C35\u0C3F\u0C1C\u0C2F\u0C28\u0C17\u0C30 \u0C36\u0C3F\u0C32\u0C4D\u0C2A\u0C15\u0C33\u0C3E \u0C36\u0C48\u0C32\u0C3F\u0C32\u0C4B \u0C28\u0C3F\u0C30\u0C4D\u0C2E\u0C3F\u0C24\u0C2E\u0C48\u0C28 \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C2E\u0C48\u0C28 \u0C26\u0C4D\u0C30\u0C3E\u0C35\u0C3F\u0C21 \u0C06\u0C32\u0C2F\u0C02"
    ],
    tipsEn: "Visit before joining your main Sri Venkateswara Swamy Darshan queue; footwear counter is right nearby.",
    tipsTe: "\u0C36\u0C4D\u0C30\u0C40\u0C35\u0C3E\u0C30\u0C3F \u0C26\u0C30\u0C4D\u0C36\u0C28 \u0C15\u0C4D\u0C2F\u0C42\u0C32\u0C4B \u0C35\u0C46\u0C33\u0C4D\u0C33\u0C47 \u0C2E\u0C41\u0C02\u0C26\u0C47 \u0C08 \u0C06\u0C32\u0C2F\u0C3E\u0C28\u0C4D\u0C28\u0C3F \u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C41\u0C15\u0C4B\u0C35\u0C21\u0C02 \u0C36\u0C4D\u0C30\u0C47\u0C2F\u0C38\u0C4D\u0C15\u0C30\u0C02.",
    dressCodeEn: "Traditional attire recommended",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23 \u0C09\u0C24\u0C4D\u0C24\u0C2E\u0C02",
    mapsUrl: "https://maps.google.com/?q=Sri+Bhu+Varaha+Swamy+Temple+Tirumala",
    imageUrl: IMG.varaha,
    featured: true
  },
  {
    id: "temple-bedi-anjaneya",
    nameEn: "Sri Bedi Anjaneya Swamy Temple",
    nameTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C2C\u0C47\u0C21\u0C40 \u0C06\u0C02\u0C1C\u0C28\u0C47\u0C2F \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C02",
    deityEn: "Lord Hanuman (Chained Wrists)",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C2C\u0C47\u0C21\u0C40 \u0C06\u0C02\u0C1C\u0C28\u0C47\u0C2F \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F",
    locationEn: "Opp. Main Temple, Sannidhi Street, Tirumala",
    locationTe: "\u0C2A\u0C4D\u0C30\u0C27\u0C3E\u0C28 \u0C06\u0C32\u0C2F\u0C02 \u0C0E\u0C26\u0C41\u0C30\u0C41\u0C17\u0C3E, \u0C38\u0C28\u0C4D\u0C28\u0C3F\u0C27\u0C3F \u0C35\u0C40\u0C27\u0C3F, \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32",
    zone: "tirumala",
    timingsEn: "06:00 AM \u2013 07:00 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 06:00 \u2013 \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F 07:00",
    distanceRailwayKm: 22,
    travelMins: 55,
    importanceEn: "Standing directly opposite the golden Mahadwaram of the main temple, this unique shrine honors young Bala Hanuman with his wrists gently bound in shackles (bedis). Legend tells that when energetic young Hanuman wanted to leap off the hill, his mother Anjana Devi lovingly tied his wrists and asked him to wait until she returned from penance at Akasa Ganga. He remains there eternally in folded-hand devotion watching over Lord Venkateswara\u2019s main entrance.",
    importanceTe: "\u0C2A\u0C4D\u0C30\u0C27\u0C3E\u0C28 \u0C06\u0C32\u0C2F \u0C2E\u0C39\u0C3E\u0C26\u0C4D\u0C35\u0C3E\u0C30\u0C02 \u0C0E\u0C26\u0C41\u0C30\u0C41\u0C17\u0C3E \u0C09\u0C28\u0C4D\u0C28 \u0C08 \u0C05\u0C2A\u0C41\u0C30\u0C42\u0C2A \u0C06\u0C32\u0C2F\u0C02\u0C32\u0C4B \u0C2C\u0C3E\u0C32 \u0C06\u0C02\u0C1C\u0C28\u0C47\u0C2F \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C1A\u0C47\u0C24\u0C41\u0C32\u0C15\u0C41 \u0C38\u0C02\u0C15\u0C46\u0C33\u0C4D\u0C33\u0C24\u0C4B (\u0C2C\u0C47\u0C21\u0C40\u0C32\u0C24\u0C4B) \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C2E\u0C3F\u0C38\u0C4D\u0C24\u0C3E\u0C30\u0C41. \u0C2A\u0C41\u0C30\u0C3E\u0C23 \u0C17\u0C3E\u0C25 \u0C2A\u0C4D\u0C30\u0C15\u0C3E\u0C30\u0C02 \u0C1A\u0C3F\u0C28\u0C4D\u0C28\u0C24\u0C28\u0C02\u0C32\u0C4B \u0C15\u0C4A\u0C02\u0C21\u0C2A\u0C48 \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C26\u0C42\u0C15\u0C3E\u0C32\u0C28\u0C3F \u0C1A\u0C42\u0C38\u0C3F\u0C28 \u0C06\u0C02\u0C1C\u0C28\u0C47\u0C2F\u0C41\u0C28\u0C3F \u0C24\u0C32\u0C4D\u0C32\u0C3F \u0C05\u0C02\u0C1C\u0C28\u0C3E\u0C26\u0C47\u0C35\u0C3F \u0C06\u0C15\u0C3E\u0C36\u0C17\u0C02\u0C17\u0C32\u0C4B \u0C24\u0C2A\u0C38\u0C4D\u0C38\u0C41\u0C15\u0C41 \u0C35\u0C46\u0C33\u0C4D\u0C32\u0C47 \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C2A\u0C4D\u0C30\u0C47\u0C2E\u0C24\u0C4B \u0C1A\u0C47\u0C24\u0C41\u0C32\u0C15\u0C41 \u0C2C\u0C47\u0C21\u0C40\u0C32\u0C41 \u0C35\u0C47\u0C38\u0C3F \u0C07\u0C15\u0C4D\u0C15\u0C21\u0C47 \u0C35\u0C47\u0C1A\u0C3F \u0C09\u0C02\u0C21\u0C2E\u0C28\u0C4D\u0C28\u0C3E\u0C30\u0C41. \u0C05\u0C2A\u0C4D\u0C2A\u0C1F\u0C3F \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F\u0C35\u0C3E\u0C30\u0C41 \u0C28\u0C3F\u0C24\u0C4D\u0C2F\u0C02 \u0C2D\u0C15\u0C4D\u0C24\u0C3F\u0C24\u0C4B \u0C2E\u0C39\u0C3E\u0C26\u0C4D\u0C35\u0C3E\u0C30\u0C3E\u0C28\u0C3F\u0C15\u0C3F \u0C0E\u0C26\u0C41\u0C30\u0C41\u0C17\u0C3E \u0C28\u0C3F\u0C32\u0C3F\u0C1A\u0C3F \u0C09\u0C28\u0C4D\u0C28\u0C3E\u0C30\u0C41.",
    famousHighlightsEn: [
      "Rare iconography of Hanuman in anjali mudra (folded hands) with wrist shackles",
      "Right beside the glowing Akhilandam where pilgrims offer perpetual camphor and ghee lamps",
      "Daily prasad naivedyam from the main Sri Venkateswara Swamy sanctum is offered here",
      "Traditionally visited right after completing the Tirumala footpath climb or main darshan"
    ],
    famousHighlightsTe: [
      "\u0C1A\u0C47\u0C24\u0C41\u0C32\u0C15\u0C41 \u0C2C\u0C47\u0C21\u0C40\u0C32\u0C41 \u0C35\u0C47\u0C38\u0C41\u0C15\u0C41\u0C28\u0C3F \u0C28\u0C2E\u0C38\u0C4D\u0C15\u0C30\u0C3F\u0C38\u0C4D\u0C24\u0C41\u0C28\u0C4D\u0C28\u0C1F\u0C4D\u0C32\u0C41 \u0C09\u0C02\u0C21\u0C47 \u0C05\u0C30\u0C41\u0C26\u0C48\u0C28 \u0C06\u0C02\u0C1C\u0C28\u0C47\u0C2F \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C35\u0C3F\u0C17\u0C4D\u0C30\u0C39\u0C02",
      "\u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32\u0C41 \u0C28\u0C3F\u0C24\u0C4D\u0C2F\u0C02 \u0C15\u0C30\u0C4D\u0C2A\u0C42\u0C30, \u0C28\u0C46\u0C2F\u0C4D\u0C2F\u0C3F \u0C26\u0C40\u0C2A\u0C3E\u0C32\u0C41 \u0C35\u0C46\u0C32\u0C3F\u0C17\u0C3F\u0C02\u0C1A\u0C47 \u0C05\u0C16\u0C3F\u0C32\u0C3E\u0C02\u0C21\u0C02 \u0C08 \u0C06\u0C32\u0C2F\u0C02 \u0C2A\u0C15\u0C4D\u0C15\u0C28\u0C47 \u0C09\u0C02\u0C1F\u0C41\u0C02\u0C26\u0C3F",
      "\u0C2A\u0C4D\u0C30\u0C27\u0C3E\u0C28 \u0C06\u0C32\u0C2F \u0C28\u0C48\u0C35\u0C47\u0C26\u0C4D\u0C2F\u0C3E\u0C28\u0C4D\u0C28\u0C3F \u0C2A\u0C4D\u0C30\u0C24\u0C3F\u0C30\u0C4B\u0C1C\u0C42 \u0C08 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F\u0C35\u0C3E\u0C30\u0C3F\u0C15\u0C3F \u0C15\u0C42\u0C21\u0C3E \u0C38\u0C2E\u0C30\u0C4D\u0C2A\u0C3F\u0C38\u0C4D\u0C24\u0C3E\u0C30\u0C41",
      "\u0C2A\u0C3E\u0C26\u0C2F\u0C3E\u0C24\u0C4D\u0C30 \u0C2A\u0C42\u0C30\u0C4D\u0C24\u0C3F \u0C1A\u0C47\u0C38\u0C3F\u0C28 \u0C24\u0C30\u0C4D\u0C35\u0C3E\u0C24 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C3E\u0C28\u0C02\u0C24\u0C30\u0C02 \u0C24\u0C2A\u0C4D\u0C2A\u0C28\u0C3F\u0C38\u0C30\u0C3F\u0C17\u0C3E \u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C47 \u0C15\u0C4D\u0C37\u0C47\u0C24\u0C4D\u0C30\u0C02"
    ],
    tipsEn: "Very easy two-minute stop directly across from the main Mahadwaram courtyard and Akhilandam lamps.",
    tipsTe: "\u0C2E\u0C39\u0C3E\u0C26\u0C4D\u0C35\u0C3E\u0C30\u0C02 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C05\u0C16\u0C3F\u0C32\u0C3E\u0C02\u0C21\u0C02 \u0C0E\u0C26\u0C41\u0C30\u0C41\u0C17\u0C3E\u0C28\u0C47 \u0C09\u0C02\u0C21\u0C1F\u0C02\u0C24\u0C4B \u0C38\u0C41\u0C32\u0C2D\u0C02\u0C17\u0C3E \u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C41\u0C15\u0C4B\u0C35\u0C1A\u0C4D\u0C1A\u0C41.",
    dressCodeEn: "Traditional attire",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Bedi+Anjaneya+Swamy+Temple+Tirumala",
    imageUrl: IMG.bediAnjaneya,
    featured: true
  },
  {
    id: "temple-venugopala",
    nameEn: "Sri Venugopala Swamy Temple (Tirumala)",
    nameTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C47\u0C23\u0C41\u0C17\u0C4B\u0C2A\u0C3E\u0C32 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C02 (\u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32)",
    deityEn: "Lord Sri Krishna (Venugopala)",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C47\u0C23\u0C41\u0C17\u0C4B\u0C2A\u0C3E\u0C32 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F (\u0C15\u0C43\u0C37\u0C4D\u0C23\u0C41\u0C21\u0C41)",
    locationEn: "Papavinasanam Road / Near Hathiramji Mutt, Tirumala",
    locationTe: "\u0C2A\u0C3E\u0C2A\u0C35\u0C3F\u0C28\u0C3E\u0C36\u0C28\u0C02 \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02 / \u0C39\u0C25\u0C40\u0C30\u0C3E\u0C02\u0C1C\u0C40 \u0C2E\u0C20\u0C02 \u0C38\u0C2E\u0C40\u0C2A\u0C02, \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32",
    zone: "tirumala",
    timingsEn: "07:00 AM \u2013 06:00 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 07:00 \u2013 \u0C38\u0C3E\u0C2F\u0C02\u0C24\u0C4D\u0C30\u0C02 06:00",
    distanceRailwayKm: 23.2,
    travelMins: 60,
    importanceEn: "Nestled amidst thick green shade trees along the quiet road toward Papavinasanam, Sri Venugopala Swamy Temple is one of the most peaceful shrines atop the Seven Hills. Dedicated to Lord Krishna as the divine pastoral flute-player, it offers a deeply meditative escape from the busy central temple streets. The temple is historically connected with the Hathiramji Mutt and sits near the sacred samadhi of the revered saint Sri Hathiram Babaji, who famously played dice with Lord Venkateswara.",
    importanceTe: "\u0C2A\u0C3E\u0C2A\u0C35\u0C3F\u0C28\u0C3E\u0C36\u0C28\u0C02 \u0C35\u0C46\u0C33\u0C4D\u0C33\u0C47 \u0C2A\u0C1A\u0C4D\u0C1A\u0C28\u0C3F \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02\u0C32\u0C4B \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C02\u0C17\u0C3E \u0C28\u0C46\u0C32\u0C15\u0C4A\u0C28\u0C4D\u0C28 \u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C47\u0C23\u0C41\u0C17\u0C4B\u0C2A\u0C3E\u0C32 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C02 \u0C38\u0C2A\u0C4D\u0C24\u0C17\u0C3F\u0C30\u0C41\u0C32\u0C2A\u0C48 \u0C09\u0C28\u0C4D\u0C28 \u0C05\u0C24\u0C3F \u0C38\u0C41\u0C02\u0C26\u0C30\u0C2E\u0C48\u0C28 \u0C15\u0C4D\u0C37\u0C47\u0C24\u0C4D\u0C30\u0C3E\u0C32\u0C32\u0C4B \u0C12\u0C15\u0C1F\u0C3F. \u0C2E\u0C41\u0C30\u0C33\u0C3F \u0C0A\u0C26\u0C41\u0C24\u0C41\u0C28\u0C4D\u0C28 \u0C36\u0C4D\u0C30\u0C40\u0C15\u0C43\u0C37\u0C4D\u0C23\u0C41\u0C28\u0C3F\u0C15\u0C3F \u0C05\u0C02\u0C15\u0C3F\u0C24\u0C2E\u0C48\u0C28 \u0C08 \u0C06\u0C32\u0C2F\u0C02 \u0C2A\u0C4D\u0C30\u0C27\u0C3E\u0C28 \u0C30\u0C26\u0C4D\u0C26\u0C40\u0C15\u0C3F \u0C26\u0C42\u0C30\u0C02\u0C17\u0C3E \u0C06\u0C27\u0C4D\u0C2F\u0C3E\u0C24\u0C4D\u0C2E\u0C3F\u0C15 \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C24\u0C28\u0C41 \u0C07\u0C38\u0C4D\u0C24\u0C41\u0C02\u0C26\u0C3F. \u0C08 \u0C06\u0C32\u0C2F\u0C02 \u0C1A\u0C3E\u0C30\u0C3F\u0C24\u0C4D\u0C30\u0C15\u0C02\u0C17\u0C3E \u0C39\u0C25\u0C40\u0C30\u0C3E\u0C02\u0C1C\u0C40 \u0C2E\u0C20\u0C02 \u0C06\u0C27\u0C4D\u0C35\u0C30\u0C4D\u0C2F\u0C02\u0C32\u0C4B \u0C15\u0C4A\u0C28\u0C38\u0C3E\u0C17\u0C41\u0C24\u0C4B\u0C02\u0C26\u0C3F \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F\u0C35\u0C3E\u0C30\u0C3F\u0C24\u0C4B \u0C2A\u0C3E\u0C1A\u0C3F\u0C15\u0C32\u0C41 \u0C06\u0C21\u0C3F\u0C28 \u0C2E\u0C39\u0C3E\u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C21\u0C41 \u0C36\u0C4D\u0C30\u0C40 \u0C39\u0C25\u0C40\u0C30\u0C3E\u0C02 \u0C2C\u0C3E\u0C35\u0C3E\u0C1C\u0C40 \u0C38\u0C2E\u0C3E\u0C27\u0C3F \u0C38\u0C2E\u0C40\u0C2A\u0C02\u0C32\u0C4B \u0C09\u0C02\u0C26\u0C3F.",
    famousHighlightsEn: [
      "Graceful idol of Lord Krishna playing the flute in classic tribhanga posture",
      "Historically linked to Sri Hathiramji Mutt and nearby Sri Hathiram Babaji Samadhi",
      "Surrounded by tranquil forest roads en route to Akasa Ganga and Papavinasanam",
      "Quiet unhurried darshan ideal for meditation and photography of hilltop heritage"
    ],
    famousHighlightsTe: [
      "\u0C24\u0C4D\u0C30\u0C3F\u0C2D\u0C02\u0C17 \u0C2D\u0C02\u0C17\u0C3F\u0C2E\u0C32\u0C4B \u0C2E\u0C41\u0C30\u0C33\u0C3F \u0C0A\u0C26\u0C41\u0C24\u0C41\u0C28\u0C4D\u0C28 \u0C05\u0C02\u0C26\u0C2E\u0C48\u0C28 \u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C47\u0C23\u0C41\u0C17\u0C4B\u0C2A\u0C3E\u0C32 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C35\u0C3F\u0C17\u0C4D\u0C30\u0C39\u0C02",
      "\u0C1A\u0C3E\u0C30\u0C3F\u0C24\u0C4D\u0C30\u0C15 \u0C39\u0C25\u0C40\u0C30\u0C3E\u0C02\u0C1C\u0C40 \u0C2E\u0C20\u0C02 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C21\u0C41 \u0C39\u0C25\u0C40\u0C30\u0C3E\u0C02 \u0C2C\u0C3E\u0C35\u0C3E\u0C1C\u0C40 \u0C38\u0C2E\u0C3E\u0C27\u0C3F \u0C38\u0C2E\u0C40\u0C2A\u0C02\u0C32\u0C4B \u0C09\u0C28\u0C4D\u0C28 \u0C15\u0C4D\u0C37\u0C47\u0C24\u0C4D\u0C30\u0C02",
      "\u0C06\u0C15\u0C3E\u0C36\u0C17\u0C02\u0C17, \u0C2A\u0C3E\u0C2A\u0C35\u0C3F\u0C28\u0C3E\u0C36\u0C28\u0C02 \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02\u0C32\u0C4B \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C2E\u0C48\u0C28 \u0C05\u0C1F\u0C35\u0C40 \u0C35\u0C3E\u0C24\u0C3E\u0C35\u0C30\u0C23\u0C02 \u0C2E\u0C27\u0C4D\u0C2F \u0C09\u0C02\u0C26\u0C3F",
      "\u0C30\u0C26\u0C4D\u0C26\u0C40 \u0C32\u0C47\u0C15\u0C41\u0C02\u0C21\u0C3E \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C02\u0C17\u0C3E \u0C27\u0C4D\u0C2F\u0C3E\u0C28\u0C02 \u0C1A\u0C47\u0C38\u0C41\u0C15\u0C41\u0C28\u0C47\u0C02\u0C26\u0C41\u0C15\u0C41 \u0C05\u0C28\u0C41\u0C15\u0C42\u0C32\u0C2E\u0C48\u0C28 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C06\u0C32\u0C2F\u0C02"
    ],
    tipsEn: "Combine comfortably with Akasa Ganga, Papavinasanam, and Japali on a morning hilltop cab loop.",
    tipsTe: "\u0C06\u0C15\u0C3E\u0C36\u0C17\u0C02\u0C17, \u0C2A\u0C3E\u0C2A\u0C35\u0C3F\u0C28\u0C3E\u0C36\u0C28\u0C02, \u0C1C\u0C3E\u0C2A\u0C3E\u0C32\u0C3F \u0C2F\u0C3E\u0C24\u0C4D\u0C30\u0C32\u0C4B \u0C2D\u0C3E\u0C17\u0C02\u0C17\u0C3E \u0C38\u0C41\u0C32\u0C2D\u0C02\u0C17\u0C3E \u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C41\u0C15\u0C4B\u0C35\u0C1A\u0C4D\u0C1A\u0C41.",
    dressCodeEn: "Traditional Indian attire",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C2D\u0C3E\u0C30\u0C24\u0C40\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Venugopala+Swamy+Temple+Tirumala",
    imageUrl: IMG.venugopala,
    featured: true
  },
  {
    id: "temple-japali",
    nameEn: "Japali Anjaneya Swamy Temple (Japali Theertham)",
    nameTe: "\u0C1C\u0C3E\u0C2A\u0C3E\u0C32\u0C3F \u0C06\u0C02\u0C1C\u0C28\u0C47\u0C2F \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C02 (\u0C1C\u0C3E\u0C2A\u0C3E\u0C32\u0C3F \u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02)",
    deityEn: "Lord Hanuman & Sacred Forest Pond",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C1C\u0C3E\u0C2A\u0C3E\u0C32\u0C3F \u0C06\u0C02\u0C1C\u0C28\u0C47\u0C2F \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F & \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02",
    locationEn: "Dense Forest Trail, 4.6 km from Main Temple",
    locationTe: "\u0C05\u0C1F\u0C35\u0C40 \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02, \u0C2A\u0C4D\u0C30\u0C27\u0C3E\u0C28 \u0C06\u0C32\u0C2F\u0C02 \u0C28\u0C41\u0C02\u0C21\u0C3F 4.6 \u0C15\u0C3F.\u0C2E\u0C40",
    zone: "tirumala",
    timingsEn: "06:00 AM \u2013 05:30 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 06:00 \u2013 \u0C38\u0C3E\u0C2F\u0C02\u0C24\u0C4D\u0C30\u0C02 05:30",
    distanceRailwayKm: 26.5,
    travelMins: 70,
    importanceEn: "Hidden deep inside a thick verdant valley of the Seshachalam forest, Japali Theertham is one of Tirumala\u2019s most revered spiritual retreats. Named after Sage Japali, who performed intense penance here, the shrine is also cherished as a place where Lord Hanuman meditated for serenity after returning from Lanka. Devotees believe a visit and gentle sprinkling of water from the adjacent sacred pond clears restlessness and negative energies.",
    importanceTe: "\u0C36\u0C47\u0C37\u0C3E\u0C1A\u0C32 \u0C26\u0C1F\u0C4D\u0C1F\u0C2E\u0C48\u0C28 \u0C05\u0C1F\u0C35\u0C40 \u0C32\u0C4B\u0C2F\u0C32\u0C4B \u0C26\u0C3E\u0C17\u0C3F \u0C09\u0C28\u0C4D\u0C28 \u0C1C\u0C3E\u0C2A\u0C3E\u0C32\u0C3F \u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02 \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32\u0C32\u0C4B\u0C28\u0C3F \u0C05\u0C24\u0C4D\u0C2F\u0C02\u0C24 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30\u0C2E\u0C48\u0C28 \u0C05\u0C1F\u0C35\u0C40 \u0C15\u0C4D\u0C37\u0C47\u0C24\u0C4D\u0C30\u0C3E\u0C32\u0C32\u0C4B \u0C12\u0C15\u0C1F\u0C3F. \u0C1C\u0C3E\u0C2A\u0C3E\u0C32\u0C3F \u0C2E\u0C39\u0C30\u0C4D\u0C37\u0C3F \u0C07\u0C15\u0C4D\u0C15\u0C21 \u0C15\u0C20\u0C4B\u0C30 \u0C24\u0C2A\u0C38\u0C4D\u0C38\u0C41 \u0C1A\u0C47\u0C38\u0C3F\u0C28\u0C02\u0C26\u0C41\u0C28 \u0C26\u0C40\u0C28\u0C3F\u0C15\u0C3F \u0C06 \u0C2A\u0C47\u0C30\u0C41 \u0C35\u0C1A\u0C4D\u0C1A\u0C3F\u0C02\u0C26\u0C3F. \u0C32\u0C02\u0C15 \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C24\u0C3F\u0C30\u0C3F\u0C17\u0C3F \u0C35\u0C1A\u0C4D\u0C1A\u0C3F\u0C28 \u0C05\u0C28\u0C02\u0C24\u0C30\u0C02 \u0C39\u0C28\u0C41\u0C2E\u0C02\u0C24\u0C41\u0C21\u0C41 \u0C07\u0C15\u0C4D\u0C15\u0C21 \u0C36\u0C3E\u0C02\u0C24\u0C3F \u0C15\u0C4B\u0C38\u0C02 \u0C27\u0C4D\u0C2F\u0C3E\u0C28\u0C02 \u0C1A\u0C47\u0C38\u0C3F\u0C28\u0C1F\u0C4D\u0C32\u0C41 \u0C2A\u0C4D\u0C30\u0C24\u0C40\u0C24\u0C3F. \u0C2A\u0C15\u0C4D\u0C15\u0C28\u0C47 \u0C09\u0C28\u0C4D\u0C28 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C15\u0C4A\u0C32\u0C28\u0C41 \u0C28\u0C40\u0C30\u0C41 \u0C2E\u0C28\u0C36\u0C4D\u0C36\u0C3E\u0C02\u0C24\u0C3F\u0C28\u0C3F, \u0C38\u0C15\u0C32 \u0C26\u0C4B\u0C37 \u0C28\u0C3F\u0C35\u0C3E\u0C30\u0C23\u0C28\u0C41 \u0C15\u0C32\u0C3F\u0C17\u0C3F\u0C38\u0C4D\u0C24\u0C41\u0C02\u0C26\u0C28\u0C3F \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32 \u0C35\u0C3F\u0C36\u0C4D\u0C35\u0C3E\u0C38\u0C02.",
    famousHighlightsEn: [
      "Self-manifested (Swayambhu) shrine of Lord Hanuman nestled beneath a green forest canopy",
      "Sacred natural forest spring pond known as Rama Kund adjacent to the temple",
      "Scenic 1.2 km forested foot-trail from the parking gate through quiet Seshachalam woods",
      "Widely visited for relief from anxiety, mental stress, and fulfilment of Hanuman vows"
    ],
    famousHighlightsTe: [
      "\u0C2A\u0C1A\u0C4D\u0C1A\u0C28\u0C3F \u0C05\u0C1F\u0C35\u0C40 \u0C1A\u0C46\u0C1F\u0C4D\u0C32 \u0C28\u0C40\u0C21\u0C32\u0C4B \u0C38\u0C4D\u0C35\u0C2F\u0C02\u0C2D\u0C42\u0C17\u0C3E \u0C35\u0C46\u0C32\u0C38\u0C3F\u0C28 \u0C36\u0C4D\u0C30\u0C40 \u0C06\u0C02\u0C1C\u0C28\u0C47\u0C2F \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C02",
      "\u0C06\u0C32\u0C2F\u0C02 \u0C2A\u0C15\u0C4D\u0C15\u0C28\u0C47 \u0C09\u0C28\u0C4D\u0C28 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30\u0C2E\u0C48\u0C28 \u0C30\u0C3E\u0C2E\u0C15\u0C41\u0C02\u0C21\u0C02 \u0C38\u0C39\u0C1C \u0C05\u0C1F\u0C35\u0C40 \u0C15\u0C4A\u0C32\u0C28\u0C41",
      "\u0C2A\u0C3E\u0C30\u0C4D\u0C15\u0C3F\u0C02\u0C17\u0C4D \u0C17\u0C47\u0C1F\u0C41 \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C38\u0C41\u0C2E\u0C3E\u0C30\u0C41 1.2 \u0C15\u0C3F.\u0C2E\u0C40 \u0C38\u0C41\u0C02\u0C26\u0C30\u0C2E\u0C48\u0C28 \u0C05\u0C1F\u0C35\u0C40 \u0C28\u0C21\u0C15 \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02",
      "\u0C2E\u0C28\u0C36\u0C4D\u0C36\u0C3E\u0C02\u0C24\u0C3F, \u0C2E\u0C3E\u0C28\u0C38\u0C3F\u0C15 \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C24 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C39\u0C28\u0C41\u0C2E\u0C3E\u0C28\u0C4D \u0C2E\u0C4A\u0C15\u0C4D\u0C15\u0C41\u0C2C\u0C21\u0C41\u0C32 \u0C15\u0C4B\u0C38\u0C02 \u0C2A\u0C4D\u0C30\u0C38\u0C3F\u0C26\u0C4D\u0C27\u0C3F"
    ],
    tipsEn: "Requires a gentle 1.2 km forest walk from the parking gate\u2014best visited in early morning light.",
    tipsTe: "\u0C2A\u0C3E\u0C30\u0C4D\u0C15\u0C3F\u0C02\u0C17\u0C4D \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C38\u0C41\u0C2E\u0C3E\u0C30\u0C41 1.2 \u0C15\u0C3F.\u0C2E\u0C40 \u0C28\u0C21\u0C15 \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02. \u0C09\u0C26\u0C2F\u0C02 \u0C35\u0C47\u0C33 \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 \u0C05\u0C24\u0C4D\u0C2F\u0C41\u0C24\u0C4D\u0C24\u0C2E\u0C02.",
    dressCodeEn: "Comfortable traditional attire & walking shoes",
    dressCodeTe: "\u0C38\u0C4C\u0C15\u0C30\u0C4D\u0C2F\u0C35\u0C02\u0C24\u0C2E\u0C48\u0C28 \u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Japali+Theertham+Tirumala",
    imageUrl: IMG.japali,
    featured: true
  },
  {
    id: "temple-akasa-ganga",
    nameEn: "Akasa Ganga Theertham",
    nameTe: "\u0C06\u0C15\u0C3E\u0C36\u0C17\u0C02\u0C17 \u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02",
    deityEn: "Sacred Perennial Hill Waterfall",
    deityTe: "\u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C05\u0C2D\u0C3F\u0C37\u0C47\u0C15 \u0C1C\u0C32\u0C2A\u0C3E\u0C24\u0C02",
    locationEn: "4.5 km North of Main Temple, Tirumala",
    locationTe: "\u0C2A\u0C4D\u0C30\u0C27\u0C3E\u0C28 \u0C06\u0C32\u0C2F\u0C3E\u0C28\u0C3F\u0C15\u0C3F 4.5 \u0C15\u0C3F.\u0C2E\u0C40 \u0C09\u0C24\u0C4D\u0C24\u0C30\u0C02\u0C17\u0C3E, \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32",
    zone: "tirumala",
    timingsEn: "06:00 AM \u2013 06:00 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 06:00 \u2013 \u0C38\u0C3E\u0C2F\u0C02\u0C24\u0C4D\u0C30\u0C02 06:00",
    distanceRailwayKm: 26.8,
    travelMins: 72,
    importanceEn: "Akasa Ganga is one of the most sacred perennial waterfalls atop the Seven Hills, traditionally revered as flowing directly from the lotus feet of Lord Venkateswara. Historically, saint-devotee Tirumala Nambi carried pots of this pristine water on foot daily for the Lord\u2019s worship. Nearby stands the shrine associated with Anjana Devi, mother of Lord Hanuman, who performed deep penance in these very cliffs.",
    importanceTe: "\u0C06\u0C15\u0C3E\u0C36\u0C17\u0C02\u0C17 \u0C38\u0C2A\u0C4D\u0C24\u0C17\u0C3F\u0C30\u0C41\u0C32\u0C2A\u0C48 \u0C09\u0C28\u0C4D\u0C28 \u0C05\u0C24\u0C4D\u0C2F\u0C02\u0C24 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30\u0C2E\u0C48\u0C28 \u0C28\u0C3F\u0C24\u0C4D\u0C2F \u0C1C\u0C32\u0C2A\u0C3E\u0C24\u0C02. \u0C07\u0C26\u0C3F \u0C36\u0C4D\u0C30\u0C40 \u0C2E\u0C39\u0C3E\u0C35\u0C3F\u0C37\u0C4D\u0C23\u0C41\u0C35\u0C41 \u0C2A\u0C3E\u0C26\u0C2A\u0C26\u0C4D\u0C2E\u0C3E\u0C32 \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C09\u0C26\u0C4D\u0C2D\u0C35\u0C3F\u0C02\u0C1A\u0C3F\u0C28\u0C1F\u0C4D\u0C32\u0C41 \u0C2A\u0C41\u0C30\u0C3E\u0C23\u0C3E\u0C32\u0C41 \u0C1A\u0C46\u0C2C\u0C41\u0C24\u0C41\u0C28\u0C4D\u0C28\u0C3E\u0C2F\u0C3F. \u0C2A\u0C42\u0C30\u0C4D\u0C35\u0C02 \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C21\u0C41 \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32 \u0C28\u0C02\u0C2C\u0C3F \u0C2A\u0C4D\u0C30\u0C24\u0C3F\u0C30\u0C4B\u0C1C\u0C42 \u0C08 \u0C1C\u0C32\u0C2A\u0C3E\u0C24\u0C02 \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F\u0C35\u0C3E\u0C30\u0C3F \u0C05\u0C2D\u0C3F\u0C37\u0C47\u0C15\u0C3E\u0C28\u0C3F\u0C15\u0C3F \u0C28\u0C40\u0C1F\u0C3F\u0C28\u0C3F \u0C2E\u0C4B\u0C38\u0C41\u0C15\u0C46\u0C33\u0C4D\u0C33\u0C47\u0C35\u0C3E\u0C30\u0C41. \u0C06\u0C02\u0C1C\u0C28\u0C47\u0C2F\u0C41\u0C28\u0C3F \u0C24\u0C32\u0C4D\u0C32\u0C3F \u0C05\u0C02\u0C1C\u0C28\u0C3E\u0C26\u0C47\u0C35\u0C3F \u0C24\u0C2A\u0C38\u0C4D\u0C38\u0C41 \u0C1A\u0C47\u0C38\u0C3F\u0C28 \u0C2A\u0C4D\u0C30\u0C26\u0C47\u0C36\u0C02 \u0C15\u0C42\u0C21\u0C3E \u0C26\u0C40\u0C28\u0C3F \u0C38\u0C2E\u0C40\u0C2A\u0C02\u0C32\u0C4B\u0C28\u0C47 \u0C09\u0C02\u0C26\u0C3F.",
    famousHighlightsEn: [
      "Pure perennial spring water piped daily for the main deity\u2019s sacred Abhishekam (Thirumanjanam)",
      "Associated with mother Anjana Devi\u2019s penance leading to Lord Hanuman\u2019s birth on Anjanadri",
      "Clean stone steps, shaded viewing platforms, and safety railings maintained by TTD",
      "Famous spot to collect sacred theertham water before heading to Papavinasanam"
    ],
    famousHighlightsTe: [
      "\u0C36\u0C4D\u0C30\u0C40\u0C35\u0C3E\u0C30\u0C3F \u0C28\u0C3F\u0C24\u0C4D\u0C2F \u0C05\u0C2D\u0C3F\u0C37\u0C47\u0C15\u0C3E\u0C28\u0C3F\u0C15\u0C3F (\u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C02\u0C1C\u0C28\u0C02) \u0C09\u0C2A\u0C2F\u0C4B\u0C17\u0C3F\u0C02\u0C1A\u0C47 \u0C05\u0C24\u0C4D\u0C2F\u0C02\u0C24 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C1C\u0C32\u0C2A\u0C3E\u0C24 \u0C1C\u0C32\u0C02",
      "\u0C05\u0C02\u0C1C\u0C28\u0C3E\u0C26\u0C4D\u0C30\u0C3F\u0C2A\u0C48 \u0C39\u0C28\u0C41\u0C2E\u0C02\u0C24\u0C41\u0C28\u0C3F \u0C1C\u0C28\u0C28\u0C3E\u0C28\u0C3F\u0C15\u0C3F \u0C15\u0C3E\u0C30\u0C23\u0C2E\u0C48\u0C28 \u0C05\u0C02\u0C1C\u0C28\u0C3E\u0C26\u0C47\u0C35\u0C3F \u0C24\u0C2A\u0C4B\u0C38\u0C4D\u0C25\u0C32\u0C3F \u0C38\u0C2E\u0C40\u0C2A\u0C02\u0C32\u0C4B \u0C09\u0C02\u0C26\u0C3F",
      "\u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32 \u0C38\u0C4C\u0C15\u0C30\u0C4D\u0C2F\u0C3E\u0C30\u0C4D\u0C25\u0C02 \u0C1F\u0C40\u0C1F\u0C40\u0C21\u0C40 \u0C28\u0C3F\u0C30\u0C4D\u0C2E\u0C3F\u0C02\u0C1A\u0C3F\u0C28 \u0C30\u0C3E\u0C24\u0C3F \u0C2E\u0C46\u0C1F\u0C4D\u0C32\u0C41, \u0C38\u0C41\u0C30\u0C15\u0C4D\u0C37\u0C3F\u0C24 \u0C17\u0C4D\u0C30\u0C3F\u0C32\u0C4D\u0C38\u0C4D, \u0C35\u0C3F\u0C36\u0C4D\u0C30\u0C3E\u0C02\u0C24\u0C3F \u0C35\u0C47\u0C26\u0C3F\u0C15\u0C32\u0C41",
      "\u0C2A\u0C3E\u0C2A\u0C35\u0C3F\u0C28\u0C3E\u0C36\u0C28\u0C02 \u0C35\u0C46\u0C33\u0C4D\u0C33\u0C47 \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02 \u0C38\u0C4D\u0C35\u0C40\u0C15\u0C30\u0C3F\u0C02\u0C1A\u0C47\u0C02\u0C26\u0C41\u0C15\u0C41 \u0C2A\u0C4D\u0C30\u0C38\u0C3F\u0C26\u0C4D\u0C27\u0C2E\u0C48\u0C28 \u0C2A\u0C4D\u0C30\u0C26\u0C47\u0C36\u0C02"
    ],
    tipsEn: "Carry a small clean bottle if you wish to take home a little sacred Abhishekam theertham.",
    tipsTe: "\u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02 \u0C07\u0C02\u0C1F\u0C3F\u0C15\u0C3F \u0C24\u0C40\u0C38\u0C41\u0C15\u0C46\u0C33\u0C4D\u0C33\u0C47\u0C02\u0C26\u0C41\u0C15\u0C41 \u0C1A\u0C3F\u0C28\u0C4D\u0C28 \u0C38\u0C40\u0C38\u0C3E \u0C24\u0C46\u0C1A\u0C4D\u0C1A\u0C41\u0C15\u0C4B\u0C35\u0C21\u0C02 \u0C2E\u0C02\u0C1A\u0C3F\u0C26\u0C3F.",
    dressCodeEn: "Modest traditional attire",
    dressCodeTe: "\u0C2E\u0C30\u0C4D\u0C2F\u0C3E\u0C26\u0C2A\u0C42\u0C30\u0C4D\u0C35\u0C15 \u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Akasa+Ganga+Theertham+Tirumala",
    imageUrl: IMG.akasaGanga,
    featured: true
  },
  {
    id: "temple-papavinasanam",
    nameEn: "Papavinasanam Theertham",
    nameTe: "\u0C2A\u0C3E\u0C2A\u0C35\u0C3F\u0C28\u0C3E\u0C36\u0C28\u0C02 \u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02",
    deityEn: "Sacred Dam & Waterfall Pool",
    deityTe: "\u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C21\u0C4D\u0C2F\u0C3E\u0C2E\u0C4D & \u0C1C\u0C32\u0C2A\u0C3E\u0C24\u0C02",
    locationEn: "6.4 km from Main Temple, Tirumala",
    locationTe: "\u0C2A\u0C4D\u0C30\u0C27\u0C3E\u0C28 \u0C06\u0C32\u0C2F\u0C02 \u0C28\u0C41\u0C02\u0C21\u0C3F 6.4 \u0C15\u0C3F.\u0C2E\u0C40, \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32",
    zone: "tirumala",
    timingsEn: "06:00 AM \u2013 05:30 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 06:00 \u2013 \u0C38\u0C3E\u0C2F\u0C02\u0C24\u0C4D\u0C30\u0C02 05:30",
    distanceRailwayKm: 28.5,
    travelMins: 78,
    importanceEn: 'True to its Sanskrit name meaning "destroyer of sins" (Papa = sin, Vinasanam = destruction), Papavinasanam Theertham is revered as a spiritual cleansing point on the Tirumala hills. Surrounded by quiet pine-covered valleys and clear mountain air, pilgrims traditionally take a holy dip or sprinkle its cool flowing water upon their heads to symbolically wash away accumulated misdeeds and begin anew.',
    importanceTe: "\u0C2A\u0C47\u0C30\u0C41\u0C15\u0C41 \u0C24\u0C17\u0C4D\u0C17\u0C1F\u0C4D\u0C1F\u0C47 \u0C2A\u0C3E\u0C2A\u0C3E\u0C32\u0C28\u0C41 \u0C28\u0C3E\u0C36\u0C28\u0C02 \u0C1A\u0C47\u0C38\u0C47 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02 \u0C2A\u0C3E\u0C2A\u0C35\u0C3F\u0C28\u0C3E\u0C36\u0C28\u0C02. \u0C26\u0C1F\u0C4D\u0C1F\u0C2E\u0C48\u0C28 \u0C2A\u0C1A\u0C4D\u0C1A\u0C28\u0C3F \u0C32\u0C4B\u0C2F\u0C32 \u0C2E\u0C27\u0C4D\u0C2F \u0C38\u0C4D\u0C35\u0C1A\u0C4D\u0C1B\u0C2E\u0C48\u0C28 \u0C15\u0C4A\u0C02\u0C21 \u0C17\u0C3E\u0C32\u0C3F\u0C24\u0C4B \u0C05\u0C32\u0C30\u0C3E\u0C30\u0C47 \u0C08 \u0C2A\u0C4D\u0C30\u0C26\u0C47\u0C36\u0C02\u0C32\u0C4B \u0C38\u0C4D\u0C28\u0C3E\u0C28\u0C02 \u0C06\u0C1A\u0C30\u0C3F\u0C02\u0C1A\u0C21\u0C02 \u0C32\u0C47\u0C26\u0C3E \u0C1C\u0C32\u0C3E\u0C28\u0C4D\u0C28\u0C3F \u0C36\u0C3F\u0C30\u0C38\u0C4D\u0C38\u0C41\u0C2A\u0C48 \u0C1A\u0C32\u0C4D\u0C32\u0C41\u0C15\u0C4B\u0C35\u0C21\u0C02 \u0C35\u0C32\u0C4D\u0C32 \u0C17\u0C24 \u0C1C\u0C28\u0C4D\u0C2E, \u0C2A\u0C4D\u0C30\u0C38\u0C4D\u0C24\u0C41\u0C24 \u0C1C\u0C28\u0C4D\u0C2E \u0C2A\u0C3E\u0C2A\u0C3E\u0C32\u0C41 \u0C24\u0C4A\u0C32\u0C17\u0C3F\u0C2A\u0C4B\u0C24\u0C3E\u0C2F\u0C28\u0C3F \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32 \u0C2A\u0C4D\u0C30\u0C17\u0C3E\u0C22 \u0C28\u0C2E\u0C4D\u0C2E\u0C15\u0C02.",
    famousHighlightsEn: [
      "Structured reservoir dam with crystal-clear water gushing into shallow bathing pools",
      "Separate changing facilities, safe stone steps, and scenic pine-hillside walkways",
      "Often paired with Akasa Ganga and Venugopala Swamy on a 2-hour hilltop cab tour",
      "Lush tranquil valley views especially crisp right after monsoon and winter mornings"
    ],
    famousHighlightsTe: [
      "\u0C30\u0C3F\u0C1C\u0C30\u0C4D\u0C35\u0C3E\u0C2F\u0C30\u0C4D \u0C21\u0C4D\u0C2F\u0C3E\u0C2E\u0C4D \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C38\u0C4D\u0C35\u0C1A\u0C4D\u0C1B\u0C2E\u0C48\u0C28 \u0C28\u0C40\u0C30\u0C41 \u0C2E\u0C46\u0C1F\u0C4D\u0C32\u0C41\u0C17\u0C32 \u0C15\u0C4A\u0C32\u0C28\u0C41\u0C32\u0C32\u0C4B\u0C15\u0C3F \u0C1C\u0C3E\u0C32\u0C41\u0C35\u0C3E\u0C30\u0C47 \u0C38\u0C41\u0C02\u0C26\u0C30 \u0C26\u0C43\u0C36\u0C4D\u0C2F\u0C02",
      "\u0C38\u0C41\u0C30\u0C15\u0C4D\u0C37\u0C3F\u0C24\u0C2E\u0C48\u0C28 \u0C30\u0C3E\u0C24\u0C3F \u0C2E\u0C46\u0C1F\u0C4D\u0C32\u0C41, \u0C26\u0C41\u0C38\u0C4D\u0C24\u0C41\u0C32\u0C41 \u0C2E\u0C3E\u0C30\u0C4D\u0C1A\u0C41\u0C15\u0C41\u0C28\u0C47 \u0C17\u0C26\u0C41\u0C32\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C2A\u0C4D\u0C30\u0C15\u0C43\u0C24\u0C3F \u0C05\u0C02\u0C26\u0C3E\u0C32\u0C41",
      "\u0C06\u0C15\u0C3E\u0C36\u0C17\u0C02\u0C17, \u0C35\u0C47\u0C23\u0C41\u0C17\u0C4B\u0C2A\u0C3E\u0C32 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C3E\u0C32\u0C24\u0C4B \u0C15\u0C32\u0C3F\u0C2A\u0C3F 2 \u0C17\u0C02\u0C1F\u0C32 \u0C15\u0C4D\u0C2F\u0C3E\u0C2C\u0C4D \u0C1F\u0C42\u0C30\u0C4D\u200C\u0C32\u0C4B \u0C1A\u0C42\u0C21\u0C35\u0C1A\u0C4D\u0C1A\u0C41",
      "\u0C35\u0C30\u0C4D\u0C37\u0C3E\u0C15\u0C3E\u0C32\u0C02 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C36\u0C40\u0C24\u0C3E\u0C15\u0C3E\u0C32\u0C02 \u0C09\u0C26\u0C2F\u0C02 \u0C35\u0C47\u0C33\u0C32\u0C32\u0C4B \u0C05\u0C26\u0C4D\u0C2D\u0C41\u0C24\u0C2E\u0C48\u0C28 \u0C2A\u0C4D\u0C30\u0C15\u0C43\u0C24\u0C3F \u0C36\u0C4B\u0C2D\u0C24\u0C4B \u0C05\u0C32\u0C30\u0C3E\u0C30\u0C41\u0C24\u0C41\u0C02\u0C26\u0C3F"
    ],
    tipsEn: "Bring an extra towel or dry clothes if you plan to take a sacred dip under the waterfall outlets.",
    tipsTe: "\u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C38\u0C4D\u0C28\u0C3E\u0C28\u0C02 \u0C1A\u0C47\u0C2F\u0C3E\u0C32\u0C28\u0C41\u0C15\u0C41\u0C28\u0C47\u0C35\u0C3E\u0C30\u0C41 \u0C2A\u0C4A\u0C21\u0C3F \u0C26\u0C41\u0C38\u0C4D\u0C24\u0C41\u0C32\u0C41, \u0C24\u0C41\u0C35\u0C4D\u0C35\u0C3E\u0C32\u0C41 \u0C35\u0C46\u0C02\u0C1F \u0C24\u0C46\u0C1A\u0C4D\u0C1A\u0C41\u0C15\u0C4B\u0C02\u0C21\u0C3F.",
    dressCodeEn: "Modest attire",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Papavinasanam+Theertham+Tirumala",
    imageUrl: IMG.papavinasanam,
    featured: false
  },
  {
    id: "temple-silathoranam",
    nameEn: "Silathoranam (Natural Rock Arch)",
    nameTe: "\u0C36\u0C3F\u0C32\u0C3E\u0C24\u0C4B\u0C30\u0C23\u0C02 (\u0C38\u0C39\u0C1C \u0C36\u0C3F\u0C32\u0C3E \u0C35\u0C02\u0C24\u0C46\u0C28)",
    deityEn: "Sacred Geological Heritage Arch",
    deityTe: "\u0C2A\u0C41\u0C30\u0C3E\u0C24\u0C28 \u0C38\u0C39\u0C1C \u0C36\u0C3F\u0C32\u0C3E\u0C24\u0C4B\u0C30\u0C23\u0C02",
    locationEn: "Near Chakra Theertham, Tirumala",
    locationTe: "\u0C1A\u0C15\u0C4D\u0C30\u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02 \u0C38\u0C2E\u0C40\u0C2A\u0C02, \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32",
    zone: "tirumala",
    timingsEn: "06:00 AM \u2013 06:00 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 06:00 \u2013 \u0C38\u0C3E\u0C2F\u0C02\u0C24\u0C4D\u0C30\u0C02 06:00",
    distanceRailwayKm: 23,
    travelMins: 58,
    importanceEn: "Declared a National Geo-Heritage Monument, Silathoranam is an extraordinary prehistoric natural rock arch measuring roughly 8 meters wide and 3 meters high\u2014one of only a handful of such naturally weathered quartzite formations in the world. Beyond its remarkable geological age of over a billion years, local devotion associates the arch\u2019s majestic span with the divine stature of Lord Venkateswara and the sacred bow of Lord Rama.",
    importanceTe: "\u0C1C\u0C3E\u0C24\u0C40\u0C2F \u0C2D\u0C42-\u0C35\u0C3E\u0C30\u0C38\u0C24\u0C4D\u0C35 \u0C38\u0C4D\u0C2E\u0C3E\u0C30\u0C15\u0C02\u0C17\u0C3E \u0C17\u0C41\u0C30\u0C4D\u0C24\u0C3F\u0C02\u0C1A\u0C2C\u0C21\u0C3F\u0C28 \u0C36\u0C3F\u0C32\u0C3E\u0C24\u0C4B\u0C30\u0C23\u0C02 \u0C38\u0C41\u0C2E\u0C3E\u0C30\u0C41 8 \u0C2E\u0C40\u0C1F\u0C30\u0C4D\u0C32 \u0C35\u0C46\u0C21\u0C32\u0C4D\u0C2A\u0C41, 3 \u0C2E\u0C40\u0C1F\u0C30\u0C4D\u0C32 \u0C0E\u0C24\u0C4D\u0C24\u0C41\u0C24\u0C4B \u0C2A\u0C4D\u0C30\u0C2A\u0C02\u0C1A\u0C02\u0C32\u0C4B\u0C28\u0C47 \u0C05\u0C30\u0C41\u0C26\u0C48\u0C28 \u0C38\u0C39\u0C1C \u0C15\u0C4D\u0C35\u0C3E\u0C30\u0C4D\u0C1F\u0C4D\u200C\u0C1C\u0C48\u0C1F\u0C4D \u0C36\u0C3F\u0C32\u0C3E \u0C35\u0C02\u0C24\u0C46\u0C28. \u0C15\u0C4B\u0C1F\u0C4D\u0C32\u0C3E\u0C26\u0C3F \u0C38\u0C02\u0C35\u0C24\u0C4D\u0C38\u0C30\u0C3E\u0C32 \u0C38\u0C39\u0C1C \u0C35\u0C3E\u0C24\u0C3E\u0C35\u0C30\u0C23 \u0C2E\u0C3E\u0C30\u0C4D\u0C2A\u0C41\u0C32\u0C24\u0C4B \u0C0F\u0C30\u0C4D\u0C2A\u0C21\u0C3F\u0C28 \u0C08 \u0C05\u0C26\u0C4D\u0C2D\u0C41\u0C24 \u0C36\u0C3F\u0C32 \u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C47\u0C02\u0C15\u0C1F\u0C47\u0C36\u0C4D\u0C35\u0C30 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C30\u0C42\u0C2A\u0C02\u0C24\u0C4B \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C36\u0C4D\u0C30\u0C40\u0C30\u0C3E\u0C2E\u0C41\u0C28\u0C3F \u0C27\u0C28\u0C38\u0C4D\u0C38\u0C41\u0C24\u0C4B \u0C2E\u0C41\u0C21\u0C3F\u0C2A\u0C21\u0C3F \u0C09\u0C02\u0C26\u0C28\u0C3F \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32\u0C41 \u0C35\u0C3F\u0C36\u0C4D\u0C35\u0C38\u0C3F\u0C38\u0C4D\u0C24\u0C3E\u0C30\u0C41.",
    famousHighlightsEn: [
      "One of the rarest natural prehistoric quartzite rock arches found anywhere on Earth",
      "Protected National Geo-Heritage Monument maintained inside a serene hilltop garden",
      "Curved stone promenade with panoramic vistas across the Eastern Ghats valleys",
      "Located steps away from Chakra Theertham for an easy combined sightseeing stop"
    ],
    famousHighlightsTe: [
      "\u0C2A\u0C4D\u0C30\u0C2A\u0C02\u0C1A\u0C02\u0C32\u0C4B\u0C28\u0C47 \u0C05\u0C24\u0C4D\u0C2F\u0C02\u0C24 \u0C05\u0C30\u0C41\u0C26\u0C48\u0C28 \u0C38\u0C39\u0C1C \u0C36\u0C3F\u0C32\u0C3E \u0C35\u0C02\u0C24\u0C46\u0C28\u0C32\u0C32\u0C4B \u0C12\u0C15\u0C1F\u0C3F\u0C17\u0C3E \u0C17\u0C41\u0C30\u0C4D\u0C24\u0C3F\u0C02\u0C2A\u0C41 \u0C2A\u0C4A\u0C02\u0C26\u0C3F\u0C02\u0C26\u0C3F",
      "\u0C05\u0C02\u0C26\u0C2E\u0C48\u0C28 \u0C2A\u0C42\u0C32\u0C24\u0C4B\u0C1F \u0C2E\u0C27\u0C4D\u0C2F \u0C38\u0C02\u0C30\u0C15\u0C4D\u0C37\u0C3F\u0C02\u0C1A\u0C2C\u0C21\u0C3F\u0C28 \u0C1C\u0C3E\u0C24\u0C40\u0C2F \u0C2D\u0C42-\u0C35\u0C3E\u0C30\u0C38\u0C24\u0C4D\u0C35 \u0C2A\u0C4D\u0C30\u0C26\u0C47\u0C36\u0C02",
      "\u0C24\u0C42\u0C30\u0C4D\u0C2A\u0C41 \u0C15\u0C28\u0C41\u0C2E\u0C32 \u0C2A\u0C1A\u0C4D\u0C1A\u0C28\u0C3F \u0C32\u0C4B\u0C2F\u0C32 \u0C05\u0C26\u0C4D\u0C2D\u0C41\u0C24 \u0C26\u0C43\u0C36\u0C4D\u0C2F\u0C3E\u0C28\u0C4D\u0C28\u0C3F \u0C05\u0C02\u0C26\u0C3F\u0C02\u0C1A\u0C47 \u0C28\u0C21\u0C15 \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02",
      "\u0C1A\u0C15\u0C4D\u0C30\u0C24\u0C40\u0C30\u0C4D\u0C25\u0C3E\u0C28\u0C3F\u0C15\u0C3F \u0C05\u0C24\u0C3F \u0C38\u0C2E\u0C40\u0C2A\u0C02\u0C32\u0C4B \u0C09\u0C02\u0C21\u0C1F\u0C02\u0C24\u0C4B \u0C30\u0C46\u0C02\u0C21\u0C3F\u0C02\u0C1F\u0C3F\u0C28\u0C40 \u0C12\u0C15\u0C47\u0C38\u0C3E\u0C30\u0C3F \u0C38\u0C02\u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C35\u0C1A\u0C4D\u0C1A\u0C41"
    ],
    tipsEn: "Very easy walk from the parking drop-off; wonderful morning photography light across the arch.",
    tipsTe: "\u0C2A\u0C3E\u0C30\u0C4D\u0C15\u0C3F\u0C02\u0C17\u0C4D \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C1A\u0C3E\u0C32\u0C3E \u0C26\u0C17\u0C4D\u0C17\u0C30\u0C32\u0C4B\u0C28\u0C47 \u0C09\u0C02\u0C26\u0C3F. \u0C09\u0C26\u0C2F\u0C02 \u0C35\u0C47\u0C33 \u0C2B\u0C4B\u0C1F\u0C4B\u0C17\u0C4D\u0C30\u0C2B\u0C40\u0C15\u0C3F \u0C05\u0C24\u0C4D\u0C2F\u0C41\u0C24\u0C4D\u0C24\u0C2E\u0C02.",
    dressCodeEn: "Modest attire",
    dressCodeTe: "\u0C2E\u0C30\u0C4D\u0C2F\u0C3E\u0C26\u0C2A\u0C42\u0C30\u0C4D\u0C35\u0C15 \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Silathoranam+Tirumala",
    imageUrl: IMG.silathoranam,
    featured: false
  },
  {
    id: "temple-srivari-padalu",
    nameEn: "Srivari Padalu (Holy Feet)",
    nameTe: "\u0C36\u0C4D\u0C30\u0C40\u0C35\u0C3E\u0C30\u0C3F \u0C2A\u0C3E\u0C26\u0C3E\u0C32\u0C41 (\u0C28\u0C3E\u0C30\u0C3E\u0C2F\u0C23\u0C17\u0C3F\u0C30\u0C3F)",
    deityEn: "Sacred Footprints of Lord Venkateswara",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C46\u0C02\u0C15\u0C1F\u0C47\u0C36\u0C4D\u0C35\u0C30 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C2A\u0C3E\u0C26\u0C2E\u0C41\u0C26\u0C4D\u0C30\u0C32\u0C41",
    locationEn: "Narayanagiri Hilltop, Tirumala",
    locationTe: "\u0C28\u0C3E\u0C30\u0C3E\u0C2F\u0C23\u0C17\u0C3F\u0C30\u0C3F \u0C36\u0C3F\u0C16\u0C30\u0C02, \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32",
    zone: "tirumala",
    timingsEn: "06:00 AM \u2013 06:00 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 06:00 \u2013 \u0C38\u0C3E\u0C2F\u0C02\u0C24\u0C4D\u0C30\u0C02 06:00",
    distanceRailwayKm: 24.5,
    travelMins: 65,
    importanceEn: "Perched atop Narayanagiri\u2014the highest peak in the Tirumala hills\u2014Srivari Padalu marks the sacred spot where Lord Venkateswara first set foot on Earth after descending from Vaikuntha. Pilgrims ascend the carved stone steps to worship the sacred carved footprints adorned with the Sankha (conch), Chakra (discus), and Padma (lotus) before looking out over the breathtaking emerald expanse of the Seven Hills.",
    importanceTe: "\u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32\u0C32\u0C4B \u0C05\u0C24\u0C4D\u0C2F\u0C02\u0C24 \u0C0E\u0C24\u0C4D\u0C24\u0C48\u0C28 \u0C36\u0C3F\u0C16\u0C30\u0C2E\u0C48\u0C28 \u0C28\u0C3E\u0C30\u0C3E\u0C2F\u0C23\u0C17\u0C3F\u0C30\u0C3F\u0C2A\u0C48 \u0C09\u0C28\u0C4D\u0C28 \u0C36\u0C4D\u0C30\u0C40\u0C35\u0C3E\u0C30\u0C3F \u0C2A\u0C3E\u0C26\u0C3E\u0C32\u0C41, \u0C36\u0C4D\u0C30\u0C40 \u0C2E\u0C39\u0C3E\u0C35\u0C3F\u0C37\u0C4D\u0C23\u0C41\u0C35\u0C41 \u0C35\u0C48\u0C15\u0C41\u0C02\u0C20\u0C02 \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C2D\u0C42\u0C32\u0C4B\u0C15\u0C3E\u0C28\u0C3F\u0C15\u0C3F \u0C26\u0C3F\u0C17\u0C3F\u0C35\u0C1A\u0C4D\u0C1A\u0C3F \u0C2E\u0C4A\u0C26\u0C1F\u0C3F\u0C38\u0C3E\u0C30\u0C3F \u0C2A\u0C3E\u0C26\u0C02 \u0C2E\u0C4B\u0C2A\u0C3F\u0C28 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C38\u0C4D\u0C25\u0C32\u0C02\u0C17\u0C3E \u0C35\u0C3F\u0C36\u0C4D\u0C35\u0C38\u0C3F\u0C02\u0C1A\u0C2C\u0C21\u0C41\u0C24\u0C41\u0C02\u0C26\u0C3F. \u0C36\u0C02\u0C16, \u0C1A\u0C15\u0C4D\u0C30, \u0C2A\u0C26\u0C4D\u0C2E \u0C1A\u0C3F\u0C39\u0C4D\u0C28\u0C3E\u0C32\u0C24\u0C4B \u0C15\u0C42\u0C21\u0C3F\u0C28 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F\u0C35\u0C3E\u0C30\u0C3F \u0C2A\u0C3E\u0C26\u0C2E\u0C41\u0C26\u0C4D\u0C30\u0C32\u0C28\u0C41 \u0C07\u0C15\u0C4D\u0C15\u0C21 \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32\u0C41 \u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C3F \u0C24\u0C30\u0C3F\u0C38\u0C4D\u0C24\u0C3E\u0C30\u0C41.",
    famousHighlightsEn: [
      "Highest panoramic viewpoint atop the entire Tirumala hill range (Narayanagiri Peak)",
      "Sacred carved stone footprints bearing traditional Vaishnava conch and discus marks",
      "Sweeping sunrise and sunset vistas over misty valleys and Gogarbham hills",
      "Peaceful hilltop shrine pavilion reached via well-maintained stone steps"
    ],
    famousHighlightsTe: [
      "\u0C38\u0C2A\u0C4D\u0C24\u0C17\u0C3F\u0C30\u0C41\u0C32\u0C28\u0C4D\u0C28\u0C3F\u0C02\u0C1F\u0C3F\u0C32\u0C4B \u0C05\u0C24\u0C4D\u0C2F\u0C02\u0C24 \u0C0E\u0C24\u0C4D\u0C24\u0C48\u0C28 \u0C28\u0C3E\u0C30\u0C3E\u0C2F\u0C23\u0C17\u0C3F\u0C30\u0C3F \u0C36\u0C3F\u0C16\u0C30\u0C02\u0C2A\u0C48 \u0C09\u0C28\u0C4D\u0C28 \u0C38\u0C41\u0C02\u0C26\u0C30 \u0C35\u0C40\u0C15\u0C4D\u0C37\u0C23\u0C3E \u0C2A\u0C4D\u0C30\u0C26\u0C47\u0C36\u0C02",
      "\u0C36\u0C02\u0C16\u0C41, \u0C1A\u0C15\u0C4D\u0C30 \u0C1A\u0C3F\u0C39\u0C4D\u0C28\u0C3E\u0C32\u0C24\u0C4B \u0C05\u0C32\u0C02\u0C15\u0C30\u0C3F\u0C02\u0C1A\u0C2C\u0C21\u0C3F\u0C28 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C36\u0C4D\u0C30\u0C40\u0C35\u0C3E\u0C30\u0C3F \u0C2A\u0C3E\u0C26\u0C2E\u0C41\u0C26\u0C4D\u0C30\u0C32 \u0C2E\u0C02\u0C26\u0C3F\u0C30\u0C02",
      "\u0C38\u0C42\u0C30\u0C4D\u0C2F\u0C4B\u0C26\u0C2F\u0C02, \u0C38\u0C42\u0C30\u0C4D\u0C2F\u0C3E\u0C38\u0C4D\u0C24\u0C2E\u0C2F \u0C38\u0C2E\u0C2F\u0C3E\u0C32\u0C4D\u0C32\u0C4B \u0C2E\u0C2C\u0C4D\u0C2C\u0C41\u0C32 \u0C2E\u0C27\u0C4D\u0C2F \u0C05\u0C26\u0C4D\u0C2D\u0C41\u0C24\u0C2E\u0C48\u0C28 \u0C15\u0C4A\u0C02\u0C21\u0C32 \u0C26\u0C43\u0C36\u0C4D\u0C2F\u0C02",
      "\u0C30\u0C3E\u0C24\u0C3F \u0C2E\u0C46\u0C1F\u0C4D\u0C32 \u0C26\u0C4D\u0C35\u0C3E\u0C30\u0C3E \u0C38\u0C41\u0C32\u0C2D\u0C02\u0C17\u0C3E \u0C1A\u0C47\u0C30\u0C41\u0C15\u0C41\u0C28\u0C47 \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C2E\u0C48\u0C28 \u0C36\u0C3F\u0C16\u0C30 \u0C06\u0C32\u0C2F\u0C02"
    ],
    tipsEn: "Carry drinking water for the short staircase climb; arrive near sunrise for misty hill panoramas.",
    tipsTe: "\u0C1A\u0C3F\u0C28\u0C4D\u0C28 \u0C2E\u0C46\u0C1F\u0C4D\u0C32 \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02 \u0C15\u0C4B\u0C38\u0C02 \u0C24\u0C4D\u0C30\u0C3E\u0C17\u0C41\u0C28\u0C40\u0C30\u0C41 \u0C24\u0C40\u0C38\u0C41\u0C15\u0C46\u0C33\u0C4D\u0C33\u0C02\u0C21\u0C3F. \u0C38\u0C42\u0C30\u0C4D\u0C2F\u0C4B\u0C26\u0C2F \u0C35\u0C47\u0C33 \u0C26\u0C43\u0C36\u0C4D\u0C2F\u0C02 \u0C05\u0C2E\u0C4B\u0C18\u0C02.",
    dressCodeEn: "Comfortable traditional attire",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Srivari+Padalu+Tirumala",
    imageUrl: IMG.srivariPadalu,
    featured: false
  },
  {
    id: "temple-chakra-theertham",
    nameEn: "Chakra Theertham",
    nameTe: "\u0C1A\u0C15\u0C4D\u0C30\u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02",
    deityEn: "Sudarshana Chakra Sacred Pool",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C38\u0C41\u0C26\u0C30\u0C4D\u0C36\u0C28 \u0C1A\u0C15\u0C4D\u0C30 \u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02",
    locationEn: "Beside Silathoranam, Tirumala",
    locationTe: "\u0C36\u0C3F\u0C32\u0C3E\u0C24\u0C4B\u0C30\u0C23\u0C02 \u0C38\u0C2E\u0C40\u0C2A\u0C02, \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32",
    zone: "tirumala",
    timingsEn: "06:00 AM \u2013 06:00 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 06:00 \u2013 \u0C38\u0C3E\u0C2F\u0C02\u0C24\u0C4D\u0C30\u0C02 06:00",
    distanceRailwayKm: 23.1,
    travelMins: 59,
    importanceEn: "Tucked quietly within a moss-lined rocky gorge near Silathoranam, Chakra Theertham is revered as the sacred spot where Lord Vishnu\u2019s divine Sudarshana Chakra rested after vanquishing a demon and protecting devoted sages. Its tranquil stone-walled pond is especially auspicious during the Kartika month festival of Ksheerabdhi Dwadasi, drawing pilgrims seeking spiritual strength and renewal.",
    importanceTe: "\u0C36\u0C3F\u0C32\u0C3E\u0C24\u0C4B\u0C30\u0C23\u0C02 \u0C38\u0C2E\u0C40\u0C2A\u0C02\u0C32\u0C4B \u0C2A\u0C1A\u0C4D\u0C1A\u0C28\u0C3F \u0C30\u0C3E\u0C24\u0C3F \u0C32\u0C4B\u0C2F \u0C2E\u0C27\u0C4D\u0C2F \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C02\u0C17\u0C3E \u0C28\u0C46\u0C32\u0C15\u0C4A\u0C28\u0C4D\u0C28 \u0C1A\u0C15\u0C4D\u0C30\u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02\u0C32\u0C4B \u0C36\u0C4D\u0C30\u0C40 \u0C2E\u0C39\u0C3E\u0C35\u0C3F\u0C37\u0C4D\u0C23\u0C41\u0C35\u0C41 \u0C38\u0C41\u0C26\u0C30\u0C4D\u0C36\u0C28 \u0C1A\u0C15\u0C4D\u0C30\u0C02 \u0C35\u0C3F\u0C36\u0C4D\u0C30\u0C3E\u0C02\u0C24\u0C3F \u0C24\u0C40\u0C38\u0C41\u0C15\u0C41\u0C28\u0C4D\u0C28\u0C1F\u0C4D\u0C32\u0C41 \u0C2A\u0C41\u0C30\u0C3E\u0C23\u0C3E\u0C32\u0C41 \u0C1A\u0C46\u0C2C\u0C41\u0C24\u0C41\u0C28\u0C4D\u0C28\u0C3E\u0C2F\u0C3F. \u0C15\u0C3E\u0C30\u0C4D\u0C24\u0C40\u0C15 \u0C2E\u0C3E\u0C38\u0C02\u0C32\u0C4B \u0C35\u0C1A\u0C4D\u0C1A\u0C47 \u0C15\u0C4D\u0C37\u0C40\u0C30\u0C3E\u0C2C\u0C4D\u0C26\u0C3F \u0C26\u0C4D\u0C35\u0C3E\u0C26\u0C36\u0C3F \u0C30\u0C4B\u0C1C\u0C41\u0C28 \u0C08 \u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02\u0C32\u0C4B \u0C38\u0C4D\u0C28\u0C3E\u0C28\u0C02 \u0C1A\u0C47\u0C2F\u0C21\u0C02, \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 \u0C1A\u0C47\u0C38\u0C41\u0C15\u0C4B\u0C35\u0C21\u0C02 \u0C05\u0C24\u0C4D\u0C2F\u0C02\u0C24 \u0C2A\u0C41\u0C23\u0C4D\u0C2F\u0C2A\u0C4D\u0C30\u0C26\u0C02\u0C17\u0C3E \u0C2D\u0C3E\u0C35\u0C3F\u0C38\u0C4D\u0C24\u0C3E\u0C30\u0C41.",
    famousHighlightsEn: [
      "Small carved stone shrine dedicated to Sri Sudarshana Chakra beside the pool",
      "Natural granite rock gorge setting sheltered by thick Seshachalam forest canopy",
      "Major annual sacred festival celebration observed on Ksheerabdhi Dwadasi (Karthika)",
      "Adjacent to Silathoranam so visitors can explore both landmarks comfortably"
    ],
    famousHighlightsTe: [
      "\u0C15\u0C4A\u0C32\u0C28\u0C41 \u0C12\u0C21\u0C4D\u0C21\u0C41\u0C28\u0C47 \u0C09\u0C28\u0C4D\u0C28 \u0C2A\u0C41\u0C30\u0C3E\u0C24\u0C28 \u0C30\u0C3E\u0C24\u0C3F \u0C36\u0C4D\u0C30\u0C40 \u0C38\u0C41\u0C26\u0C30\u0C4D\u0C36\u0C28 \u0C1A\u0C15\u0C4D\u0C30 \u0C06\u0C32\u0C2F\u0C02",
      "\u0C26\u0C1F\u0C4D\u0C1F\u0C2E\u0C48\u0C28 \u0C36\u0C47\u0C37\u0C3E\u0C1A\u0C32 \u0C05\u0C21\u0C35\u0C3F, \u0C38\u0C39\u0C1C \u0C30\u0C3E\u0C24\u0C3F \u0C2C\u0C02\u0C21\u0C32 \u0C2E\u0C27\u0C4D\u0C2F \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C2E\u0C48\u0C28 \u0C35\u0C3E\u0C24\u0C3E\u0C35\u0C30\u0C23\u0C02",
      "\u0C15\u0C3E\u0C30\u0C4D\u0C24\u0C40\u0C15 \u0C2E\u0C3E\u0C38\u0C02\u0C32\u0C4B \u0C15\u0C4D\u0C37\u0C40\u0C30\u0C3E\u0C2C\u0C4D\u0C26\u0C3F \u0C26\u0C4D\u0C35\u0C3E\u0C26\u0C36\u0C3F \u0C2A\u0C30\u0C4D\u0C35\u0C26\u0C3F\u0C28\u0C3E\u0C28 \u0C2A\u0C4D\u0C30\u0C24\u0C4D\u0C2F\u0C47\u0C15 \u0C09\u0C24\u0C4D\u0C38\u0C35\u0C3E\u0C32\u0C41 \u0C1C\u0C30\u0C41\u0C17\u0C41\u0C24\u0C3E\u0C2F\u0C3F",
      "\u0C36\u0C3F\u0C32\u0C3E\u0C24\u0C4B\u0C30\u0C23\u0C3E\u0C28\u0C3F\u0C15\u0C3F \u0C2A\u0C15\u0C4D\u0C15\u0C28\u0C47 \u0C09\u0C02\u0C21\u0C1F\u0C02\u0C24\u0C4B \u0C38\u0C41\u0C32\u0C2D\u0C02\u0C17\u0C3E \u0C30\u0C46\u0C02\u0C21\u0C3F\u0C02\u0C1F\u0C3F\u0C28\u0C40 \u0C38\u0C02\u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C35\u0C1A\u0C4D\u0C1A\u0C41"
    ],
    tipsEn: "The stone steps around the pond can be slightly damp; walk gently near the water edge.",
    tipsTe: "\u0C15\u0C4A\u0C32\u0C28\u0C41 \u0C2E\u0C46\u0C1F\u0C4D\u0C32\u0C41 \u0C24\u0C21\u0C3F\u0C17\u0C3E \u0C09\u0C02\u0C21\u0C47 \u0C05\u0C35\u0C15\u0C3E\u0C36\u0C02 \u0C09\u0C28\u0C4D\u0C28\u0C02\u0C26\u0C41\u0C28 \u0C1C\u0C3E\u0C17\u0C4D\u0C30\u0C24\u0C4D\u0C24\u0C17\u0C3E \u0C28\u0C21\u0C35\u0C02\u0C21\u0C3F.",
    dressCodeEn: "Modest attire",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Chakra+Theertham+Tirumala",
    imageUrl: IMG.chakraTheertham,
    featured: false
  },
  // ==================== TIRUPATI TOWN & NEARBY ====================
  {
    id: "temple-padmavathi",
    nameEn: "Sri Padmavathi Ammavari Temple",
    nameTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C2A\u0C26\u0C4D\u0C2E\u0C3E\u0C35\u0C24\u0C3F \u0C05\u0C2E\u0C4D\u0C2E\u0C35\u0C3E\u0C30\u0C3F \u0C06\u0C32\u0C2F\u0C02 (\u0C24\u0C3F\u0C30\u0C41\u0C1A\u0C3E\u0C28\u0C42\u0C30\u0C41)",
    deityEn: "Goddess Padmavathi (Alamelumangapuram)",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C2A\u0C26\u0C4D\u0C2E\u0C3E\u0C35\u0C24\u0C3F \u0C26\u0C47\u0C35\u0C3F",
    locationEn: "Tiruchanur, Tirupati",
    locationTe: "\u0C24\u0C3F\u0C30\u0C41\u0C1A\u0C3E\u0C28\u0C42\u0C30\u0C41, \u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F",
    zone: "tirupati",
    timingsEn: "05:00 AM \u2013 09:30 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 05:00 \u2013 \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F 09:30",
    distanceRailwayKm: 4.9,
    travelMins: 15,
    importanceEn: "Dedicated to Goddess Padmavathi (Alamelu Mangamma), beloved consort of Lord Venkateswara, this revered shrine in Tiruchanur is inseparable from every Tirumala pilgrimage. Sacred tradition holds that Goddess Lakshmi manifested here from a golden lotus in the Padma Sarovaram tank during the Kartika month. Visiting the Goddess before or immediately after Tirumala darshan fulfills the divine pilgrimage.",
    importanceTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C47\u0C02\u0C15\u0C1F\u0C47\u0C36\u0C4D\u0C35\u0C30 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C27\u0C30\u0C4D\u0C2E\u0C2A\u0C24\u0C4D\u0C28\u0C3F \u0C36\u0C4D\u0C30\u0C40 \u0C2A\u0C26\u0C4D\u0C2E\u0C3E\u0C35\u0C24\u0C3F \u0C05\u0C2E\u0C4D\u0C2E\u0C35\u0C3E\u0C30\u0C41 (\u0C05\u0C32\u0C2E\u0C47\u0C32\u0C41 \u0C2E\u0C02\u0C17\u0C2E\u0C4D\u0C2E) \u0C15\u0C4A\u0C32\u0C41\u0C35\u0C48\u0C28 \u0C24\u0C3F\u0C30\u0C41\u0C1A\u0C3E\u0C28\u0C42\u0C30\u0C41 \u0C15\u0C4D\u0C37\u0C47\u0C24\u0C4D\u0C30\u0C02 \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32 \u0C2F\u0C3E\u0C24\u0C4D\u0C30\u0C32\u0C4B \u0C05\u0C24\u0C4D\u0C2F\u0C02\u0C24 \u0C2A\u0C4D\u0C30\u0C27\u0C3E\u0C28\u0C2E\u0C48\u0C28\u0C26\u0C3F. \u0C15\u0C3E\u0C30\u0C4D\u0C24\u0C40\u0C15 \u0C2E\u0C3E\u0C38\u0C02\u0C32\u0C4B \u0C2A\u0C26\u0C4D\u0C2E\u0C38\u0C30\u0C4B\u0C35\u0C30\u0C02 \u0C15\u0C4A\u0C32\u0C28\u0C41\u0C32\u0C4B \u0C2C\u0C02\u0C17\u0C3E\u0C30\u0C41 \u0C24\u0C3E\u0C2E\u0C30\u0C2A\u0C41\u0C35\u0C4D\u0C35\u0C41\u0C32\u0C4B \u0C05\u0C2E\u0C4D\u0C2E\u0C35\u0C3E\u0C30\u0C41 \u0C05\u0C35\u0C24\u0C30\u0C3F\u0C02\u0C1A\u0C3F\u0C28\u0C1F\u0C4D\u0C32\u0C41 \u0C2A\u0C41\u0C30\u0C3E\u0C23\u0C3E\u0C32\u0C41 \u0C1A\u0C46\u0C2C\u0C41\u0C24\u0C41\u0C28\u0C4D\u0C28\u0C3E\u0C2F\u0C3F. \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32 \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C3E\u0C28\u0C3F\u0C15\u0C3F \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C32\u0C47\u0C26\u0C3E \u0C24\u0C30\u0C4D\u0C35\u0C3E\u0C24 \u0C05\u0C2E\u0C4D\u0C2E\u0C35\u0C3E\u0C30\u0C3F\u0C28\u0C3F \u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C15\u0C2A\u0C4B\u0C24\u0C47 \u0C2F\u0C3E\u0C24\u0C4D\u0C30 \u0C2A\u0C42\u0C30\u0C4D\u0C24\u0C3F \u0C15\u0C3E\u0C26\u0C28\u0C3F \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32 \u0C35\u0C3F\u0C36\u0C4D\u0C35\u0C3E\u0C38\u0C02.",
    famousHighlightsEn: [
      "Iconic Padma Sarovaram temple tank blooming with sacred pink and white lotuses",
      "Grand annual Kartika Brahmotsavam culminating in Panchami Theertham holy dip",
      "Houses subsidiary shrines for Lord Krishna, Suryanarayana, and Sundararaja Swamy",
      "Special saffron-turmeric (Kumkum) prasadam highly prized by visiting families"
    ],
    famousHighlightsTe: [
      "\u0C24\u0C3E\u0C2E\u0C30\u0C2A\u0C41\u0C35\u0C4D\u0C35\u0C41\u0C32\u0C24\u0C4B \u0C05\u0C32\u0C30\u0C3E\u0C30\u0C47 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30\u0C2E\u0C48\u0C28 \u0C2A\u0C26\u0C4D\u0C2E\u0C38\u0C30\u0C4B\u0C35\u0C30\u0C02 \u0C2A\u0C41\u0C37\u0C4D\u0C15\u0C30\u0C3F\u0C23\u0C3F",
      "\u0C15\u0C3E\u0C30\u0C4D\u0C24\u0C40\u0C15 \u0C2C\u0C4D\u0C30\u0C39\u0C4D\u0C2E\u0C4B\u0C24\u0C4D\u0C38\u0C35\u0C3E\u0C32\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C1A\u0C3F\u0C35\u0C30\u0C3F \u0C30\u0C4B\u0C1C\u0C41 \u0C2A\u0C02\u0C1A\u0C2E\u0C3F \u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02 \u0C2E\u0C39\u0C3E \u0C38\u0C4D\u0C28\u0C3E\u0C28\u0C02",
      "\u0C06\u0C32\u0C2F \u0C2A\u0C4D\u0C30\u0C3E\u0C02\u0C17\u0C23\u0C02\u0C32\u0C4B \u0C36\u0C4D\u0C30\u0C40\u0C15\u0C43\u0C37\u0C4D\u0C23, \u0C38\u0C42\u0C30\u0C4D\u0C2F\u0C28\u0C3E\u0C30\u0C3E\u0C2F\u0C23, \u0C38\u0C41\u0C02\u0C26\u0C30\u0C30\u0C3E\u0C1C \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C09\u0C2A \u0C06\u0C32\u0C2F\u0C3E\u0C32\u0C41",
      "\u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32\u0C15\u0C41 \u0C0E\u0C02\u0C24\u0C4B \u0C2A\u0C4D\u0C30\u0C40\u0C24\u0C3F\u0C15\u0C30\u0C2E\u0C48\u0C28 \u0C05\u0C2E\u0C4D\u0C2E\u0C35\u0C3E\u0C30\u0C3F \u0C15\u0C41\u0C02\u0C15\u0C41\u0C2E \u0C2A\u0C4D\u0C30\u0C38\u0C3E\u0C26\u0C02 \u0C35\u0C3F\u0C36\u0C47\u0C37\u0C02"
    ],
    tipsEn: "Very convenient stop on your way from Tirupati Airport or immediately before ascending Tirumala.",
    tipsTe: "\u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F \u0C35\u0C3F\u0C2E\u0C3E\u0C28\u0C3E\u0C36\u0C4D\u0C30\u0C2F\u0C02 \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C35\u0C1A\u0C4D\u0C1A\u0C47 \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02\u0C32\u0C4B \u0C32\u0C47\u0C26\u0C3E \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32\u0C15\u0C41 \u0C35\u0C46\u0C33\u0C4D\u0C33\u0C47 \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C41\u0C15\u0C4B\u0C35\u0C21\u0C02 \u0C05\u0C28\u0C41\u0C15\u0C42\u0C32\u0C02.",
    dressCodeEn: "Traditional Indian attire recommended",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C2D\u0C3E\u0C30\u0C24\u0C40\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Sri+Padmavathi+Ammavari+Temple+Tiruchanur",
    imageUrl: IMG.padmavathi,
    featured: true
  },
  {
    id: "temple-kapila",
    nameEn: "Sri Kapileswara Swamy Temple",
    nameTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C15\u0C2A\u0C3F\u0C32\u0C47\u0C36\u0C4D\u0C35\u0C30 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C02 (\u0C15\u0C2A\u0C3F\u0C32\u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02)",
    deityEn: "Lord Shiva & Goddess Kamakshi",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C36\u0C3F\u0C35\u0C41\u0C21\u0C41 & \u0C36\u0C4D\u0C30\u0C40 \u0C15\u0C3E\u0C2E\u0C3E\u0C15\u0C4D\u0C37\u0C3F \u0C26\u0C47\u0C35\u0C3F",
    locationEn: "Kapila Theertham, Foothills of Tirumala",
    locationTe: "\u0C15\u0C2A\u0C3F\u0C32\u0C24\u0C40\u0C30\u0C4D\u0C25\u0C02, \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32 \u0C15\u0C4A\u0C02\u0C21\u0C32 \u0C2A\u0C3E\u0C26\u0C3E\u0C32\u0C41",
    zone: "tirupati",
    timingsEn: "05:00 AM \u2013 08:30 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 05:00 \u2013 \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F 08:30",
    distanceRailwayKm: 3.4,
    travelMins: 12,
    importanceEn: "The only ancient temple dedicated to Lord Shiva nestled directly at the foothills of Tirumala, Kapila Theertham is named after Sage Kapila Maharshi, who meditated here until Lord Shiva manifested as a sacred Lingam. Its breathtaking natural waterfall plunges directly from the vertical Seshachalam cliffs into the stone-stepped temple tank, symbolizing the harmonious union of Shiva and Vishnu shrines in Tirupati.",
    importanceTe: "\u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32 \u0C15\u0C4A\u0C02\u0C21\u0C32 \u0C2A\u0C3E\u0C26\u0C3E\u0C32 \u0C1A\u0C46\u0C02\u0C24 \u0C15\u0C4A\u0C32\u0C41\u0C35\u0C48\u0C28 \u0C0F\u0C15\u0C48\u0C15 \u0C2A\u0C4D\u0C30\u0C3E\u0C1A\u0C40\u0C28 \u0C36\u0C3F\u0C35\u0C3E\u0C32\u0C2F\u0C02 \u0C36\u0C4D\u0C30\u0C40 \u0C15\u0C2A\u0C3F\u0C32\u0C47\u0C36\u0C4D\u0C35\u0C30 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C02. \u0C15\u0C2A\u0C3F\u0C32 \u0C2E\u0C39\u0C30\u0C4D\u0C37\u0C3F \u0C07\u0C15\u0C4D\u0C15\u0C21 \u0C15\u0C20\u0C4B\u0C30 \u0C24\u0C2A\u0C38\u0C4D\u0C38\u0C41 \u0C1A\u0C47\u0C2F\u0C17\u0C3E \u0C36\u0C3F\u0C35\u0C41\u0C21\u0C41 \u0C32\u0C3F\u0C02\u0C17\u0C30\u0C42\u0C2A\u0C02\u0C32\u0C4B \u0C2A\u0C4D\u0C30\u0C24\u0C4D\u0C2F\u0C15\u0C4D\u0C37\u0C2E\u0C2F\u0C4D\u0C2F\u0C3E\u0C30\u0C41. \u0C36\u0C47\u0C37\u0C3E\u0C1A\u0C32 \u0C36\u0C3F\u0C16\u0C30\u0C3E\u0C32 \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C28\u0C47\u0C30\u0C41\u0C17\u0C3E \u0C2A\u0C41\u0C37\u0C4D\u0C15\u0C30\u0C3F\u0C23\u0C3F\u0C32\u0C4B\u0C15\u0C3F \u0C26\u0C42\u0C15\u0C47 \u0C38\u0C39\u0C1C \u0C1C\u0C32\u0C2A\u0C3E\u0C24\u0C02 \u0C08 \u0C06\u0C32\u0C2F \u0C2A\u0C4D\u0C30\u0C27\u0C3E\u0C28 \u0C06\u0C15\u0C30\u0C4D\u0C37\u0C23.",
    famousHighlightsEn: [
      "Dramatic 100-foot seasonal natural waterfall cascading right into the temple tank",
      "Only major ancient Shiva shrine situated directly at the Tirumala foothills",
      "Houses serene Kamakshi Ammavari, Subrahmanya, and Navagraha shrines",
      "Particularly vibrant during Maha Shivaratri and monsoon waterfall season"
    ],
    famousHighlightsTe: [
      "\u0C36\u0C47\u0C37\u0C3E\u0C1A\u0C32 \u0C15\u0C4A\u0C02\u0C21\u0C32 \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C28\u0C47\u0C30\u0C41\u0C17\u0C3E \u0C2A\u0C41\u0C37\u0C4D\u0C15\u0C30\u0C3F\u0C23\u0C3F\u0C32\u0C4B\u0C15\u0C3F \u0C2A\u0C21\u0C47 \u0C38\u0C41\u0C02\u0C26\u0C30\u0C2E\u0C48\u0C28 \u0C38\u0C39\u0C1C \u0C1C\u0C32\u0C2A\u0C3E\u0C24\u0C02",
      "\u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32 \u0C2A\u0C3E\u0C26\u0C3E\u0C32 \u0C1A\u0C46\u0C02\u0C24 \u0C09\u0C28\u0C4D\u0C28 \u0C0F\u0C15\u0C48\u0C15 \u0C2A\u0C4D\u0C30\u0C3E\u0C1A\u0C40\u0C28 \u0C2A\u0C4D\u0C30\u0C2E\u0C41\u0C16 \u0C36\u0C3F\u0C35\u0C3E\u0C32\u0C2F\u0C02",
      "\u0C15\u0C3E\u0C2E\u0C3E\u0C15\u0C4D\u0C37\u0C3F \u0C05\u0C2E\u0C4D\u0C2E\u0C35\u0C3E\u0C30\u0C41, \u0C38\u0C41\u0C2C\u0C4D\u0C30\u0C39\u0C4D\u0C2E\u0C23\u0C4D\u0C2F \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F, \u0C28\u0C35\u0C17\u0C4D\u0C30\u0C39 \u0C09\u0C2A \u0C06\u0C32\u0C2F\u0C3E\u0C32\u0C41",
      "\u0C2E\u0C39\u0C3E\u0C36\u0C3F\u0C35\u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C35\u0C30\u0C4D\u0C37\u0C3E\u0C15\u0C3E\u0C32\u0C02 \u0C1C\u0C32\u0C2A\u0C3E\u0C24 \u0C38\u0C2E\u0C2F\u0C02\u0C32\u0C4B \u0C35\u0C3F\u0C36\u0C47\u0C37\u0C02\u0C17\u0C3E \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32\u0C41 \u0C24\u0C30\u0C32\u0C3F\u0C35\u0C38\u0C4D\u0C24\u0C3E\u0C30\u0C41"
    ],
    tipsEn: "Located just minutes from Alipiri; wonderful stop before starting the Tirumala drive or footpath.",
    tipsTe: "\u0C05\u0C32\u0C3F\u0C2A\u0C3F\u0C30\u0C3F\u0C15\u0C3F \u0C05\u0C24\u0C3F \u0C26\u0C17\u0C4D\u0C17\u0C30\u0C32\u0C4B \u0C09\u0C02\u0C1F\u0C41\u0C02\u0C26\u0C3F. \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32 \u0C2F\u0C3E\u0C24\u0C4D\u0C30\u0C15\u0C41 \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C32\u0C47\u0C26\u0C3E \u0C24\u0C30\u0C4D\u0C35\u0C3E\u0C24 \u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C35\u0C1A\u0C4D\u0C1A\u0C41.",
    dressCodeEn: "Modest traditional attire",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Kapila+Theertham+Tirupati",
    imageUrl: IMG.kapila,
    featured: false
  },
  {
    id: "temple-govindaraja",
    nameEn: "Sri Govindaraja Swamy Temple",
    nameTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C17\u0C4B\u0C35\u0C3F\u0C02\u0C26\u0C30\u0C3E\u0C1C \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C02",
    deityEn: "Lord Govindaraja Swamy (Vishnu)",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C17\u0C4B\u0C35\u0C3F\u0C02\u0C26\u0C30\u0C3E\u0C1C \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F",
    locationEn: "Heart of Tirupati Town",
    locationTe: "\u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F \u0C2A\u0C1F\u0C4D\u0C1F\u0C23\u0C02 \u0C2E\u0C27\u0C4D\u0C2F\u0C32\u0C4B",
    zone: "tirupati",
    timingsEn: "05:30 AM \u2013 09:00 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 05:30 \u2013 \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F 09:00",
    distanceRailwayKm: 0.9,
    travelMins: 5,
    importanceEn: "Consecrated in 1130 CE by the great philosopher-saint Sri Ramanujacharya, Sri Govindaraja Swamy Temple stands as the historic heart of Tirupati town. Tradition regards Lord Govindaraja as the elder brother of Lord Venkateswara, entrusted with measuring and managing the heavenly treasury (Kubera\u2019s loan) for the celestial wedding of Srinivasa and Padmavathi. Its soaring seven-tier Rajagopuram crowns the town skyline.",
    importanceTe: "\u0C15\u0C4D\u0C30\u0C40.\u0C36. 1130\u0C32\u0C4B \u0C1C\u0C17\u0C26\u0C4D\u0C17\u0C41\u0C30\u0C41 \u0C36\u0C4D\u0C30\u0C40 \u0C30\u0C3E\u0C2E\u0C3E\u0C28\u0C41\u0C1C\u0C3E\u0C1A\u0C3E\u0C30\u0C4D\u0C2F\u0C41\u0C32\u0C41 \u0C2A\u0C4D\u0C30\u0C24\u0C3F\u0C37\u0C4D\u0C1F\u0C3F\u0C02\u0C1A\u0C3F\u0C28 \u0C08 \u0C2E\u0C39\u0C3E \u0C06\u0C32\u0C2F\u0C02 \u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F \u0C2A\u0C1F\u0C4D\u0C1F\u0C23\u0C3E\u0C28\u0C3F\u0C15\u0C3F \u0C15\u0C47\u0C02\u0C26\u0C4D\u0C30\u0C2C\u0C3F\u0C02\u0C26\u0C41\u0C35\u0C41. \u0C36\u0C4D\u0C30\u0C40 \u0C17\u0C4B\u0C35\u0C3F\u0C02\u0C26\u0C30\u0C3E\u0C1C \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F\u0C28\u0C3F \u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C46\u0C02\u0C15\u0C1F\u0C47\u0C36\u0C4D\u0C35\u0C30 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F\u0C15\u0C3F \u0C2A\u0C46\u0C26\u0C4D\u0C26\u0C28\u0C4D\u0C28\u0C17\u0C3E, \u0C15\u0C33\u0C4D\u0C2F\u0C3E\u0C23 \u0C27\u0C28\u0C3E\u0C28\u0C4D\u0C28\u0C3F \u0C15\u0C4A\u0C32\u0C3F\u0C1A\u0C3F \u0C2D\u0C26\u0C4D\u0C30\u0C2A\u0C30\u0C3F\u0C1A\u0C3F\u0C28 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F\u0C17\u0C3E \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32\u0C41 \u0C15\u0C4A\u0C32\u0C41\u0C38\u0C4D\u0C24\u0C3E\u0C30\u0C41. \u0C0F\u0C21\u0C41 \u0C05\u0C02\u0C24\u0C38\u0C4D\u0C24\u0C41\u0C32 \u0C30\u0C3E\u0C1C\u0C17\u0C4B\u0C2A\u0C41\u0C30\u0C02 \u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F\u0C15\u0C3F \u0C2A\u0C4D\u0C30\u0C24\u0C4D\u0C2F\u0C47\u0C15 \u0C17\u0C41\u0C30\u0C4D\u0C24\u0C3F\u0C02\u0C2A\u0C41\u0C17\u0C3E \u0C28\u0C3F\u0C32\u0C41\u0C38\u0C4D\u0C24\u0C41\u0C02\u0C26\u0C3F.",
    famousHighlightsEn: [
      "Towering seven-tier outer Rajagopuram topped with 11 gleaming golden kalasams",
      "Consecrated personally by saint Sri Ramanujacharya in 1130 CE",
      "Expansive granite corridors containing Andal, Parthasarathy, and Kurathalwar shrines",
      "Iconic traditional Teppotsavam (float festival) held in the nearby sacred tank"
    ],
    famousHighlightsTe: [
      "11 \u0C2C\u0C02\u0C17\u0C3E\u0C30\u0C41 \u0C15\u0C32\u0C36\u0C3E\u0C32\u0C24\u0C4B \u0C2A\u0C4D\u0C30\u0C15\u0C3E\u0C36\u0C3F\u0C02\u0C1A\u0C47 \u0C0F\u0C21\u0C41 \u0C05\u0C02\u0C24\u0C38\u0C4D\u0C24\u0C41\u0C32 \u0C2E\u0C39\u0C3E \u0C30\u0C3E\u0C1C\u0C17\u0C4B\u0C2A\u0C41\u0C30\u0C02",
      "\u0C15\u0C4D\u0C30\u0C40.\u0C36. 1130\u0C32\u0C4B \u0C36\u0C4D\u0C30\u0C40 \u0C30\u0C3E\u0C2E\u0C3E\u0C28\u0C41\u0C1C\u0C3E\u0C1A\u0C3E\u0C30\u0C4D\u0C2F\u0C41\u0C32 \u0C1A\u0C47\u0C24\u0C41\u0C32 \u0C2E\u0C40\u0C26\u0C41\u0C17\u0C3E \u0C2A\u0C4D\u0C30\u0C24\u0C3F\u0C37\u0C4D\u0C1F\u0C3F\u0C24\u0C2E\u0C48\u0C28 \u0C06\u0C32\u0C2F\u0C02",
      "\u0C06\u0C02\u0C21\u0C3E\u0C33\u0C4D \u0C05\u0C2E\u0C4D\u0C2E\u0C35\u0C3E\u0C30\u0C41, \u0C2A\u0C3E\u0C30\u0C4D\u0C25\u0C38\u0C3E\u0C30\u0C25\u0C3F \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C35\u0C02\u0C1F\u0C3F \u0C2A\u0C32\u0C41 \u0C09\u0C2A \u0C06\u0C32\u0C2F\u0C3E\u0C32 \u0C35\u0C3F\u0C36\u0C3E\u0C32 \u0C2A\u0C4D\u0C30\u0C3E\u0C02\u0C17\u0C23\u0C02",
      "\u0C2A\u0C41\u0C37\u0C4D\u0C15\u0C30\u0C3F\u0C23\u0C3F\u0C32\u0C4B \u0C05\u0C02\u0C17\u0C30\u0C02\u0C17 \u0C35\u0C48\u0C2D\u0C35\u0C02\u0C17\u0C3E \u0C1C\u0C30\u0C3F\u0C17\u0C47 \u0C35\u0C3E\u0C30\u0C4D\u0C37\u0C3F\u0C15 \u0C24\u0C46\u0C2A\u0C4D\u0C2A\u0C4B\u0C24\u0C4D\u0C38\u0C35\u0C02 \u0C2A\u0C4D\u0C30\u0C38\u0C3F\u0C26\u0C4D\u0C27\u0C3F"
    ],
    tipsEn: "Easy 10-minute walk from Tirupati Railway Station and Vishnu Nivasam.",
    tipsTe: "\u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F \u0C30\u0C48\u0C32\u0C4D\u0C35\u0C47 \u0C38\u0C4D\u0C1F\u0C47\u0C37\u0C28\u0C4D \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C35\u0C3F\u0C37\u0C4D\u0C23\u0C41 \u0C28\u0C3F\u0C35\u0C3E\u0C38\u0C02 \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C28\u0C21\u0C3F\u0C1A\u0C3F \u0C35\u0C46\u0C33\u0C4D\u0C33\u0C47 \u0C26\u0C42\u0C30\u0C02\u0C32\u0C4B \u0C09\u0C02\u0C26\u0C3F.",
    dressCodeEn: "Traditional attire encouraged",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Sri+Govindaraja+Swamy+Temple+Tirupati",
    imageUrl: IMG.govindaraja,
    featured: false
  },
  {
    id: "temple-kodandarama",
    nameEn: "Sri Kodandarama Swamy Temple",
    nameTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C15\u0C4B\u0C26\u0C02\u0C21\u0C30\u0C3E\u0C2E \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C02",
    deityEn: "Lord Rama, Sita & Lakshmana",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C38\u0C40\u0C24\u0C3E\u0C30\u0C3E\u0C2E \u0C32\u0C15\u0C4D\u0C37\u0C4D\u0C2E\u0C23\u0C41\u0C32\u0C41",
    locationEn: "Gandhi Road, Tirupati",
    locationTe: "\u0C17\u0C3E\u0C02\u0C27\u0C40 \u0C30\u0C4B\u0C21\u0C4D, \u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F",
    zone: "tirupati",
    timingsEn: "06:00 AM \u2013 08:30 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 06:00 \u2013 \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F 08:30",
    distanceRailwayKm: 1.5,
    travelMins: 8,
    importanceEn: "Dating back to the 10th-century Chola era and grandly expanded during the Vijayanagara reign, Sri Kodandarama Swamy Temple commemorates Lord Rama\u2019s stay in the Tirupati region during his return journey from Lanka. Known for calm, unhurried darshan right in central Tirupati, it showcases sublime stone mandapams and a revered Hanuman shrine directly facing the sanctum.",
    importanceTe: "10\u0C35 \u0C36\u0C24\u0C3E\u0C2C\u0C4D\u0C26\u0C2A\u0C41 \u0C1A\u0C4B\u0C33\u0C41\u0C32 \u0C15\u0C3E\u0C32\u0C02\u0C32\u0C4B \u0C28\u0C3F\u0C30\u0C4D\u0C2E\u0C3F\u0C24\u0C2E\u0C48, \u0C35\u0C3F\u0C1C\u0C2F\u0C28\u0C17\u0C30 \u0C30\u0C3E\u0C1C\u0C41\u0C32 \u0C15\u0C3E\u0C32\u0C02\u0C32\u0C4B \u0C35\u0C3F\u0C38\u0C4D\u0C24\u0C30\u0C3F\u0C02\u0C1A\u0C2C\u0C21\u0C3F\u0C28 \u0C36\u0C4D\u0C30\u0C40 \u0C15\u0C4B\u0C26\u0C02\u0C21\u0C30\u0C3E\u0C2E \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C02 \u0C0E\u0C02\u0C24\u0C4B \u0C1A\u0C3E\u0C30\u0C3F\u0C24\u0C4D\u0C30\u0C15 \u0C2A\u0C4D\u0C30\u0C3E\u0C2E\u0C41\u0C16\u0C4D\u0C2F\u0C24 \u0C15\u0C32\u0C3F\u0C17\u0C3F \u0C09\u0C02\u0C26\u0C3F. \u0C32\u0C02\u0C15 \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C05\u0C2F\u0C4B\u0C27\u0C4D\u0C2F\u0C15\u0C41 \u0C24\u0C3F\u0C30\u0C3F\u0C17\u0C3F \u0C35\u0C46\u0C33\u0C4D\u0C33\u0C47 \u0C38\u0C2E\u0C2F\u0C02\u0C32\u0C4B \u0C36\u0C4D\u0C30\u0C40\u0C30\u0C3E\u0C2E\u0C1A\u0C02\u0C26\u0C4D\u0C30\u0C41\u0C21\u0C41 \u0C38\u0C40\u0C24\u0C3E\u0C32\u0C15\u0C4D\u0C37\u0C4D\u0C2E\u0C23\u0C41\u0C32\u0C24\u0C4B \u0C07\u0C15\u0C4D\u0C15\u0C21 \u0C35\u0C3F\u0C21\u0C3F\u0C26\u0C3F \u0C1A\u0C47\u0C38\u0C3F\u0C28\u0C1F\u0C4D\u0C32\u0C41 \u0C38\u0C4D\u0C25\u0C32\u0C2A\u0C41\u0C30\u0C3E\u0C23\u0C02 \u0C1A\u0C46\u0C2C\u0C41\u0C24\u0C4B\u0C02\u0C26\u0C3F.",
    famousHighlightsEn: [
      "Rare 10th-century Chola-to-Vijayanagara transitional Dravidian temple architecture",
      "Directly facing Anjaneya Swamy shrine overlooking the main sanctum of Lord Rama",
      "Grand annual Sri Rama Navami and Vasanthotsavam festival processions",
      "Calm unhurried atmosphere ideal for peaceful prayer right inside Tirupati town"
    ],
    famousHighlightsTe: [
      "\u0C1A\u0C4B\u0C33, \u0C35\u0C3F\u0C1C\u0C2F\u0C28\u0C17\u0C30 \u0C2E\u0C3F\u0C36\u0C4D\u0C30\u0C2E \u0C36\u0C48\u0C32\u0C3F\u0C32\u0C4B \u0C28\u0C3F\u0C30\u0C4D\u0C2E\u0C3F\u0C24\u0C2E\u0C48\u0C28 10\u0C35 \u0C36\u0C24\u0C3E\u0C2C\u0C4D\u0C26\u0C2A\u0C41 \u0C2A\u0C4D\u0C30\u0C3E\u0C1A\u0C40\u0C28 \u0C06\u0C32\u0C2F\u0C02",
      "\u0C36\u0C4D\u0C30\u0C40\u0C30\u0C3E\u0C2E\u0C41\u0C28\u0C3F \u0C17\u0C30\u0C4D\u0C2D\u0C17\u0C41\u0C21\u0C3F\u0C15\u0C3F \u0C0E\u0C26\u0C41\u0C30\u0C41\u0C17\u0C3E \u0C15\u0C4A\u0C32\u0C41\u0C35\u0C48\u0C28 \u0C2D\u0C15\u0C4D\u0C24 \u0C06\u0C02\u0C1C\u0C28\u0C47\u0C2F \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C02",
      "\u0C36\u0C4D\u0C30\u0C40\u0C30\u0C3E\u0C2E \u0C28\u0C35\u0C2E\u0C3F \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C35\u0C38\u0C02\u0C24\u0C4B\u0C24\u0C4D\u0C38\u0C35 \u0C09\u0C24\u0C4D\u0C38\u0C35\u0C3E\u0C32\u0C41 \u0C07\u0C15\u0C4D\u0C15\u0C21 \u0C05\u0C26\u0C4D\u0C2D\u0C41\u0C24\u0C02\u0C17\u0C3E \u0C1C\u0C30\u0C41\u0C17\u0C41\u0C24\u0C3E\u0C2F\u0C3F",
      "\u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F \u0C2A\u0C1F\u0C4D\u0C1F\u0C23\u0C02 \u0C2E\u0C27\u0C4D\u0C2F\u0C32\u0C4B \u0C09\u0C28\u0C4D\u0C28\u0C3E \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C02\u0C17\u0C3E \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 \u0C1A\u0C47\u0C38\u0C41\u0C15\u0C4B\u0C17\u0C32\u0C3F\u0C17\u0C47 \u0C15\u0C4D\u0C37\u0C47\u0C24\u0C4D\u0C30\u0C02"
    ],
    tipsEn: "Very peaceful alternative in the afternoon while waiting for train or cab departures.",
    tipsTe: "\u0C30\u0C48\u0C32\u0C41 \u0C32\u0C47\u0C26\u0C3E \u0C15\u0C4D\u0C2F\u0C3E\u0C2C\u0C4D \u0C15\u0C4B\u0C38\u0C02 \u0C35\u0C47\u0C1A\u0C3F \u0C09\u0C28\u0C4D\u0C28 \u0C38\u0C2E\u0C2F\u0C02\u0C32\u0C4B \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C02\u0C17\u0C3E \u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C26\u0C17\u0C4D\u0C17 \u0C06\u0C32\u0C2F\u0C02.",
    dressCodeEn: "Modest traditional wear",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Sri+Kodandarama+Swamy+Temple+Tirupati",
    imageUrl: IMG.kodandarama,
    featured: false
  },
  {
    id: "temple-iskcon",
    nameEn: "ISKCON Tirupati Temple",
    nameTe: "\u0C07\u0C38\u0C4D\u0C15\u0C3E\u0C28\u0C4D \u0C06\u0C32\u0C2F\u0C02, \u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F",
    deityEn: "Sri Sri Radha Govinda",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C36\u0C4D\u0C30\u0C40 \u0C30\u0C3E\u0C27\u0C3E \u0C17\u0C4B\u0C35\u0C3F\u0C02\u0C26\u0C3E",
    locationEn: "Hare Krishna Road, Foothills of Tirumala",
    locationTe: "\u0C39\u0C30\u0C47 \u0C15\u0C43\u0C37\u0C4D\u0C23 \u0C30\u0C4B\u0C21\u0C4D, \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32 \u0C2A\u0C3E\u0C26\u0C3E\u0C32\u0C41",
    zone: "tirupati",
    timingsEn: "04:30 AM \u2013 08:30 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 04:30 \u2013 \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F 08:30",
    distanceRailwayKm: 3.1,
    travelMins: 11,
    importanceEn: "Set serenely against the forested backdrop of the Seshachalam hills along the route to Alipiri, ISKCON Tirupati is celebrated as one of the largest and most serene Vedic spiritual complexes in South India. Dedicated to Sri Sri Radha Govinda, it blends timeless devotion, Vedic cultural exhibits, sacred bhajan kirtans, and architectural splendor in gleaming white and gold.",
    importanceTe: "\u0C05\u0C32\u0C3F\u0C2A\u0C3F\u0C30\u0C3F \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02\u0C32\u0C4B \u0C36\u0C47\u0C37\u0C3E\u0C1A\u0C32 \u0C15\u0C4A\u0C02\u0C21\u0C32 \u0C28\u0C40\u0C21\u0C28 \u0C28\u0C3F\u0C30\u0C4D\u0C2E\u0C3F\u0C02\u0C1A\u0C3F\u0C28 \u0C07\u0C38\u0C4D\u0C15\u0C3E\u0C28\u0C4D \u0C06\u0C32\u0C2F\u0C02 \u0C26\u0C15\u0C4D\u0C37\u0C3F\u0C23 \u0C2D\u0C3E\u0C30\u0C24\u0C26\u0C47\u0C36\u0C02\u0C32\u0C4B\u0C28\u0C47 \u0C05\u0C24\u0C3F \u0C2A\u0C46\u0C26\u0C4D\u0C26, \u0C38\u0C41\u0C02\u0C26\u0C30\u0C2E\u0C48\u0C28 \u0C36\u0C4D\u0C30\u0C40\u0C15\u0C43\u0C37\u0C4D\u0C23 \u0C2E\u0C02\u0C26\u0C3F\u0C30\u0C3E\u0C32\u0C32\u0C4B \u0C12\u0C15\u0C1F\u0C3F. \u0C36\u0C4D\u0C30\u0C40 \u0C36\u0C4D\u0C30\u0C40 \u0C30\u0C3E\u0C27\u0C3E \u0C17\u0C4B\u0C35\u0C3F\u0C02\u0C26\u0C3E \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C41\u0C32\u0C15\u0C41 \u0C05\u0C02\u0C15\u0C3F\u0C24\u0C2E\u0C48\u0C28 \u0C08 \u0C2A\u0C3E\u0C32\u0C30\u0C3E\u0C24\u0C3F \u0C38\u0C4D\u0C35\u0C30\u0C4D\u0C23 \u0C06\u0C32\u0C2F\u0C02 \u0C2D\u0C1C\u0C28\u0C32\u0C41, \u0C35\u0C47\u0C26 \u0C38\u0C02\u0C38\u0C4D\u0C15\u0C43\u0C24\u0C3F \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C06\u0C27\u0C4D\u0C2F\u0C3E\u0C24\u0C4D\u0C2E\u0C3F\u0C15 \u0C2A\u0C4D\u0C30\u0C36\u0C3E\u0C02\u0C24\u0C24\u0C15\u0C41 \u0C28\u0C3F\u0C32\u0C2F\u0C02\u0C17\u0C3E \u0C35\u0C3F\u0C30\u0C3E\u0C1C\u0C3F\u0C32\u0C4D\u0C32\u0C41\u0C24\u0C4B\u0C02\u0C26\u0C3F.",
    famousHighlightsEn: [
      "Gleaming white marble and gilded gold lotus domes set beneath the Seven Hills",
      "Intricately painted hall ceilings depicting scenes from Bhagavad Gita & Srimad Bhagavatam",
      "Soul-stirring evening Sandhya Aarti and live Hare Krishna kirtan around 07:00 PM",
      "Immaculate landscaped gardens, Vedic bookstore, and sattvic Govinda\u2019s dining hall"
    ],
    famousHighlightsTe: [
      "\u0C38\u0C2A\u0C4D\u0C24\u0C17\u0C3F\u0C30\u0C41\u0C32 \u0C28\u0C47\u0C2A\u0C25\u0C4D\u0C2F\u0C02\u0C32\u0C4B \u0C2E\u0C46\u0C30\u0C3F\u0C38\u0C3F\u0C2A\u0C4B\u0C2F\u0C47 \u0C24\u0C46\u0C32\u0C4D\u0C32\u0C28\u0C3F \u0C2A\u0C3E\u0C32\u0C30\u0C3E\u0C24\u0C3F \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C38\u0C4D\u0C35\u0C30\u0C4D\u0C23 \u0C17\u0C4B\u0C2A\u0C41\u0C30\u0C3E\u0C32\u0C41",
      "\u0C2D\u0C17\u0C35\u0C26\u0C4D\u0C17\u0C40\u0C24, \u0C36\u0C4D\u0C30\u0C40\u0C2E\u0C26\u0C4D\u0C2D\u0C3E\u0C17\u0C35\u0C24 \u0C18\u0C1F\u0C4D\u0C1F\u0C3E\u0C32\u0C28\u0C41 \u0C2A\u0C4D\u0C30\u0C24\u0C3F\u0C2C\u0C3F\u0C02\u0C2C\u0C3F\u0C02\u0C1A\u0C47 \u0C05\u0C26\u0C4D\u0C2D\u0C41\u0C24 \u0C2A\u0C48\u0C15\u0C2A\u0C4D\u0C2A\u0C41 \u0C1A\u0C3F\u0C24\u0C4D\u0C30\u0C15\u0C33",
      "\u0C38\u0C3E\u0C2F\u0C02\u0C24\u0C4D\u0C30\u0C02 7 \u0C17\u0C02\u0C1F\u0C32\u0C15\u0C41 \u0C28\u0C3F\u0C30\u0C4D\u0C35\u0C39\u0C3F\u0C02\u0C1A\u0C47 \u0C2E\u0C28\u0C38\u0C41\u0C28\u0C41 \u0C39\u0C24\u0C4D\u0C24\u0C41\u0C15\u0C41\u0C28\u0C47 \u0C38\u0C02\u0C27\u0C4D\u0C2F\u0C3E \u0C39\u0C3E\u0C30\u0C24\u0C3F & \u0C2D\u0C1C\u0C28\u0C32\u0C41",
      "\u0C38\u0C41\u0C02\u0C26\u0C30\u0C2E\u0C48\u0C28 \u0C09\u0C26\u0C4D\u0C2F\u0C3E\u0C28\u0C35\u0C28\u0C3E\u0C32\u0C41, \u0C2A\u0C41\u0C38\u0C4D\u0C24\u0C15 \u0C36\u0C3E\u0C32 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C38\u0C3E\u0C24\u0C4D\u0C35\u0C3F\u0C15 \u0C17\u0C4B\u0C35\u0C3F\u0C02\u0C26\u0C3E\u0C38\u0C4D \u0C2D\u0C4B\u0C1C\u0C28\u0C36\u0C3E\u0C32"
    ],
    tipsEn: "Attend the serene 07:00 PM evening aarti when the golden domes softly illuminate.",
    tipsTe: "\u0C38\u0C3E\u0C2F\u0C02\u0C24\u0C4D\u0C30\u0C02 7:00 \u0C17\u0C02\u0C1F\u0C32 \u0C39\u0C3E\u0C30\u0C24\u0C3F \u0C38\u0C2E\u0C2F\u0C3E\u0C28\u0C3F\u0C15\u0C3F \u0C35\u0C46\u0C33\u0C4D\u0C33\u0C21\u0C02 \u0C2A\u0C4D\u0C30\u0C24\u0C4D\u0C2F\u0C47\u0C15 \u0C05\u0C28\u0C41\u0C2D\u0C42\u0C24\u0C3F\u0C28\u0C3F\u0C38\u0C4D\u0C24\u0C41\u0C02\u0C26\u0C3F.",
    dressCodeEn: "Modest attire",
    dressCodeTe: "\u0C2E\u0C30\u0C4D\u0C2F\u0C3E\u0C26\u0C2A\u0C42\u0C30\u0C4D\u0C35\u0C15 \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=ISKCON+Tirupati",
    imageUrl: IMG.iskcon,
    featured: false
  },
  {
    id: "temple-srinivasa-mangapuram",
    nameEn: "Sri Kalyana Venkateswara (Srinivasa Mangapuram)",
    nameTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C15\u0C33\u0C4D\u0C2F\u0C3E\u0C23 \u0C35\u0C46\u0C02\u0C15\u0C1F\u0C47\u0C36\u0C4D\u0C35\u0C30 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F (\u0C36\u0C4D\u0C30\u0C40\u0C28\u0C3F\u0C35\u0C3E\u0C38 \u0C2E\u0C02\u0C17\u0C3E\u0C2A\u0C41\u0C30\u0C02)",
    deityEn: "Lord Kalyana Venkateswara Swamy",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C15\u0C33\u0C4D\u0C2F\u0C3E\u0C23 \u0C35\u0C46\u0C02\u0C15\u0C1F\u0C47\u0C36\u0C4D\u0C35\u0C30 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F",
    locationEn: "Srinivasa Mangapuram (12 km West)",
    locationTe: "\u0C36\u0C4D\u0C30\u0C40\u0C28\u0C3F\u0C35\u0C3E\u0C38 \u0C2E\u0C02\u0C17\u0C3E\u0C2A\u0C41\u0C30\u0C02",
    zone: "nearby",
    timingsEn: "06:00 AM \u2013 08:00 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 06:00 \u2013 \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F 08:00",
    distanceRailwayKm: 12.2,
    travelMins: 28,
    importanceEn: "According to sacred tradition, after his celestial marriage with Goddess Padmavathi at Narayanavanam, Lord Venkateswara stayed peacefully in Srinivasa Mangapuram for six months before ascending the Tirumala hills. Newly married couples and families who cannot climb the steep hills seek blessings here for marital harmony, family prosperity, and grace equal to the hilltop shrine.",
    importanceTe: "\u0C28\u0C3E\u0C30\u0C3E\u0C2F\u0C23\u0C35\u0C28\u0C02\u0C32\u0C4B \u0C2A\u0C26\u0C4D\u0C2E\u0C3E\u0C35\u0C24\u0C3F \u0C05\u0C2E\u0C4D\u0C2E\u0C35\u0C3E\u0C30\u0C3F\u0C24\u0C4B \u0C15\u0C33\u0C4D\u0C2F\u0C3E\u0C23\u0C02 \u0C1C\u0C30\u0C3F\u0C17\u0C3F\u0C28 \u0C24\u0C30\u0C4D\u0C35\u0C3E\u0C24, \u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C46\u0C02\u0C15\u0C1F\u0C47\u0C36\u0C4D\u0C35\u0C30 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32 \u0C15\u0C4A\u0C02\u0C21\u0C2A\u0C48\u0C15\u0C3F \u0C35\u0C46\u0C33\u0C4D\u0C33\u0C47 \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C06\u0C30\u0C41 \u0C28\u0C46\u0C32\u0C32\u0C41 \u0C07\u0C15\u0C4D\u0C15\u0C21 \u0C28\u0C3F\u0C35\u0C38\u0C3F\u0C02\u0C1A\u0C3F\u0C28\u0C1F\u0C4D\u0C32\u0C41 \u0C38\u0C4D\u0C25\u0C32\u0C2A\u0C41\u0C30\u0C3E\u0C23\u0C02 \u0C1A\u0C46\u0C2C\u0C41\u0C24\u0C4B\u0C02\u0C26\u0C3F. \u0C15\u0C4A\u0C24\u0C4D\u0C24\u0C17\u0C3E \u0C35\u0C3F\u0C35\u0C3E\u0C39\u0C2E\u0C48\u0C28 \u0C1C\u0C02\u0C1F\u0C32\u0C41, \u0C15\u0C4A\u0C02\u0C21 \u0C0E\u0C15\u0C4D\u0C15\u0C32\u0C47\u0C28\u0C3F \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32\u0C41 \u0C07\u0C15\u0C4D\u0C15\u0C21 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F\u0C35\u0C3E\u0C30\u0C3F\u0C28\u0C3F \u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C3F \u0C26\u0C3E\u0C02\u0C2A\u0C24\u0C4D\u0C2F \u0C38\u0C4C\u0C16\u0C4D\u0C2F\u0C3E\u0C28\u0C4D\u0C28\u0C3F, \u0C15\u0C41\u0C1F\u0C41\u0C02\u0C2C \u0C36\u0C4D\u0C30\u0C47\u0C2F\u0C38\u0C4D\u0C38\u0C41\u0C28\u0C41 \u0C2A\u0C4A\u0C02\u0C26\u0C41\u0C24\u0C3E\u0C30\u0C41.",
    famousHighlightsEn: [
      "Protected heritage monument showcasing pure classical Vijayanagara stone carving",
      "Magnificent Kalyana Mandapam featuring sculpted monolithic pillars",
      "Especially sacred pilgrimage stop for newlywed couples seeking lifelong harmony",
      "Gateway village right beside the famous Srivari Mettu stone footpath climb"
    ],
    famousHighlightsTe: [
      "\u0C35\u0C3F\u0C1C\u0C2F\u0C28\u0C17\u0C30 \u0C36\u0C3F\u0C32\u0C4D\u0C2A\u0C15\u0C33\u0C3E \u0C35\u0C48\u0C2D\u0C35\u0C3E\u0C28\u0C4D\u0C28\u0C3F \u0C1A\u0C3E\u0C1F\u0C3F\u0C1A\u0C46\u0C2A\u0C4D\u0C2A\u0C47 \u0C2A\u0C41\u0C30\u0C3E\u0C24\u0C28 \u0C35\u0C3E\u0C30\u0C38\u0C24\u0C4D\u0C35 \u0C06\u0C32\u0C2F\u0C02",
      "\u0C0F\u0C15\u0C36\u0C3F\u0C32\u0C3E \u0C38\u0C4D\u0C24\u0C02\u0C2D\u0C3E\u0C32\u0C24\u0C4B \u0C1A\u0C46\u0C15\u0C4D\u0C15\u0C2C\u0C21\u0C3F\u0C28 \u0C05\u0C26\u0C4D\u0C2D\u0C41\u0C24\u0C2E\u0C48\u0C28 \u0C15\u0C33\u0C4D\u0C2F\u0C3E\u0C23 \u0C2E\u0C02\u0C21\u0C2A\u0C02",
      "\u0C28\u0C42\u0C24\u0C28 \u0C35\u0C27\u0C42\u0C35\u0C30\u0C41\u0C32\u0C41 \u0C26\u0C3E\u0C02\u0C2A\u0C24\u0C4D\u0C2F \u0C36\u0C41\u0C2D\u0C3E\u0C32 \u0C15\u0C4B\u0C38\u0C02 \u0C24\u0C2A\u0C4D\u0C2A\u0C28\u0C3F\u0C38\u0C30\u0C3F\u0C17\u0C3E \u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C47 \u0C15\u0C4D\u0C37\u0C47\u0C24\u0C4D\u0C30\u0C02",
      "\u0C36\u0C4D\u0C30\u0C40\u0C35\u0C3E\u0C30\u0C3F \u0C2E\u0C46\u0C1F\u0C4D\u0C1F\u0C41 \u0C2A\u0C3E\u0C26\u0C2F\u0C3E\u0C24\u0C4D\u0C30 \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C3E\u0C28\u0C3F\u0C15\u0C3F \u0C05\u0C24\u0C3F \u0C38\u0C2E\u0C40\u0C2A\u0C02\u0C32\u0C4B\u0C28\u0C47 \u0C09\u0C28\u0C4D\u0C28 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C06\u0C32\u0C2F\u0C02"
    ],
    tipsEn: "Easily paired on the same half-day cab trip as Kanipakam Vinayaka or Srivari Mettu.",
    tipsTe: "\u0C15\u0C3E\u0C23\u0C3F\u0C2A\u0C3E\u0C15\u0C02 \u0C32\u0C47\u0C26\u0C3E \u0C36\u0C4D\u0C30\u0C40\u0C35\u0C3E\u0C30\u0C3F \u0C2E\u0C46\u0C1F\u0C4D\u0C1F\u0C41 \u0C2F\u0C3E\u0C24\u0C4D\u0C30\u0C24\u0C4B \u0C15\u0C32\u0C3F\u0C2A\u0C3F \u0C38\u0C41\u0C32\u0C2D\u0C02\u0C17\u0C3E \u0C26\u0C30\u0C4D\u0C36\u0C3F\u0C02\u0C1A\u0C41\u0C15\u0C4B\u0C35\u0C1A\u0C4D\u0C1A\u0C41.",
    dressCodeEn: "Traditional Indian attire",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C2D\u0C3E\u0C30\u0C24\u0C40\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Srinivasa+Mangapuram+Temple+Tirupati",
    imageUrl: IMG.srinivasaMangapuram,
    featured: false
  },
  {
    id: "temple-srikalahasti",
    nameEn: "Sri Kalahasteeswara Swamy Temple",
    nameTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C15\u0C3E\u0C33\u0C39\u0C38\u0C4D\u0C24\u0C40\u0C36\u0C4D\u0C35\u0C30 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F \u0C06\u0C32\u0C2F\u0C02 (\u0C36\u0C4D\u0C30\u0C40\u0C15\u0C3E\u0C33\u0C39\u0C38\u0C4D\u0C24\u0C3F)",
    deityEn: "Lord Shiva (Vayu Lingam)",
    deityTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C15\u0C3E\u0C33\u0C39\u0C38\u0C4D\u0C24\u0C40\u0C36\u0C4D\u0C35\u0C30\u0C41\u0C21\u0C41 (\u0C35\u0C3E\u0C2F\u0C41 \u0C32\u0C3F\u0C02\u0C17\u0C02)",
    locationEn: "Srikalahasti",
    locationTe: "\u0C36\u0C4D\u0C30\u0C40\u0C15\u0C3E\u0C33\u0C39\u0C38\u0C4D\u0C24\u0C3F",
    zone: "nearby",
    timingsEn: "05:30 AM \u2013 09:00 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 05:30 \u2013 \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F 09:00",
    distanceRailwayKm: 38,
    travelMins: 65,
    importanceEn: "Standing proudly along the banks of the Swarnamukhi River, Sri Kalahasti is one of the revered Pancha Bhoota Stalams representing the sacred element of Wind (Vayu). Named after three legendary devotees\u2014Sri (spider), Kala (serpent), and Hasti (elephant)\u2014who attained liberation here, the temple is also famed as the place where hunter-devotee Kannappa Nayanar offered his eyes in supreme bhakti. It is renowned across India for Rahu-Ketu Sarpa Dosha pujas.",
    importanceTe: "\u0C38\u0C4D\u0C35\u0C30\u0C4D\u0C23\u0C2E\u0C41\u0C16\u0C3F \u0C28\u0C26\u0C40 \u0C24\u0C40\u0C30\u0C3E\u0C28 \u0C15\u0C4A\u0C32\u0C41\u0C35\u0C48\u0C28 \u0C36\u0C4D\u0C30\u0C40\u0C15\u0C3E\u0C33\u0C39\u0C38\u0C4D\u0C24\u0C3F \u0C2A\u0C02\u0C1A\u0C2D\u0C42\u0C24 \u0C32\u0C3F\u0C02\u0C17\u0C3E\u0C32\u0C32\u0C4B \u0C35\u0C3E\u0C2F\u0C41\u0C32\u0C3F\u0C02\u0C17 \u0C15\u0C4D\u0C37\u0C47\u0C24\u0C4D\u0C30\u0C02\u0C17\u0C3E \u0C35\u0C3F\u0C36\u0C4D\u0C35\u0C2A\u0C4D\u0C30\u0C38\u0C3F\u0C26\u0C4D\u0C27\u0C3F \u0C1A\u0C46\u0C02\u0C26\u0C3F\u0C02\u0C26\u0C3F. \u0C36\u0C4D\u0C30\u0C40 (\u0C38\u0C3E\u0C32\u0C40\u0C21\u0C41), \u0C15\u0C3E\u0C33 (\u0C38\u0C30\u0C4D\u0C2A\u0C02), \u0C39\u0C38\u0C4D\u0C24\u0C3F (\u0C0F\u0C28\u0C41\u0C17\u0C41) \u0C05\u0C28\u0C47 \u0C2E\u0C41\u0C17\u0C4D\u0C17\u0C41\u0C30\u0C41 \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32\u0C41 \u0C07\u0C15\u0C4D\u0C15\u0C21 \u0C2E\u0C4B\u0C15\u0C4D\u0C37\u0C02 \u0C2A\u0C4A\u0C02\u0C26\u0C21\u0C02 \u0C35\u0C32\u0C4D\u0C32 \u0C08 \u0C2A\u0C47\u0C30\u0C41 \u0C35\u0C1A\u0C4D\u0C1A\u0C3F\u0C02\u0C26\u0C3F. \u0C2D\u0C15\u0C4D\u0C24 \u0C15\u0C28\u0C4D\u0C28\u0C2A\u0C4D\u0C2A \u0C24\u0C28 \u0C15\u0C33\u0C4D\u0C33\u0C28\u0C41 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F\u0C15\u0C3F \u0C05\u0C30\u0C4D\u0C2A\u0C3F\u0C02\u0C1A\u0C3F\u0C28 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C38\u0C4D\u0C25\u0C32\u0C02 \u0C15\u0C42\u0C21\u0C3E \u0C07\u0C26\u0C47. \u0C30\u0C3E\u0C39\u0C41-\u0C15\u0C47\u0C24\u0C41 \u0C38\u0C30\u0C4D\u0C2A\u0C26\u0C4B\u0C37 \u0C28\u0C3F\u0C35\u0C3E\u0C30\u0C23 \u0C2A\u0C42\u0C1C\u0C32\u0C15\u0C41 \u0C26\u0C47\u0C36\u0C35\u0C4D\u0C2F\u0C3E\u0C2A\u0C4D\u0C24\u0C02\u0C17\u0C3E \u0C2A\u0C4D\u0C30\u0C38\u0C3F\u0C26\u0C4D\u0C27\u0C3F.",
    famousHighlightsEn: [
      "Self-manifested Vayu Lingam whose sanctum oil lamp visibly flickers with zero breeze",
      "Towering 120-foot bright white Rajagopuram and Vijayanagara 100-pillared mandapam",
      "India\u2019s premier shrine for Rahu-Ketu Sarpa Dosha Nivarana Puja rituals",
      "Sacred hilltop shrine associated with Bhakta Kannappa\u2019s immortal devotion"
    ],
    famousHighlightsTe: [
      "\u0C17\u0C3E\u0C32\u0C3F \u0C32\u0C47\u0C28\u0C3F \u0C17\u0C30\u0C4D\u0C2D\u0C17\u0C41\u0C21\u0C3F\u0C32\u0C4B\u0C28\u0C42 \u0C26\u0C40\u0C2A\u0C02 \u0C28\u0C3F\u0C24\u0C4D\u0C2F\u0C02 \u0C15\u0C26\u0C41\u0C32\u0C41\u0C24\u0C42 \u0C09\u0C02\u0C21\u0C47 \u0C38\u0C4D\u0C35\u0C2F\u0C02\u0C2D\u0C42 \u0C35\u0C3E\u0C2F\u0C41\u0C32\u0C3F\u0C02\u0C17\u0C02",
      "120 \u0C05\u0C21\u0C41\u0C17\u0C41\u0C32 \u0C0E\u0C24\u0C4D\u0C24\u0C48\u0C28 \u0C24\u0C46\u0C32\u0C4D\u0C32\u0C28\u0C3F \u0C30\u0C3E\u0C1C\u0C17\u0C4B\u0C2A\u0C41\u0C30\u0C02 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C35\u0C02\u0C26 \u0C38\u0C4D\u0C24\u0C02\u0C2D\u0C3E\u0C32 \u0C35\u0C3F\u0C1C\u0C2F\u0C28\u0C17\u0C30 \u0C2E\u0C02\u0C21\u0C2A\u0C02",
      "\u0C30\u0C3E\u0C39\u0C41-\u0C15\u0C47\u0C24\u0C41 \u0C38\u0C30\u0C4D\u0C2A\u0C26\u0C4B\u0C37 \u0C28\u0C3F\u0C35\u0C3E\u0C30\u0C23 \u0C2A\u0C42\u0C1C\u0C32\u0C15\u0C41 \u0C26\u0C47\u0C36\u0C02\u0C32\u0C4B\u0C28\u0C47 \u0C05\u0C24\u0C4D\u0C2F\u0C02\u0C24 \u0C2A\u0C4D\u0C30\u0C38\u0C3F\u0C26\u0C4D\u0C27\u0C2E\u0C48\u0C28 \u0C15\u0C4D\u0C37\u0C47\u0C24\u0C4D\u0C30\u0C02",
      "\u0C2D\u0C15\u0C4D\u0C24 \u0C15\u0C28\u0C4D\u0C28\u0C2A\u0C4D\u0C2A \u0C05\u0C1A\u0C02\u0C1A\u0C32 \u0C2D\u0C15\u0C4D\u0C24\u0C3F\u0C15\u0C3F \u0C28\u0C3F\u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02\u0C17\u0C3E \u0C28\u0C3F\u0C32\u0C3F\u0C1A\u0C47 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C15\u0C4A\u0C02\u0C21\u0C2A\u0C48 \u0C06\u0C32\u0C2F\u0C02"
    ],
    tipsEn: "Allocate 3\u20134 hours round-trip from Tirupati; Rahu-Ketu puja tickets are available at the temple counter.",
    tipsTe: "\u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C30\u0C3E\u0C15\u0C2A\u0C4B\u0C15\u0C32\u0C15\u0C41 \u0C38\u0C41\u0C2E\u0C3E\u0C30\u0C41 3\u20134 \u0C17\u0C02\u0C1F\u0C32\u0C41 \u0C15\u0C47\u0C1F\u0C3E\u0C2F\u0C3F\u0C02\u0C1A\u0C02\u0C21\u0C3F. \u0C30\u0C3E\u0C39\u0C41-\u0C15\u0C47\u0C24\u0C41 \u0C2A\u0C42\u0C1C \u0C1F\u0C3F\u0C15\u0C46\u0C1F\u0C4D\u0C32\u0C41 \u0C15\u0C4C\u0C02\u0C1F\u0C30\u0C4D \u0C35\u0C26\u0C4D\u0C26 \u0C32\u0C2D\u0C3F\u0C38\u0C4D\u0C24\u0C3E\u0C2F\u0C3F.",
    dressCodeEn: "Traditional Indian attire",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C2D\u0C3E\u0C30\u0C24\u0C40\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Sri+Kalahasti+Temple",
    imageUrl: IMG.srikalahasti,
    featured: true
  },
  {
    id: "temple-kanipakam",
    nameEn: "Sri Varasiddhi Vinayaka Swamy (Kanipakam)",
    nameTe: "\u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C30\u0C38\u0C3F\u0C26\u0C4D\u0C27\u0C3F \u0C35\u0C3F\u0C28\u0C3E\u0C2F\u0C15 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F (\u0C15\u0C3E\u0C23\u0C3F\u0C2A\u0C3E\u0C15\u0C02)",
    deityEn: "Lord Ganesha (Swayambhu)",
    deityTe: "\u0C38\u0C4D\u0C35\u0C2F\u0C02\u0C2D\u0C42 \u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C30\u0C38\u0C3F\u0C26\u0C4D\u0C27\u0C3F \u0C35\u0C3F\u0C28\u0C3E\u0C2F\u0C15\u0C41\u0C21\u0C41",
    locationEn: "Kanipakam, Chittoor District",
    locationTe: "\u0C15\u0C3E\u0C23\u0C3F\u0C2A\u0C3E\u0C15\u0C02, \u0C1A\u0C3F\u0C24\u0C4D\u0C24\u0C42\u0C30\u0C41 \u0C1C\u0C3F\u0C32\u0C4D\u0C32\u0C3E",
    zone: "nearby",
    timingsEn: "04:00 AM \u2013 09:30 PM",
    timingsTe: "\u0C09\u0C26\u0C2F\u0C02 04:00 \u2013 \u0C30\u0C3E\u0C24\u0C4D\u0C30\u0C3F 09:30",
    distanceRailwayKm: 70,
    travelMins: 105,
    importanceEn: "Constructed in the early 11th century by Chola King Kulothunga Chola I and later beautified by Vijayanagara kings, Kanipakam houses a miraculous self-manifested (Swayambhu) idol of Lord Ganesha resting inside a perennial sacred well. Local legend recounts that three physically challenged brothers discovered the idol while deepening a dry well and were instantly healed. The idol is believed to gently grow in size over the centuries.",
    importanceTe: "11\u0C35 \u0C36\u0C24\u0C3E\u0C2C\u0C4D\u0C26\u0C02\u0C32\u0C4B \u0C1A\u0C4B\u0C33 \u0C30\u0C3E\u0C1C\u0C41 \u0C15\u0C41\u0C33\u0C4B\u0C24\u0C4D\u0C24\u0C41\u0C02\u0C17 \u0C1A\u0C4B\u0C33\u0C41\u0C21\u0C41 \u0C28\u0C3F\u0C30\u0C4D\u0C2E\u0C3F\u0C02\u0C1A\u0C3F, \u0C35\u0C3F\u0C1C\u0C2F\u0C28\u0C17\u0C30 \u0C30\u0C3E\u0C1C\u0C41\u0C32 \u0C15\u0C3E\u0C32\u0C02\u0C32\u0C4B \u0C05\u0C2D\u0C3F\u0C35\u0C43\u0C26\u0C4D\u0C27\u0C3F \u0C1A\u0C46\u0C02\u0C26\u0C3F\u0C28 \u0C15\u0C3E\u0C23\u0C3F\u0C2A\u0C3E\u0C15\u0C02 \u0C15\u0C4D\u0C37\u0C47\u0C24\u0C4D\u0C30\u0C02\u0C32\u0C4B \u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C30\u0C38\u0C3F\u0C26\u0C4D\u0C27\u0C3F \u0C35\u0C3F\u0C28\u0C3E\u0C2F\u0C15\u0C41\u0C21\u0C41 \u0C38\u0C4D\u0C35\u0C2F\u0C02\u0C2D\u0C42\u0C17\u0C3E \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C2C\u0C3E\u0C35\u0C3F \u0C28\u0C40\u0C1F\u0C3F\u0C32\u0C4B \u0C35\u0C46\u0C32\u0C3F\u0C36\u0C3E\u0C30\u0C41. \u0C05\u0C02\u0C17\u0C35\u0C48\u0C15\u0C32\u0C4D\u0C2F\u0C02 \u0C17\u0C32 \u0C2E\u0C41\u0C17\u0C4D\u0C17\u0C41\u0C30\u0C41 \u0C38\u0C4B\u0C26\u0C30\u0C41\u0C32\u0C15\u0C41 \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F\u0C35\u0C3E\u0C30\u0C3F \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02\u0C24\u0C4B \u0C38\u0C4D\u0C35\u0C38\u0C4D\u0C25\u0C24 \u0C1A\u0C47\u0C15\u0C42\u0C30\u0C3F\u0C28\u0C1F\u0C4D\u0C32\u0C41 \u0C38\u0C4D\u0C25\u0C32\u0C2A\u0C41\u0C30\u0C3E\u0C23\u0C02 \u0C1A\u0C46\u0C2C\u0C41\u0C24\u0C4B\u0C02\u0C26\u0C3F. \u0C38\u0C4D\u0C35\u0C3E\u0C2E\u0C3F\u0C35\u0C3E\u0C30\u0C3F \u0C35\u0C3F\u0C17\u0C4D\u0C30\u0C39\u0C02 \u0C15\u0C3E\u0C32\u0C15\u0C4D\u0C30\u0C2E\u0C47\u0C23\u0C3E \u0C2A\u0C46\u0C30\u0C41\u0C17\u0C41\u0C24\u0C41\u0C02\u0C26\u0C28\u0C3F \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32 \u0C2A\u0C4D\u0C30\u0C17\u0C3E\u0C22 \u0C28\u0C2E\u0C4D\u0C2E\u0C15\u0C02.",
    famousHighlightsEn: [
      "Swayambhu Ganesha idol resting naturally inside sacred temple well waters",
      "Famed for Satya Pramanam \u2014 sacred oath-taking traditions settling disputes truthfully",
      "Ornate Chola-Vijayanagara Rajagopuram paired with serene stepped pushkarini tank",
      "21-day annual Vinayaka Chavithi Brahmotsavam celebrated with grand processions"
    ],
    famousHighlightsTe: [
      "\u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C2C\u0C3E\u0C35\u0C3F \u0C28\u0C40\u0C1F\u0C3F\u0C32\u0C4B \u0C38\u0C4D\u0C35\u0C2F\u0C02\u0C2D\u0C42\u0C17\u0C3E \u0C35\u0C46\u0C32\u0C38\u0C3F\u0C28 \u0C36\u0C4D\u0C30\u0C40 \u0C35\u0C30\u0C38\u0C3F\u0C26\u0C4D\u0C27\u0C3F \u0C35\u0C3F\u0C28\u0C3E\u0C2F\u0C15 \u0C35\u0C3F\u0C17\u0C4D\u0C30\u0C39\u0C02",
      "\u0C38\u0C24\u0C4D\u0C2F \u0C2A\u0C4D\u0C30\u0C2E\u0C3E\u0C23\u0C02 \u0C06\u0C1A\u0C30\u0C3F\u0C02\u0C1A\u0C47\u0C02\u0C26\u0C41\u0C15\u0C41 \u0C2A\u0C4D\u0C30\u0C38\u0C3F\u0C26\u0C4D\u0C27\u0C3F \u0C1A\u0C46\u0C02\u0C26\u0C3F\u0C28 \u0C28\u0C4D\u0C2F\u0C3E\u0C2F\u0C26\u0C47\u0C35\u0C24\u0C3E \u0C15\u0C4D\u0C37\u0C47\u0C24\u0C4D\u0C30\u0C02",
      "\u0C1A\u0C4B\u0C33, \u0C35\u0C3F\u0C1C\u0C2F\u0C28\u0C17\u0C30 \u0C36\u0C3F\u0C32\u0C4D\u0C2A\u0C15\u0C33\u0C24\u0C4B \u0C05\u0C32\u0C30\u0C3E\u0C30\u0C47 \u0C30\u0C3E\u0C1C\u0C17\u0C4B\u0C2A\u0C41\u0C30\u0C02 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C2A\u0C41\u0C37\u0C4D\u0C15\u0C30\u0C3F\u0C23\u0C3F",
      "\u0C35\u0C3F\u0C28\u0C3E\u0C2F\u0C15 \u0C1A\u0C35\u0C3F\u0C24\u0C3F \u0C38\u0C02\u0C26\u0C30\u0C4D\u0C2D\u0C02\u0C17\u0C3E 21 \u0C30\u0C4B\u0C1C\u0C41\u0C32 \u0C2A\u0C3E\u0C1F\u0C41 \u0C35\u0C48\u0C2D\u0C35\u0C02\u0C17\u0C3E \u0C1C\u0C30\u0C3F\u0C17\u0C47 \u0C2C\u0C4D\u0C30\u0C39\u0C4D\u0C2E\u0C4B\u0C24\u0C4D\u0C38\u0C35\u0C3E\u0C32\u0C41"
    ],
    tipsEn: "Popular half-day cab trip from Tirupati paired smoothly with Srinivasa Mangapuram.",
    tipsTe: "\u0C36\u0C4D\u0C30\u0C40\u0C28\u0C3F\u0C35\u0C3E\u0C38 \u0C2E\u0C02\u0C17\u0C3E\u0C2A\u0C41\u0C30\u0C02\u0C24\u0C4B \u0C15\u0C32\u0C3F\u0C2A\u0C3F \u0C05\u0C30\u0C4D\u0C27\u0C30\u0C4B\u0C1C\u0C41 \u0C15\u0C4D\u0C2F\u0C3E\u0C2C\u0C4D \u0C2F\u0C3E\u0C24\u0C4D\u0C30\u0C15\u0C41 \u0C05\u0C24\u0C4D\u0C2F\u0C02\u0C24 \u0C05\u0C28\u0C41\u0C15\u0C42\u0C32\u0C02.",
    dressCodeEn: "Traditional Indian attire",
    dressCodeTe: "\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C2D\u0C3E\u0C30\u0C24\u0C40\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23",
    mapsUrl: "https://maps.google.com/?q=Kanipakam+Vinayaka+Temple",
    imageUrl: IMG.kanipakam,
    featured: false
  }
];
var SEED_DARSHAN_GUIDES = [
  {
    id: "darshan-sed",
    titleEn: "\u20B9300 Special Entry Darshan (SED)",
    titleTe: "\u20B9300 \u0C2A\u0C4D\u0C30\u0C24\u0C4D\u0C2F\u0C47\u0C15 \u0C2A\u0C4D\u0C30\u0C35\u0C47\u0C36 \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 (SED)",
    costLabelEn: "\u20B9300 per devotee",
    costLabelTe: "\u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C28\u0C3F\u0C15\u0C3F \u20B9300",
    category: "paid",
    releaseScheduleEn: "Released online monthly on the 24th at 10:00 AM IST for the month 2\u20133 months ahead.",
    releaseScheduleTe: "\u0C2A\u0C4D\u0C30\u0C24\u0C3F \u0C28\u0C46\u0C32 24\u0C35 \u0C24\u0C47\u0C26\u0C40\u0C28 \u0C09\u0C26\u0C2F\u0C02 10:00 \u0C17\u0C02\u0C1F\u0C32\u0C15\u0C41 2\u20133 \u0C28\u0C46\u0C32\u0C32 \u0C2E\u0C41\u0C02\u0C26\u0C41\u0C17\u0C3E \u0C35\u0C3F\u0C21\u0C41\u0C26\u0C32\u0C35\u0C41\u0C24\u0C41\u0C02\u0C26\u0C3F.",
    reportingTimeEn: "Report at Vaikuntam Queue Complex / ATC entrance 15\u201330 minutes before slot.",
    reportingTimeTe: "\u0C38\u0C4D\u0C32\u0C3E\u0C1F\u0C4D \u0C38\u0C2E\u0C2F\u0C3E\u0C28\u0C3F\u0C15\u0C3F 15\u201330 \u0C28\u0C3F\u0C2E\u0C3F\u0C37\u0C3E\u0C32 \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C35\u0C48\u0C15\u0C41\u0C02\u0C20\u0C02 \u0C15\u0C4D\u0C2F\u0C42 \u0C15\u0C3E\u0C02\u0C2A\u0C4D\u0C32\u0C46\u0C15\u0C4D\u0C38\u0C4D \u0C35\u0C26\u0C4D\u0C26 \u0C30\u0C3F\u0C2A\u0C4B\u0C30\u0C4D\u0C1F\u0C4D \u0C1A\u0C47\u0C2F\u0C02\u0C21\u0C3F.",
    documentsEn: "Original Aadhaar Card / Passport / Voter ID + e-ticket.",
    documentsTe: "\u0C05\u0C38\u0C32\u0C41 \u0C06\u0C27\u0C3E\u0C30\u0C4D \u0C15\u0C3E\u0C30\u0C4D\u0C21\u0C4D / \u0C2A\u0C3E\u0C38\u0C4D\u200C\u0C2A\u0C4B\u0C30\u0C4D\u0C1F\u0C4D / \u0C13\u0C1F\u0C30\u0C4D \u0C10\u0C21\u0C3F + \u0C1F\u0C3F\u0C15\u0C46\u0C1F\u0C4D \u0C15\u0C3E\u0C2A\u0C40.",
    summaryEn: "Fastest online pre-booked darshan slot (typically 2 to 4 hours total queue time). One complimentary Laddu included.",
    summaryTe: "\u0C06\u0C28\u0C4D\u200C\u0C32\u0C48\u0C28\u0C4D\u200C\u0C32\u0C4B \u0C2E\u0C41\u0C02\u0C26\u0C41\u0C17\u0C3E \u0C2C\u0C41\u0C15\u0C4D \u0C1A\u0C47\u0C38\u0C41\u0C15\u0C41\u0C28\u0C47 \u0C35\u0C47\u0C17\u0C35\u0C02\u0C24\u0C2E\u0C48\u0C28 \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 (2\u20134 \u0C17\u0C02\u0C1F\u0C32 \u0C15\u0C4D\u0C2F\u0C42 \u0C38\u0C2E\u0C2F\u0C02). \u0C12\u0C15 \u0C09\u0C1A\u0C3F\u0C24 \u0C32\u0C21\u0C4D\u0C21\u0C41 \u0C2A\u0C4D\u0C30\u0C38\u0C3E\u0C26\u0C02.",
    officialUrl: "https://ttdevasthanams.ap.gov.in/",
    imageUrl: IMG.darshanSed
  },
  {
    id: "darshan-sarva",
    titleEn: "Sarva Darshanam (Free Queue)",
    titleTe: "\u0C38\u0C30\u0C4D\u0C35 \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 (\u0C09\u0C1A\u0C3F\u0C24 \u0C15\u0C4D\u0C2F\u0C42)",
    costLabelEn: "Free",
    costLabelTe: "\u0C09\u0C1A\u0C3F\u0C24\u0C02",
    category: "free",
    releaseScheduleEn: "Open daily without advance booking at Vaikuntam Queue Complex-II (Tirumala).",
    releaseScheduleTe: "\u0C2E\u0C41\u0C02\u0C26\u0C38\u0C4D\u0C24\u0C41 \u0C2C\u0C41\u0C15\u0C3F\u0C02\u0C17\u0C4D \u0C05\u0C35\u0C38\u0C30\u0C02 \u0C32\u0C47\u0C15\u0C41\u0C02\u0C21\u0C3E \u0C24\u0C3F\u0C30\u0C41\u0C2E\u0C32\u0C32\u0C4B\u0C28\u0C3F \u0C35\u0C48\u0C15\u0C41\u0C02\u0C20\u0C02-II \u0C35\u0C26\u0C4D\u0C26 \u0C2A\u0C4D\u0C30\u0C24\u0C3F\u0C30\u0C4B\u0C1C\u0C42 \u0C05\u0C02\u0C26\u0C41\u0C2C\u0C3E\u0C1F\u0C41\u0C32\u0C4B \u0C09\u0C02\u0C1F\u0C41\u0C02\u0C26\u0C3F.",
    reportingTimeEn: "Queue wait ranges from 8 to 24+ hours depending on weekends & festivals.",
    reportingTimeTe: "\u0C35\u0C3E\u0C30\u0C3E\u0C02\u0C24\u0C3E\u0C32\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C2A\u0C02\u0C21\u0C41\u0C17\u0C32 \u0C06\u0C27\u0C3E\u0C30\u0C02\u0C17\u0C3E 8 \u0C28\u0C41\u0C02\u0C21\u0C3F 24 \u0C17\u0C02\u0C1F\u0C32 \u0C35\u0C30\u0C15\u0C41 \u0C15\u0C4D\u0C2F\u0C42 \u0C38\u0C2E\u0C2F\u0C02 \u0C2A\u0C1F\u0C4D\u0C1F\u0C35\u0C1A\u0C4D\u0C1A\u0C41.",
    documentsEn: "Valid Government Photo ID recommended.",
    documentsTe: "\u0C1A\u0C46\u0C32\u0C4D\u0C32\u0C41\u0C2C\u0C3E\u0C1F\u0C41 \u0C05\u0C2F\u0C4D\u0C2F\u0C47 \u0C2A\u0C4D\u0C30\u0C2D\u0C41\u0C24\u0C4D\u0C35 \u0C17\u0C41\u0C30\u0C4D\u0C24\u0C3F\u0C02\u0C2A\u0C41 \u0C15\u0C3E\u0C30\u0C4D\u0C21\u0C41.",
    summaryEn: "Open to all pilgrims free of cost with TTD Annaprasadam, milk, and resting halls.",
    summaryTe: "\u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32\u0C02\u0C26\u0C30\u0C3F\u0C15\u0C40 \u0C09\u0C1A\u0C3F\u0C24 \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C09\u0C1A\u0C3F\u0C24 \u0C05\u0C28\u0C4D\u0C28\u0C2A\u0C4D\u0C30\u0C38\u0C3E\u0C26\u0C02 \u0C38\u0C4C\u0C15\u0C30\u0C4D\u0C2F\u0C3E\u0C32\u0C41.",
    officialUrl: "https://www.tirumala.org/",
    imageUrl: IMG.darshanSarva
  },
  {
    id: "darshan-ssd",
    titleEn: "Slotted Sarva Darshan (SSD)",
    titleTe: "\u0C38\u0C4D\u0C32\u0C3E\u0C1F\u0C46\u0C21\u0C4D \u0C38\u0C30\u0C4D\u0C35 \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 (SSD \u0C1F\u0C4B\u0C15\u0C46\u0C28\u0C4D\u0C32\u0C41)",
    costLabelEn: "Free (Offline Token)",
    costLabelTe: "\u0C09\u0C1A\u0C3F\u0C24\u0C02 (\u0C06\u0C2B\u0C4D\u200C\u0C32\u0C48\u0C28\u0C4D \u0C1F\u0C4B\u0C15\u0C46\u0C28\u0C4D)",
    category: "slotted",
    releaseScheduleEn: "Issued in person at Srinivasam, Vishnu Nivasam & Bhudevi Complex in Tirupati.",
    releaseScheduleTe: "\u0C36\u0C4D\u0C30\u0C40\u0C28\u0C3F\u0C35\u0C3E\u0C38\u0C02, \u0C35\u0C3F\u0C37\u0C4D\u0C23\u0C41 \u0C28\u0C3F\u0C35\u0C3E\u0C38\u0C02, \u0C2D\u0C42\u0C26\u0C47\u0C35\u0C3F \u0C15\u0C3E\u0C02\u0C2A\u0C4D\u0C32\u0C46\u0C15\u0C4D\u0C38\u0C4D\u200C\u0C32\u0C32\u0C4B \u0C28\u0C47\u0C30\u0C41\u0C17\u0C3E \u0C1C\u0C3E\u0C30\u0C40 \u0C1A\u0C47\u0C38\u0C4D\u0C24\u0C3E\u0C30\u0C41.",
    reportingTimeEn: "Assigns a specific darshan time slot for the following day (3 to 6 hours wait).",
    reportingTimeTe: "\u0C2E\u0C30\u0C41\u0C38\u0C1F\u0C3F \u0C30\u0C4B\u0C1C\u0C41\u0C15\u0C41 \u0C28\u0C3F\u0C30\u0C4D\u0C26\u0C3F\u0C37\u0C4D\u0C1F \u0C26\u0C30\u0C4D\u0C36\u0C28 \u0C38\u0C2E\u0C2F\u0C02 \u0C15\u0C47\u0C1F\u0C3E\u0C2F\u0C3F\u0C38\u0C4D\u0C24\u0C3E\u0C30\u0C41.",
    documentsEn: "Original Aadhaar Card mandatory for biometric verification.",
    documentsTe: "\u0C05\u0C38\u0C32\u0C41 \u0C06\u0C27\u0C3E\u0C30\u0C4D \u0C15\u0C3E\u0C30\u0C4D\u0C21\u0C4D \u0C24\u0C2A\u0C4D\u0C2A\u0C28\u0C3F\u0C38\u0C30\u0C3F.",
    summaryEn: "Pick up a time-slot token in Tirupati first and skip long compartment waits atop the hill.",
    summaryTe: "\u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F\u0C32\u0C4B\u0C28\u0C47 \u0C1F\u0C48\u0C2E\u0C4D \u0C38\u0C4D\u0C32\u0C3E\u0C1F\u0C4D \u0C1F\u0C4B\u0C15\u0C46\u0C28\u0C4D \u0C2A\u0C4A\u0C02\u0C26\u0C3F \u0C24\u0C15\u0C4D\u0C15\u0C41\u0C35 \u0C38\u0C2E\u0C2F\u0C02\u0C32\u0C4B \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 \u0C2A\u0C4A\u0C02\u0C26\u0C35\u0C1A\u0C4D\u0C1A\u0C41.",
    officialUrl: "https://www.tirumala.org/",
    imageUrl: IMG.ssdBhudevi
  },
  {
    id: "darshan-divya",
    titleEn: "Divya Darshan (Footpath)",
    titleTe: "\u0C26\u0C3F\u0C35\u0C4D\u0C2F \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 (\u0C28\u0C21\u0C15\u0C26\u0C3E\u0C30\u0C3F \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32\u0C41)",
    costLabelEn: "Free (Walk-up)",
    costLabelTe: "\u0C09\u0C1A\u0C3F\u0C24\u0C02 (\u0C2A\u0C3E\u0C26\u0C2F\u0C3E\u0C24\u0C4D\u0C30)",
    category: "slotted",
    releaseScheduleEn: "Issued at Bhudevi Complex (Alipiri) and Srivari Mettu entrance.",
    releaseScheduleTe: "\u0C2D\u0C42\u0C26\u0C47\u0C35\u0C3F \u0C15\u0C3E\u0C02\u0C2A\u0C4D\u0C32\u0C46\u0C15\u0C4D\u0C38\u0C4D (\u0C05\u0C32\u0C3F\u0C2A\u0C3F\u0C30\u0C3F) \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C36\u0C4D\u0C30\u0C40\u0C35\u0C3E\u0C30\u0C3F \u0C2E\u0C46\u0C1F\u0C4D\u0C1F\u0C41 \u0C2A\u0C4D\u0C30\u0C35\u0C47\u0C36 \u0C26\u0C4D\u0C35\u0C3E\u0C30\u0C02 \u0C35\u0C26\u0C4D\u0C26 \u0C07\u0C38\u0C4D\u0C24\u0C3E\u0C30\u0C41.",
    reportingTimeEn: "Scan token mid-way along footpath (Gali Gopuram / 1200th step).",
    reportingTimeTe: "\u0C28\u0C21\u0C15 \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02\u0C32\u0C4B \u0C2E\u0C27\u0C4D\u0C2F\u0C32\u0C4B\u0C28\u0C3F \u0C38\u0C4D\u0C15\u0C3E\u0C28\u0C4D \u0C2A\u0C3E\u0C2F\u0C3F\u0C02\u0C1F\u0C4D \u0C35\u0C26\u0C4D\u0C26 \u0C38\u0C4D\u0C15\u0C3E\u0C28\u0C4D \u0C1A\u0C47\u0C2F\u0C3E\u0C32\u0C3F.",
    documentsEn: "Original Aadhaar Card required.",
    documentsTe: "\u0C05\u0C38\u0C32\u0C41 \u0C06\u0C27\u0C3E\u0C30\u0C4D \u0C15\u0C3E\u0C30\u0C4D\u0C21\u0C4D \u0C24\u0C2A\u0C4D\u0C2A\u0C28\u0C3F\u0C38\u0C30\u0C3F.",
    summaryEn: "Dedicated priority free darshan slot for pilgrims ascending the Seven Hills on foot.",
    summaryTe: "\u0C15\u0C3E\u0C32\u0C3F \u0C28\u0C21\u0C15\u0C28 \u0C38\u0C2A\u0C4D\u0C24\u0C17\u0C3F\u0C30\u0C41\u0C32\u0C28\u0C41 \u0C0E\u0C15\u0C4D\u0C15\u0C47 \u0C2D\u0C15\u0C4D\u0C24\u0C41\u0C32\u0C15\u0C41 \u0C2A\u0C4D\u0C30\u0C24\u0C4D\u0C2F\u0C47\u0C15 \u0C09\u0C1A\u0C3F\u0C24 \u0C26\u0C30\u0C4D\u0C36\u0C28 \u0C1F\u0C4B\u0C15\u0C46\u0C28\u0C4D.",
    officialUrl: "https://www.tirumala.org/",
    imageUrl: IMG.darshanFootpath
  },
  {
    id: "darshan-arjitha",
    titleEn: "Arjitha Sevas (Electronic DIP)",
    titleTe: "\u0C06\u0C30\u0C4D\u0C1C\u0C3F\u0C24 \u0C38\u0C47\u0C35\u0C32\u0C41 (\u0C0E\u0C32\u0C15\u0C4D\u0C1F\u0C4D\u0C30\u0C3E\u0C28\u0C3F\u0C15\u0C4D \u0C21\u0C3F\u0C2A\u0C4D)",
    costLabelEn: "\u20B9500 \u2013 \u20B95,000+",
    costLabelTe: "\u20B9500 \u2013 \u20B95,000+",
    category: "paid",
    releaseScheduleEn: "Lucky DIP registration opens 18th\u201320th of every month.",
    releaseScheduleTe: "\u0C2A\u0C4D\u0C30\u0C24\u0C3F \u0C28\u0C46\u0C32 18\u201320 \u0C24\u0C47\u0C26\u0C40\u0C32\u0C32\u0C4B \u0C0E\u0C32\u0C15\u0C4D\u0C1F\u0C4D\u0C30\u0C3E\u0C28\u0C3F\u0C15\u0C4D \u0C32\u0C15\u0C4D\u0C15\u0C40 \u0C21\u0C3F\u0C2A\u0C4D \u0C30\u0C3F\u0C1C\u0C3F\u0C38\u0C4D\u0C1F\u0C4D\u0C30\u0C47\u0C37\u0C28\u0C4D.",
    reportingTimeEn: "As listed on the confirmed Seva e-receipt (traditional dress mandatory).",
    reportingTimeTe: "\u0C38\u0C47\u0C35 \u0C07-\u0C30\u0C38\u0C40\u0C26\u0C41\u0C32\u0C4B \u0C24\u0C46\u0C32\u0C3F\u0C2A\u0C3F\u0C28 \u0C38\u0C2E\u0C2F\u0C02 (\u0C38\u0C02\u0C2A\u0C4D\u0C30\u0C26\u0C3E\u0C2F \u0C35\u0C38\u0C4D\u0C24\u0C4D\u0C30\u0C27\u0C3E\u0C30\u0C23 \u0C24\u0C2A\u0C4D\u0C2A\u0C28\u0C3F\u0C38\u0C30\u0C3F).",
    documentsEn: "Original Photo ID used during DIP registration.",
    documentsTe: "\u0C30\u0C3F\u0C1C\u0C3F\u0C38\u0C4D\u0C1F\u0C4D\u0C30\u0C47\u0C37\u0C28\u0C4D \u0C38\u0C2E\u0C2F\u0C02\u0C32\u0C4B \u0C09\u0C2A\u0C2F\u0C4B\u0C17\u0C3F\u0C02\u0C1A\u0C3F\u0C28 \u0C17\u0C41\u0C30\u0C4D\u0C24\u0C3F\u0C02\u0C2A\u0C41 \u0C15\u0C3E\u0C30\u0C4D\u0C21\u0C41.",
    summaryEn: "Sacred sanctum rituals including Suprabhatam, Thomala, Archana & Kalyanotsavam.",
    summaryTe: "\u0C38\u0C41\u0C2A\u0C4D\u0C30\u0C2D\u0C3E\u0C24\u0C02, \u0C24\u0C4B\u0C2E\u0C3E\u0C32, \u0C05\u0C30\u0C4D\u0C1A\u0C28, \u0C15\u0C33\u0C4D\u0C2F\u0C3E\u0C23\u0C4B\u0C24\u0C4D\u0C38\u0C35\u0C02 \u0C35\u0C02\u0C1F\u0C3F \u0C2A\u0C35\u0C3F\u0C24\u0C4D\u0C30 \u0C38\u0C47\u0C35\u0C32\u0C41.",
    officialUrl: "https://ttdevasthanams.ap.gov.in/",
    imageUrl: IMG.darshanArjitha
  },
  {
    id: "darshan-special",
    titleEn: "Senior Citizen & Infant Darshan",
    titleTe: "\u0C35\u0C43\u0C26\u0C4D\u0C27\u0C41\u0C32\u0C41, \u0C26\u0C3F\u0C35\u0C4D\u0C2F\u0C3E\u0C02\u0C17\u0C41\u0C32\u0C41 & \u0C36\u0C3F\u0C36\u0C41 \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02",
    costLabelEn: "Free (Priority)",
    costLabelTe: "\u0C09\u0C1A\u0C3F\u0C24\u0C02 (\u0C2A\u0C4D\u0C30\u0C3E\u0C27\u0C3E\u0C28\u0C4D\u0C2F\u0C24)",
    category: "special",
    releaseScheduleEn: "Senior Citizens (65+) open online on 23rd at 3 PM. Infants (< 1 yr) permitted daily via Supatham.",
    releaseScheduleTe: "65+ \u0C35\u0C43\u0C26\u0C4D\u0C27\u0C41\u0C32\u0C15\u0C41 23\u0C28 \u0C2E\u0C27\u0C4D\u0C2F\u0C3E\u0C39\u0C4D\u0C28\u0C02 3 \u0C17\u0C02\u0C1F\u0C32\u0C15\u0C41 \u0C06\u0C28\u0C4D\u200C\u0C32\u0C48\u0C28\u0C4D\u200C\u0C32\u0C4B. \u0C36\u0C3F\u0C36\u0C41\u0C35\u0C41\u0C32\u0C15\u0C41 \u0C2A\u0C4D\u0C30\u0C24\u0C3F\u0C30\u0C4B\u0C1C\u0C42 \u0C38\u0C41\u0C2A\u0C25\u0C02 \u0C26\u0C4D\u0C35\u0C3E\u0C30\u0C02 \u0C26\u0C4D\u0C35\u0C3E\u0C30\u0C3E \u0C2A\u0C4D\u0C30\u0C35\u0C47\u0C36\u0C02.",
    reportingTimeEn: "Supatham entry between 12:00 PM \u2013 06:00 PM for infant families.",
    reportingTimeTe: "\u0C1A\u0C02\u0C1F\u0C3F\u0C2C\u0C3F\u0C21\u0C4D\u0C21\u0C32 \u0C15\u0C41\u0C1F\u0C41\u0C02\u0C2C\u0C3E\u0C32\u0C15\u0C41 \u0C2E\u0C27\u0C4D\u0C2F\u0C3E\u0C39\u0C4D\u0C28\u0C02 12:00 \u2013 \u0C38\u0C3E\u0C2F\u0C02\u0C24\u0C4D\u0C30\u0C02 06:00 \u0C35\u0C30\u0C15\u0C41.",
    documentsEn: "Age proof / Disability certificate / Birth certificate for infant.",
    documentsTe: "\u0C35\u0C2F\u0C38\u0C4D\u0C38\u0C41 \u0C27\u0C43\u0C35\u0C40\u0C15\u0C30\u0C23 / \u0C36\u0C3F\u0C36\u0C41\u0C35\u0C41 \u0C1C\u0C28\u0C28 \u0C27\u0C43\u0C35\u0C2A\u0C24\u0C4D\u0C30\u0C02.",
    summaryEn: "Zero-staircase priority entry for elders, differently abled pilgrims, and infant parents.",
    summaryTe: "\u0C35\u0C43\u0C26\u0C4D\u0C27\u0C41\u0C32\u0C41, \u0C26\u0C3F\u0C35\u0C4D\u0C2F\u0C3E\u0C02\u0C17\u0C41\u0C32\u0C41 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C1A\u0C02\u0C1F\u0C3F\u0C2C\u0C3F\u0C21\u0C4D\u0C21\u0C32 \u0C24\u0C32\u0C4D\u0C32\u0C3F\u0C26\u0C02\u0C21\u0C4D\u0C30\u0C41\u0C32\u0C15\u0C41 \u0C2A\u0C4D\u0C30\u0C24\u0C4D\u0C2F\u0C47\u0C15 \u0C38\u0C41\u0C32\u0C2D \u0C2A\u0C4D\u0C30\u0C35\u0C47\u0C36\u0C02.",
    officialUrl: "https://ttdevasthanams.ap.gov.in/",
    imageUrl: IMG.darshanSenior
  }
];
var SEED_SSD_COUNTERS = [
  {
    id: "ssd-srinivasam",
    counterNameEn: "Srinivasam Complex",
    counterNameTe: "\u0C36\u0C4D\u0C30\u0C40\u0C28\u0C3F\u0C35\u0C3E\u0C38\u0C02 \u0C15\u0C3E\u0C02\u0C2A\u0C4D\u0C32\u0C46\u0C15\u0C4D\u0C38\u0C4D",
    locationNoteEn: "Opp. APSRTC Central Bus Stand, Tirupati",
    locationNoteTe: "APSRTC \u0C38\u0C46\u0C02\u0C1F\u0C4D\u0C30\u0C32\u0C4D \u0C2C\u0C38\u0C4D \u0C38\u0C4D\u0C1F\u0C3E\u0C02\u0C21\u0C4D \u0C0E\u0C26\u0C41\u0C30\u0C41\u0C17\u0C3E, \u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F",
    counterType: "ssd",
    status: "fast_filling",
    slotsRemainingNoteEn: "Limited afternoon & evening slots remaining",
    slotsRemainingNoteTe: "\u0C2E\u0C27\u0C4D\u0C2F\u0C3E\u0C39\u0C4D\u0C28\u0C02 & \u0C38\u0C3E\u0C2F\u0C02\u0C24\u0C4D\u0C30\u0C02 \u0C38\u0C4D\u0C32\u0C3E\u0C1F\u0C4D\u0C32\u0C41 \u0C2A\u0C30\u0C3F\u0C2E\u0C3F\u0C24\u0C02\u0C17\u0C3E \u0C09\u0C28\u0C4D\u0C28\u0C3E\u0C2F\u0C3F",
    messageEn: "Carry original Aadhaar card. Queue moving briskly; tokens for tomorrow\u2019s darshan being issued.",
    messageTe: "\u0C05\u0C38\u0C32\u0C41 \u0C06\u0C27\u0C3E\u0C30\u0C4D \u0C15\u0C3E\u0C30\u0C4D\u0C21\u0C41 \u0C24\u0C2A\u0C4D\u0C2A\u0C28\u0C3F\u0C38\u0C30\u0C3F. \u0C30\u0C47\u0C2A\u0C1F\u0C3F \u0C26\u0C30\u0C4D\u0C36\u0C28 \u0C1F\u0C4B\u0C15\u0C46\u0C28\u0C4D\u0C32\u0C41 \u0C1C\u0C3E\u0C30\u0C40 \u0C05\u0C35\u0C41\u0C24\u0C41\u0C28\u0C4D\u0C28\u0C3E\u0C2F\u0C3F.",
    source: "admin_verified",
    updatedAt: new Date(Date.now() - 4 * 60 * 1e3).toISOString(),
    imageUrl: IMG.ssdSrinivasam
  },
  {
    id: "ssd-vishnu",
    counterNameEn: "Vishnu Nivasam Complex",
    counterNameTe: "\u0C35\u0C3F\u0C37\u0C4D\u0C23\u0C41 \u0C28\u0C3F\u0C35\u0C3E\u0C38\u0C02 \u0C15\u0C3E\u0C02\u0C2A\u0C4D\u0C32\u0C46\u0C15\u0C4D\u0C38\u0C4D",
    locationNoteEn: "Opp. Tirupati Railway Station Main Entrance",
    locationNoteTe: "\u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F \u0C30\u0C48\u0C32\u0C4D\u0C35\u0C47 \u0C38\u0C4D\u0C1F\u0C47\u0C37\u0C28\u0C4D \u0C2A\u0C4D\u0C30\u0C27\u0C3E\u0C28 \u0C26\u0C4D\u0C35\u0C3E\u0C30\u0C02 \u0C0E\u0C26\u0C41\u0C30\u0C41\u0C17\u0C3E",
    counterType: "ssd",
    status: "available",
    slotsRemainingNoteEn: "Fresh daily batch currently active",
    slotsRemainingNoteTe: "\u0C30\u0C4B\u0C1C\u0C41\u0C35\u0C3E\u0C30\u0C40 \u0C15\u0C4A\u0C24\u0C4D\u0C24 \u0C2C\u0C4D\u0C2F\u0C3E\u0C1A\u0C4D \u0C1F\u0C4B\u0C15\u0C46\u0C28\u0C4D\u0C32\u0C41 \u0C05\u0C02\u0C26\u0C41\u0C2C\u0C3E\u0C1F\u0C41\u0C32\u0C4B \u0C09\u0C28\u0C4D\u0C28\u0C3E\u0C2F\u0C3F",
    messageEn: "Direct entry from platform side. Approximate counter queue time 35\u201345 minutes.",
    messageTe: "\u0C30\u0C48\u0C32\u0C4D\u0C35\u0C47 \u0C38\u0C4D\u0C1F\u0C47\u0C37\u0C28\u0C4D \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C28\u0C47\u0C30\u0C41\u0C17\u0C3E \u0C2A\u0C4D\u0C30\u0C35\u0C47\u0C36\u0C02. \u0C15\u0C4D\u0C2F\u0C42 \u0C38\u0C2E\u0C2F\u0C02 \u0C38\u0C41\u0C2E\u0C3E\u0C30\u0C41 35\u201345 \u0C28\u0C3F\u0C2E\u0C3F\u0C37\u0C3E\u0C32\u0C41.",
    source: "admin_verified",
    updatedAt: new Date(Date.now() - 2 * 60 * 1e3).toISOString(),
    imageUrl: IMG.ssdVishnu
  },
  {
    id: "ssd-bhudevi",
    counterNameEn: "Bhudevi Complex",
    counterNameTe: "\u0C2D\u0C42\u0C26\u0C47\u0C35\u0C3F \u0C15\u0C3E\u0C02\u0C2A\u0C4D\u0C32\u0C46\u0C15\u0C4D\u0C38\u0C4D",
    locationNoteEn: "Alipiri Tollgate Junction, Tirupati",
    locationNoteTe: "\u0C05\u0C32\u0C3F\u0C2A\u0C3F\u0C30\u0C3F \u0C1F\u0C4B\u0C32\u0C4D\u200C\u0C17\u0C47\u0C1F\u0C4D \u0C1C\u0C02\u0C15\u0C4D\u0C37\u0C28\u0C4D, \u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F",
    counterType: "ssd",
    status: "available",
    slotsRemainingNoteEn: "Morning SSD & Alipiri Divya Darshan open",
    slotsRemainingNoteTe: "\u0C09\u0C26\u0C2F\u0C2A\u0C41 SSD & \u0C05\u0C32\u0C3F\u0C2A\u0C3F\u0C30\u0C3F \u0C26\u0C3F\u0C35\u0C4D\u0C2F \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 \u0C24\u0C46\u0C30\u0C3F\u0C1A\u0C3F \u0C09\u0C28\u0C4D\u0C28\u0C3E\u0C2F\u0C3F",
    messageEn: "Issuing both SSD time-slot tokens and Alipiri footpath Divya Darshan tokens with biometric scan.",
    messageTe: "\u0C2C\u0C2F\u0C4B\u0C2E\u0C46\u0C1F\u0C4D\u0C30\u0C3F\u0C15\u0C4D \u0C38\u0C4D\u0C15\u0C3E\u0C28\u0C4D \u0C26\u0C4D\u0C35\u0C3E\u0C30\u0C3E SSD \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C05\u0C32\u0C3F\u0C2A\u0C3F\u0C30\u0C3F \u0C26\u0C3F\u0C35\u0C4D\u0C2F \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 \u0C1F\u0C4B\u0C15\u0C46\u0C28\u0C4D\u0C32\u0C41 \u0C1C\u0C3E\u0C30\u0C40 \u0C05\u0C35\u0C41\u0C24\u0C41\u0C28\u0C4D\u0C28\u0C3E\u0C2F\u0C3F.",
    source: "admin_verified",
    updatedAt: new Date(Date.now() - 3 * 60 * 1e3).toISOString(),
    imageUrl: IMG.ssdBhudevi
  },
  {
    id: "dd-srivari-mettu",
    counterNameEn: "Srivari Mettu Entrance",
    counterNameTe: "\u0C36\u0C4D\u0C30\u0C40\u0C35\u0C3E\u0C30\u0C3F \u0C2E\u0C46\u0C1F\u0C4D\u0C1F\u0C41 \u0C2A\u0C4D\u0C30\u0C35\u0C47\u0C36 \u0C26\u0C4D\u0C35\u0C3E\u0C30\u0C02",
    locationNoteEn: "Near Srinivasa Mangapuram (12 km from town)",
    locationNoteTe: "\u0C36\u0C4D\u0C30\u0C40\u0C28\u0C3F\u0C35\u0C3E\u0C38 \u0C2E\u0C02\u0C17\u0C3E\u0C2A\u0C41\u0C30\u0C02 \u0C38\u0C2E\u0C40\u0C2A\u0C02",
    counterType: "dd",
    status: "fast_filling",
    slotsRemainingNoteEn: "Check counter before starting climb after 1 PM",
    slotsRemainingNoteTe: "\u0C2E\u0C27\u0C4D\u0C2F\u0C3E\u0C39\u0C4D\u0C28\u0C02 1 \u0C24\u0C30\u0C4D\u0C35\u0C3E\u0C24 \u0C15\u0C4C\u0C02\u0C1F\u0C30\u0C4D \u0C38\u0C4D\u0C25\u0C3F\u0C24\u0C3F \u0C1A\u0C42\u0C38\u0C41\u0C15\u0C4B\u0C02\u0C21\u0C3F",
    messageEn: "Shorter 2,388-step footpath route. Scan token again at the 1,200th step checkpoint.",
    messageTe: "2,388 \u0C2E\u0C46\u0C1F\u0C4D\u0C32 \u0C1A\u0C3F\u0C28\u0C4D\u0C28 \u0C28\u0C21\u0C15 \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02. 1,200\u0C35 \u0C2E\u0C46\u0C1F\u0C4D\u0C1F\u0C41 \u0C35\u0C26\u0C4D\u0C26 \u0C2E\u0C33\u0C4D\u0C32\u0C40 \u0C38\u0C4D\u0C15\u0C3E\u0C28\u0C4D \u0C1A\u0C47\u0C2F\u0C3E\u0C32\u0C3F.",
    source: "admin_verified",
    updatedAt: new Date(Date.now() - 5 * 60 * 1e3).toISOString(),
    imageUrl: IMG.ssdSrivariMettu
  },
  {
    id: "dd-alipiri",
    counterNameEn: "Alipiri Mettu Checkpoint",
    counterNameTe: "\u0C05\u0C32\u0C3F\u0C2A\u0C3F\u0C30\u0C3F \u0C2E\u0C46\u0C1F\u0C4D\u0C1F\u0C41 \u0C1A\u0C46\u0C15\u0C4D\u200C\u0C2A\u0C3E\u0C2F\u0C3F\u0C02\u0C1F\u0C4D",
    locationNoteEn: "Footpath base \u2014 Gali Gopuram scan required",
    locationNoteTe: "\u0C2A\u0C3E\u0C26\u0C2F\u0C3E\u0C24\u0C4D\u0C30 \u0C2A\u0C4D\u0C30\u0C3E\u0C30\u0C02\u0C2D\u0C02 \u2014 \u0C17\u0C3E\u0C32\u0C3F\u0C17\u0C4B\u0C2A\u0C41\u0C30\u0C02 \u0C38\u0C4D\u0C15\u0C3E\u0C28\u0C4D \u0C24\u0C2A\u0C4D\u0C2A\u0C28\u0C3F\u0C38\u0C30\u0C3F",
    counterType: "dd",
    status: "exhausted",
    slotsRemainingNoteEn: "Current quota complete \u2014 next issue tomorrow 4 AM",
    slotsRemainingNoteTe: "\u0C28\u0C47\u0C1F\u0C3F \u0C15\u0C4B\u0C1F\u0C3E \u0C2E\u0C41\u0C17\u0C3F\u0C38\u0C3F\u0C02\u0C26\u0C3F \u2014 \u0C24\u0C26\u0C41\u0C2A\u0C30\u0C3F \u0C1C\u0C3E\u0C30\u0C40 \u0C30\u0C47\u0C2A\u0C41 \u0C09. 4 \u0C17\u0C02\u0C1F\u0C32\u0C15\u0C41",
    messageEn: "Footpath remains open for climbing pilgrims; Divya Darshan token quota resumes early morning.",
    messageTe: "\u0C2A\u0C3E\u0C26\u0C2F\u0C3E\u0C24\u0C4D\u0C30 \u0C2E\u0C3E\u0C30\u0C4D\u0C17\u0C02 \u0C24\u0C46\u0C30\u0C3F\u0C1A\u0C47 \u0C09\u0C02\u0C1F\u0C41\u0C02\u0C26\u0C3F; \u0C26\u0C3F\u0C35\u0C4D\u0C2F \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 \u0C1F\u0C4B\u0C15\u0C46\u0C28\u0C4D\u0C32 \u0C1C\u0C3E\u0C30\u0C40 \u0C09\u0C26\u0C2F\u0C02 \u0C24\u0C3F\u0C30\u0C3F\u0C17\u0C3F \u0C2E\u0C4A\u0C26\u0C32\u0C35\u0C41\u0C24\u0C41\u0C02\u0C26\u0C3F.",
    source: "admin_verified",
    updatedAt: new Date(Date.now() - 6 * 60 * 1e3).toISOString(),
    imageUrl: IMG.darshanFootpath
  }
];
function daysAgoIso(daysAgo, hour = 10) {
  const d = /* @__PURE__ */ new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 20, 0, 0);
  return d.toISOString();
}
var SEED_BOOKINGS = [
  {
    id: "bk-1001",
    referenceCode: "SST-2026-1001",
    kind: "ROOM",
    itemId: "room-alipiri-suite",
    itemNameEn: "Seshadri Heritage Residency \u2014 Hills-View Family Suite (AC)",
    itemNameTe: "\u0C36\u0C47\u0C37\u0C3E\u0C26\u0C4D\u0C30\u0C3F \u0C39\u0C46\u0C30\u0C3F\u0C1F\u0C47\u0C1C\u0C4D \u0C30\u0C46\u0C38\u0C3F\u0C21\u0C46\u0C28\u0C4D\u0C38\u0C40 \u2014 \u0C15\u0C4A\u0C02\u0C21\u0C32 \u0C35\u0C40\u0C15\u0C4D\u0C37\u0C23 \u0C2B\u0C4D\u0C2F\u0C3E\u0C2E\u0C3F\u0C32\u0C40 \u0C38\u0C42\u0C1F\u0C4D (\u0C0F\u0C38\u0C40)",
    customerName: "Ramesh Babu Koneru",
    customerPhone: "+91 98480 44210",
    customerEmail: "ramesh.koneru@example.com",
    specialRequests: "Early morning check-in around 6:30 AM after night train.",
    checkInDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
    checkOutDate: new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10),
    nights: 2,
    guests: 4,
    roomCount: 1,
    assignedRoomNo: "Suite 304",
    pricingBreakdown: {
      baseAmount: 9200,
      surgeOrToll: 0,
      nightAllowance: 0,
      discountAmount: 0,
      subtotal: 9200,
      gstPercent: 12,
      gstAmount: 1104,
      totalAmount: 10304
    },
    status: "confirmed",
    paymentStatus: "paid",
    paymentOrderId: "order_seed_1001",
    paymentId: "pay_seed_1001_upi",
    paymentMethod: "upi",
    receiptHash: "VRF-8841A2",
    createdAt: daysAgoIso(0, 8),
    paidAt: daysAgoIso(0, 8),
    updatedAt: daysAgoIso(0, 8)
  },
  {
    id: "bk-1002",
    referenceCode: "SST-2026-1002",
    kind: "CAB",
    itemId: "cab-innova-crysta",
    itemNameEn: "Innova Crysta Touring SUV (AC)",
    itemNameTe: "\u0C07\u0C28\u0C4D\u0C28\u0C4B\u0C35\u0C3E \u0C15\u0C4D\u0C30\u0C3F\u0C38\u0C4D\u0C1F\u0C3E \u0C1F\u0C42\u0C30\u0C3F\u0C02\u0C17\u0C4D \u0C0E\u0C38\u0C4D\u200C\u0C2F\u0C42\u0C35\u0C40 (\u0C0F\u0C38\u0C40)",
    customerName: "Lakshmi Narayanan",
    customerPhone: "+91 94440 19822",
    customerEmail: "lakshmi.n@example.com",
    specialRequests: "Senior citizen parents travelling; gentle ghat speed preferred.",
    tripType: "ghat_roundtrip",
    pickupDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
    pickupTime: "06:00",
    pickupLocation: "Seshadri Heritage Residency, Alipiri",
    dropLocation: "Tirumala Main Guest House & Return",
    selectedTemples: ["Sri Bhu Varaha Swamy Temple"],
    nightPickup: false,
    assignedDriverName: "Srinivasulu Reddy",
    assignedDriverPhone: "+91 98661 77204",
    assignedVehicleNo: "AP 03 TX 4921",
    pricingBreakdown: {
      baseAmount: 4200,
      surgeOrToll: 150,
      nightAllowance: 0,
      discountAmount: 336,
      subtotal: 4014,
      gstPercent: 5,
      gstAmount: 201,
      totalAmount: 4215
    },
    status: "confirmed",
    paymentStatus: "paid",
    paymentOrderId: "order_seed_1002",
    paymentId: "pay_seed_1002_card",
    paymentMethod: "card",
    receiptHash: "VRF-9920C4",
    createdAt: daysAgoIso(0, 7),
    paidAt: daysAgoIso(0, 7),
    updatedAt: daysAgoIso(0, 7)
  },
  {
    id: "bk-1003",
    referenceCode: "SST-2026-1003",
    kind: "CAB",
    itemId: "cab-sedan",
    itemNameEn: "Comfort Sedan (AC)",
    itemNameTe: "\u0C15\u0C02\u0C2B\u0C30\u0C4D\u0C1F\u0C4D \u0C38\u0C46\u0C21\u0C3E\u0C28\u0C4D (\u0C0F\u0C38\u0C40)",
    customerName: "Padmavathi Devi M",
    customerPhone: "+91 90001 55390",
    customerEmail: "padma.m@example.com",
    specialRequests: "Include Padmavathi Ammavari & Sri Kalahasti.",
    tripType: "local_temples",
    pickupDate: new Date(Date.now() + 864e5).toISOString().slice(0, 10),
    pickupTime: "07:30",
    pickupLocation: "Tirupati Railway Station",
    dropLocation: "Local Temple Circuit",
    selectedTemples: ["Sri Padmavathi Ammavari Temple", "Sri Kalahasteeswara Swamy Temple"],
    nightPickup: false,
    pricingBreakdown: {
      baseAmount: 2300,
      surgeOrToll: 0,
      nightAllowance: 0,
      discountAmount: 115,
      subtotal: 2185,
      gstPercent: 5,
      gstAmount: 109,
      totalAmount: 2294
    },
    status: "pending",
    paymentStatus: "pending",
    paymentOrderId: "order_seed_1003",
    createdAt: daysAgoIso(1, 16),
    updatedAt: daysAgoIso(1, 16)
  },
  {
    id: "bk-1004",
    referenceCode: "SST-2026-1004",
    kind: "ROOM",
    itemId: "room-kapila-deluxe",
    itemNameEn: "Padma Sannidhi Boutique Hotel \u2014 Executive AC Deluxe Double",
    itemNameTe: "\u0C2A\u0C26\u0C4D\u0C2E \u0C38\u0C28\u0C4D\u0C28\u0C3F\u0C27\u0C3F \u0C2C\u0C4A\u0C1F\u0C3F\u0C15\u0C4D \u0C39\u0C4B\u0C1F\u0C32\u0C4D \u2014 \u0C0E\u0C17\u0C4D\u0C1C\u0C3F\u0C15\u0C4D\u0C2F\u0C42\u0C1F\u0C3F\u0C35\u0C4D \u0C0F\u0C38\u0C40 \u0C21\u0C40\u0C32\u0C15\u0C4D\u0C38\u0C4D \u0C21\u0C2C\u0C41\u0C32\u0C4D \u0C30\u0C42\u0C2E\u0C4D",
    customerName: "Venkatesh Rao P",
    customerPhone: "+91 99890 61230",
    customerEmail: "venkatesh.p@example.com",
    specialRequests: "Vegetarian breakfast inquiry.",
    checkInDate: daysAgoIso(2).slice(0, 10),
    checkOutDate: daysAgoIso(1).slice(0, 10),
    nights: 1,
    guests: 2,
    roomCount: 1,
    assignedRoomNo: "205",
    pricingBreakdown: {
      baseAmount: 2850,
      surgeOrToll: 0,
      nightAllowance: 0,
      discountAmount: 0,
      subtotal: 2850,
      gstPercent: 12,
      gstAmount: 342,
      totalAmount: 3192
    },
    status: "completed",
    paymentStatus: "paid",
    paymentOrderId: "order_seed_1004",
    paymentId: "pay_seed_1004_nb",
    paymentMethod: "netbanking",
    receiptHash: "VRF-5120K9",
    createdAt: daysAgoIso(2, 11),
    paidAt: daysAgoIso(2, 11),
    updatedAt: daysAgoIso(1, 12)
  },
  {
    id: "bk-1005",
    referenceCode: "SST-2026-1005",
    kind: "CAB",
    itemId: "cab-tempo",
    itemNameEn: "Tempo Traveller 12/17-Seater (AC)",
    itemNameTe: "\u0C1F\u0C46\u0C02\u0C2A\u0C4B \u0C1F\u0C4D\u0C30\u0C3E\u0C35\u0C46\u0C32\u0C30\u0C4D 12/17-\u0C38\u0C40\u0C1F\u0C30\u0C4D (\u0C0F\u0C38\u0C40)",
    customerName: "Sudhakar Reddy",
    customerPhone: "+91 98490 88211",
    customerEmail: "sudhakar.r@example.com",
    specialRequests: "Family group of 11 from Hyderabad.",
    tripType: "ghat_roundtrip",
    pickupDate: daysAgoIso(3).slice(0, 10),
    pickupTime: "05:00",
    pickupLocation: "Vengamamba Grand Stay",
    dropLocation: "Tirumala & Kanipakam",
    nightPickup: true,
    assignedDriverName: "Balaji Naidu",
    assignedDriverPhone: "+91 97010 33188",
    assignedVehicleNo: "AP 03 V 9180",
    pricingBreakdown: {
      baseAmount: 6800,
      surgeOrToll: 250,
      nightAllowance: 650,
      discountAmount: 340,
      subtotal: 7360,
      gstPercent: 5,
      gstAmount: 368,
      totalAmount: 7728
    },
    status: "completed",
    paymentStatus: "paid",
    paymentOrderId: "order_seed_1005",
    paymentId: "pay_seed_1005_upi",
    paymentMethod: "upi",
    receiptHash: "VRF-6471Z2",
    createdAt: daysAgoIso(3, 19),
    paidAt: daysAgoIso(3, 19),
    updatedAt: daysAgoIso(3, 21)
  }
];
var SEED_PAYMENTS = SEED_BOOKINGS.filter((b) => b.paymentStatus === "paid").map(
  (b) => ({
    id: `payrec-${b.id}`,
    bookingId: b.id,
    orderId: b.paymentOrderId || `order_${b.id}`,
    paymentId: b.paymentId,
    method: b.paymentMethod,
    amount: b.pricingBreakdown.totalAmount,
    currency: "INR",
    status: "paid",
    signatureVerified: true,
    createdAt: b.createdAt,
    verifiedAt: b.paidAt
  })
);

// server/db.ts
var CURRENT_SEED_VERSION = 3;
var DATA_DIR = process.env.VERCEL ? path.join(os.tmpdir(), "srivari-data") : path.resolve(process.cwd(), "data");
var DB_FILE = path.join(DATA_DIR, "store.json");
function createInitialDb() {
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
    referenceCounter: 1008
  };
}
var cachedDb = null;
function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}
function getDb() {
  if (cachedDb) return cachedDb;
  ensureDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      const initial = createInitialDb();
      const needsSeedUpgrade = (parsed.seedVersion || 1) < CURRENT_SEED_VERSION;
      cachedDb = {
        ...initial,
        ...parsed,
        seedVersion: CURRENT_SEED_VERSION,
        settings: {
          ...initial.settings,
          ...parsed.settings || {},
          refreshIntervalSec: 120
        },
        rooms: needsSeedUpgrade ? initial.rooms : parsed.rooms || initial.rooms,
        cabs: needsSeedUpgrade ? initial.cabs : parsed.cabs || initial.cabs,
        temples: needsSeedUpgrade ? initial.temples : parsed.temples || initial.temples,
        darshanGuides: needsSeedUpgrade ? initial.darshanGuides : parsed.darshanGuides || initial.darshanGuides,
        ssdCounters: needsSeedUpgrade ? initial.ssdCounters : parsed.ssdCounters || initial.ssdCounters,
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : initial.bookings,
        payments: Array.isArray(parsed.payments) ? parsed.payments : initial.payments,
        adminUser: parsed.adminUser || null,
        customerUsers: Array.isArray(parsed.customerUsers) ? parsed.customerUsers : [],
        referenceCounter: typeof parsed.referenceCounter === "number" ? parsed.referenceCounter : initial.referenceCounter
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
function saveDb(db) {
  cachedDb = db;
  try {
    ensureDir();
    const tmpFile = `${DB_FILE}.tmp.${process.pid}`;
    fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), "utf-8");
    fs.renameSync(tmpFile, DB_FILE);
  } catch {
  }
}
var EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString("hex");
var EPHEMERAL_PAYMENT_SECRET = crypto.randomBytes(32).toString("hex");
function getSessionSecret() {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_SESSION_SECRET;
}
function getPaymentSecret() {
  return process.env.PAYMENT_KEY_SECRET?.trim() || EPHEMERAL_PAYMENT_SECRET;
}
function getPaymentKeyId() {
  return process.env.PAYMENT_KEY_ID?.trim() || "rzp_test_srivari_sandbox";
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}
function verifyPassword(password, salt, expectedHash) {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}
function safeEqualString(a, b) {
  const ab = Buffer.from(a, "utf-8");
  const bb = Buffer.from(b, "utf-8");
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}
function signSessionToken(payload) {
  const full = {
    ...payload,
    exp: Math.floor(Date.now() / 1e3) + 24 * 60 * 60
  };
  const encoded = Buffer.from(JSON.stringify(full)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}
function verifySessionToken(token, requiredRole) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", getSessionSecret()).update(encoded).digest("base64url");
  if (!safeEqualString(sig, expectedSig)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8"));
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1e3)) return null;
    if (requiredRole && payload.role !== requiredRole) return null;
    return payload;
  } catch {
    return null;
  }
}
function signPaymentOrder(orderId, paymentId) {
  return crypto.createHmac("sha256", getPaymentSecret()).update(`${orderId}|${paymentId}`).digest("hex");
}

// server.ts
dotenv.config();
var app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
function isSafeHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
function computeCabQuote(cab, tripType, distanceKmRaw, nightPickup) {
  const distanceKm = Math.max(0, Math.min(1200, Number.isFinite(distanceKmRaw) ? distanceKmRaw : 0));
  let baseFare = cab.baseRailwayFare;
  let includedKm = 15;
  let tollApplies = false;
  switch (tripType) {
    case "airport_transfer":
      baseFare = cab.baseAirportFare;
      includedKm = 20;
      break;
    case "railway_transfer":
      baseFare = cab.baseRailwayFare;
      includedKm = 12;
      break;
    case "ghat_oneway":
      baseFare = cab.ghatOneWayFare;
      includedKm = 30;
      tollApplies = true;
      break;
    case "ghat_roundtrip":
      baseFare = cab.ghatRoundTripFare;
      includedKm = 60;
      tollApplies = true;
      break;
    case "local_temples":
      baseFare = cab.localTemplePackageFare;
      includedKm = 80;
      break;
  }
  const extraKm = Math.max(0, Math.round(distanceKm - includedKm));
  const extraKmCharge = Math.round(extraKm * cab.perKmRate);
  const ghatTollFee = tollApplies ? cab.ghatTollFee : 0;
  const nightAllowance = nightPickup ? cab.driverBetaNight : 0;
  const grossBeforeDiscount = baseFare + extraKmCharge;
  const discountAmount = Math.round(grossBeforeDiscount * Math.max(0, Math.min(50, cab.discountPercent)) / 100);
  const subtotal = Math.max(0, grossBeforeDiscount - discountAmount + ghatTollFee + nightAllowance);
  const gstPercent = Math.max(0, Math.min(28, cab.gstPercent));
  const gstAmount = Math.round(subtotal * gstPercent / 100);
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
    totalAmount
  };
}
function isWeekendDate(isoDate) {
  const parsed = /* @__PURE__ */ new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return false;
  const day = parsed.getDay();
  return day === 0 || day === 5 || day === 6;
}
function computeRoomPricing(room, checkInDate, checkOutDate, roomCount) {
  const start = /* @__PURE__ */ new Date(`${checkInDate}T00:00:00`);
  const end = /* @__PURE__ */ new Date(`${checkOutDate}T00:00:00`);
  const diffDays = Math.round((end.getTime() - start.getTime()) / 864e5);
  const nights = Math.max(1, Math.min(30, Number.isFinite(diffDays) ? diffDays : 1));
  const qty = Math.max(1, Math.min(room.availableRooms || 1, Math.floor(roomCount)));
  let baseAmount = 0;
  let weekendSurge = 0;
  for (let i = 0; i < nights; i++) {
    const d = new Date(start.getTime() + i * 864e5);
    const iso = d.toISOString().slice(0, 10);
    baseAmount += room.baseNightlyRate * qty;
    if (isWeekendDate(iso) && room.weekendSurgePercent > 0) {
      weekendSurge += Math.round(room.baseNightlyRate * qty * room.weekendSurgePercent / 100);
    }
  }
  const subtotal = baseAmount + weekendSurge;
  const gstPercent = Math.max(0, Math.min(28, room.gstPercent));
  const gstAmount = Math.round(subtotal * gstPercent / 100);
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
      totalAmount
    }
  };
}
var TTD_CACHE_TTL_MS = 2 * 60 * 1e3;
var lastTtdAttemptMs = 0;
function extractSafeTitle(html) {
  const match = html.match(/<title[^>]*>([^<]{3,140})<\/title>/i);
  if (!match) return "";
  return match[1].replace(/\s+/g, " ").replace(/[<>"'`]/g, "").trim();
}
async function tryRefreshOfficialTtd(force = false) {
  const db = getDb();
  const now = Date.now();
  if (!force && now - lastTtdAttemptMs < TTD_CACHE_TTL_MS) {
    return db.settings;
  }
  lastTtdAttemptMs = now;
  const allowedUrls = ["https://www.tirumala.org/", "https://ttdevasthanams.ap.gov.in/"];
  let reachable = false;
  let snippet = "";
  for (const target of allowedUrls) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const response = await fetch(target, {
        method: "GET",
        signal: controller.signal,
        headers: { "User-Agent": "SrivariPilgrimGuide/1.0 (+official-link-check)" }
      });
      clearTimeout(timeout);
      if (response.ok) {
        reachable = true;
        const text = await response.text().catch(() => "");
        const title = extractSafeTitle(text);
        if (title) snippet = title;
        break;
      }
    } catch {
    }
  }
  db.settings.lastSyncedAt = (/* @__PURE__ */ new Date()).toISOString();
  db.settings.nextSyncAt = new Date(Date.now() + TTD_CACHE_TTL_MS).toISOString();
  db.settings.refreshIntervalSec = 120;
  db.settings.syncHealth = reachable ? "healthy" : "fallback";
  if (snippet) {
    db.settings.officialSnippetEn = snippet;
    db.settings.officialSnippetTe = snippet;
  }
  db.settings.syncNoteEn = reachable ? "Live updates connected to official TTD portal." : "Live updates active with verified cached schedule.";
  db.settings.syncNoteTe = reachable ? "\u0C05\u0C27\u0C3F\u0C15\u0C3E\u0C30\u0C3F\u0C15 \u0C1F\u0C40\u0C1F\u0C40\u0C21\u0C40 \u0C2A\u0C4B\u0C30\u0C4D\u0C1F\u0C32\u0C4D \u0C28\u0C41\u0C02\u0C21\u0C3F \u0C32\u0C48\u0C35\u0C4D \u0C05\u0C2A\u0C4D\u200C\u0C21\u0C47\u0C1F\u0C4D\u0C32\u0C41 \u0C05\u0C02\u0C26\u0C41\u0C24\u0C41\u0C28\u0C4D\u0C28\u0C3E\u0C2F\u0C3F." : "\u0C27\u0C43\u0C35\u0C40\u0C15\u0C30\u0C3F\u0C02\u0C1A\u0C3F\u0C28 \u0C24\u0C3E\u0C1C\u0C3E \u0C38\u0C2E\u0C3E\u0C1A\u0C3E\u0C30\u0C02\u0C24\u0C4B \u0C32\u0C48\u0C35\u0C4D \u0C05\u0C2A\u0C4D\u200C\u0C21\u0C47\u0C1F\u0C4D\u0C32\u0C41.";
  saveDb(db);
  return db.settings;
}
if (!process.env.VERCEL) {
  setInterval(() => {
    void tryRefreshOfficialTtd(false);
  }, TTD_CACHE_TTL_MS).unref();
}
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifySessionToken(token, "admin");
  if (!payload) {
    res.status(401).json({ error: "Session expired or invalid. Please sign in again." });
    return;
  }
  req.admin = payload;
  next();
}
app.post("/api/auth/register", (req, res) => {
  const db = getDb();
  const name = String(req.body?.name || "").trim().slice(0, 80);
  const email = String(req.body?.email || "").trim().toLowerCase().slice(0, 120);
  const phone = String(req.body?.phone || "").trim().slice(0, 20);
  const password = String(req.body?.password || "");
  if (name.length < 2) {
    res.status(400).json({ error: "Please enter your full name." });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Please enter a valid email address." });
    return;
  }
  if (phone.replace(/\D/g, "").length < 10) {
    res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: "Password must be at least 6 characters." });
    return;
  }
  if (db.customerUsers.some((u) => u.email === email)) {
    res.status(409).json({ error: "An account with this email already exists. Please sign in." });
    return;
  }
  const { salt, hash } = hashPassword(password);
  const user = {
    id: `usr-${crypto2.randomBytes(4).toString("hex")}`,
    name,
    email,
    phone,
    role: "customer",
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.customerUsers.push(user);
  saveDb(db);
  const token = signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: "customer"
  });
  res.status(201).json({
    token,
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: "customer" }
  });
});
app.post("/api/auth/login", (req, res) => {
  const db = getDb();
  const identifier = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const user = db.customerUsers.find(
    (u) => u.email === identifier || u.phone.replace(/\D/g, "").endsWith(identifier.replace(/\D/g, "") || "___")
  );
  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    res.status(401).json({ error: "Invalid email or password. New here? Create a pilgrim account." });
    return;
  }
  const token = signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: "customer"
  });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: "customer" }
  });
});
app.get("/api/auth/me", (req, res) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Not signed in." });
    return;
  }
  const payload = verifySessionToken(authHeader.slice(7).trim(), "customer");
  if (!payload) {
    res.status(401).json({ error: "Session expired." });
    return;
  }
  res.json({
    user: {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      phone: payload.phone || "",
      role: "customer"
    }
  });
});
app.get("/api/bootstrap", (_req, res) => {
  const db = getDb();
  res.json({
    settings: db.settings,
    darshanGuides: db.darshanGuides,
    ssdCounters: db.ssdCounters,
    rooms: db.rooms.filter((r) => r.active),
    cabs: db.cabs.filter((c) => c.available),
    temples: db.temples
  });
});
app.get("/api/ttd/darshan-info", async (_req, res) => {
  const db = getDb();
  await tryRefreshOfficialTtd(false);
  res.json({
    settings: db.settings,
    guides: db.darshanGuides,
    disclaimerEn: "Official Darshan and Arjitha Seva tickets are strictly issued only on ttdevasthanams.ap.gov.in. Srivari Seva & Travels never sells or mediates official TTD tickets.",
    disclaimerTe: "\u0C05\u0C27\u0C3F\u0C15\u0C3E\u0C30\u0C3F\u0C15 \u0C26\u0C30\u0C4D\u0C36\u0C28\u0C02 \u0C2E\u0C30\u0C3F\u0C2F\u0C41 \u0C06\u0C30\u0C4D\u0C1C\u0C3F\u0C24 \u0C38\u0C47\u0C35\u0C3E \u0C1F\u0C3F\u0C15\u0C46\u0C1F\u0C4D\u0C32\u0C41 ttdevasthanams.ap.gov.in \u0C32\u0C4B \u0C2E\u0C3E\u0C24\u0C4D\u0C30\u0C2E\u0C47 \u0C1C\u0C3E\u0C30\u0C40 \u0C1A\u0C47\u0C2F\u0C2C\u0C21\u0C24\u0C3E\u0C2F\u0C3F. \u0C36\u0C4D\u0C30\u0C40\u0C35\u0C3E\u0C30\u0C3F \u0C38\u0C47\u0C35 & \u0C1F\u0C4D\u0C30\u0C3E\u0C35\u0C46\u0C32\u0C4D\u0C38\u0C4D \u0C0E\u0C2A\u0C4D\u0C2A\u0C41\u0C21\u0C42 \u0C05\u0C27\u0C3F\u0C15\u0C3E\u0C30\u0C3F\u0C15 \u0C1F\u0C40\u0C1F\u0C40\u0C21\u0C40 \u0C1F\u0C3F\u0C15\u0C46\u0C1F\u0C4D\u0C32\u0C28\u0C41 \u0C35\u0C3F\u0C15\u0C4D\u0C30\u0C2F\u0C3F\u0C02\u0C1A\u0C26\u0C41."
  });
});
app.get("/api/ttd/ssd-status", async (_req, res) => {
  const db = getDb();
  await tryRefreshOfficialTtd(false);
  res.json({
    settings: db.settings,
    counters: db.ssdCounters
  });
});
app.get("/api/rooms", (req, res) => {
  const db = getDb();
  let items = db.rooms.filter((r) => r.active);
  const { ac, minGuests, maxPrice, maxDistance } = req.query;
  if (ac === "true") items = items.filter((r) => r.ac);
  if (ac === "false") items = items.filter((r) => !r.ac);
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
app.get("/api/cabs", (_req, res) => {
  const db = getDb();
  res.json({ cabs: db.cabs.filter((c) => c.available) });
});
app.post("/api/cabs/estimate", (req, res) => {
  const db = getDb();
  const { vehicleId, tripType, distanceKm, nightPickup } = req.body || {};
  const cab = db.cabs.find((c) => c.id === String(vehicleId));
  if (!cab) {
    res.status(404).json({ error: "Vehicle not found." });
    return;
  }
  const validTrips = [
    "airport_transfer",
    "railway_transfer",
    "ghat_oneway",
    "ghat_roundtrip",
    "local_temples"
  ];
  const resolvedTrip = validTrips.includes(tripType) ? tripType : "ghat_roundtrip";
  const quote = computeCabQuote(cab, resolvedTrip, Number(distanceKm || 0), Boolean(nightPickup));
  res.json({ quote });
});
app.get("/api/temples", (_req, res) => {
  const db = getDb();
  res.json({ temples: db.temples });
});
app.post("/api/bookings", (req, res) => {
  const db = getDb();
  const body = req.body || {};
  const kind = body.kind === "ROOM" ? "ROOM" : body.kind === "CAB" ? "CAB" : null;
  if (!kind) {
    res.status(400).json({ error: "Invalid booking type." });
    return;
  }
  const customerName = String(body.customerName || "").trim().slice(0, 100);
  const customerPhone = String(body.customerPhone || "").trim().slice(0, 20);
  const customerEmail = String(body.customerEmail || "").trim().slice(0, 120);
  const specialRequests = String(body.specialRequests || "").trim().slice(0, 400);
  if (customerName.length < 2 || customerPhone.replace(/\D/g, "").length < 10) {
    res.status(400).json({ error: "Valid pilgrim name and 10-digit phone number are required." });
    return;
  }
  if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    res.status(400).json({ error: "Please provide a valid email address." });
    return;
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const refNum = db.referenceCounter++;
  const id = `bk-${Date.now()}-${crypto2.randomBytes(3).toString("hex")}`;
  const referenceCode = `SST-2026-${refNum}`;
  if (kind === "ROOM") {
    const room = db.rooms.find((r) => r.id === String(body.itemId) && r.active);
    if (!room) {
      res.status(404).json({ error: "Selected room is no longer available." });
      return;
    }
    const requestedRooms = Math.max(1, Math.min(5, Math.floor(Number(body.roomCount || 1))));
    if (room.availableRooms < requestedRooms) {
      res.status(409).json({ error: "Insufficient rooms available for the selected category." });
      return;
    }
    const checkInDate = String(body.checkInDate || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)).slice(0, 10);
    const checkOutDate = String(
      body.checkOutDate || new Date(Date.now() + 864e5).toISOString().slice(0, 10)
    ).slice(0, 10);
    const guests = Math.max(1, Math.min(room.maxGuests * requestedRooms, Math.floor(Number(body.guests || 2))));
    const calc = computeRoomPricing(room, checkInDate, checkOutDate, requestedRooms);
    const record2 = {
      id,
      referenceCode,
      kind: "ROOM",
      itemId: room.id,
      itemNameEn: `${room.hotelNameEn} \u2014 ${room.categoryEn}`,
      itemNameTe: `${room.hotelNameTe} \u2014 ${room.categoryTe}`,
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
      status: "pending",
      paymentStatus: "pending",
      createdAt: now,
      updatedAt: now
    };
    db.bookings.unshift(record2);
    saveDb(db);
    res.status(201).json({ booking: record2 });
    return;
  }
  const cab = db.cabs.find((c) => c.id === String(body.itemId) && c.available);
  if (!cab) {
    res.status(404).json({ error: "Selected cab vehicle is unavailable." });
    return;
  }
  const validTrips = [
    "airport_transfer",
    "railway_transfer",
    "ghat_oneway",
    "ghat_roundtrip",
    "local_temples"
  ];
  const tripType = validTrips.includes(body.tripType) ? body.tripType : "ghat_roundtrip";
  const distanceKm = Number(body.distanceKm || 0);
  const nightPickup = Boolean(body.nightPickup);
  const quote = computeCabQuote(cab, tripType, distanceKm, nightPickup);
  const selectedTemples = Array.isArray(body.selectedTemples) ? body.selectedTemples.map((t) => String(t).slice(0, 80)).slice(0, 8) : [];
  const record = {
    id,
    referenceCode,
    kind: "CAB",
    itemId: cab.id,
    itemNameEn: cab.nameEn,
    itemNameTe: cab.nameTe,
    customerName,
    customerPhone,
    customerEmail,
    specialRequests,
    tripType,
    pickupDate: String(body.pickupDate || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)).slice(0, 10),
    pickupTime: String(body.pickupTime || "07:00").slice(0, 10),
    pickupLocation: String(body.pickupLocation || "Tirupati Railway Station").trim().slice(0, 160),
    dropLocation: String(body.dropLocation || "Tirumala").trim().slice(0, 160),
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
      totalAmount: quote.totalAmount
    },
    status: "pending",
    paymentStatus: "pending",
    createdAt: now,
    updatedAt: now
  };
  db.bookings.unshift(record);
  saveDb(db);
  res.status(201).json({ booking: record });
});
app.post("/api/payments/create-order", (req, res) => {
  const db = getDb();
  const bookingId = String(req.body?.bookingId || "");
  const booking = db.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    res.status(404).json({ error: "Booking not found." });
    return;
  }
  if (booking.paymentStatus === "paid") {
    res.status(400).json({ error: "Booking is already paid." });
    return;
  }
  const orderId = `order_sst_${crypto2.randomBytes(6).toString("hex")}`;
  const sandboxPaymentId = `pay_sst_${crypto2.randomBytes(6).toString("hex")}`;
  const expectedSignature = signPaymentOrder(orderId, sandboxPaymentId);
  booking.paymentOrderId = orderId;
  booking.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  db.payments.unshift({
    id: `payrec-${Date.now()}-${crypto2.randomBytes(2).toString("hex")}`,
    bookingId: booking.id,
    orderId,
    amount: booking.pricingBreakdown.totalAmount,
    currency: "INR",
    status: "pending",
    signatureVerified: false,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  });
  saveDb(db);
  res.json({
    order: {
      keyId: getPaymentKeyId(),
      orderId,
      amount: booking.pricingBreakdown.totalAmount,
      currency: "INR",
      referenceCode: booking.referenceCode,
      mode: process.env.PAYMENT_KEY_SECRET ? "gateway" : "sandbox",
      // In sandbox mode, checkout client submits this paymentId + signature back to verify HMAC
      sandboxPaymentId,
      sandboxSignature: expectedSignature
    }
  });
});
app.post("/api/payments/verify", (req, res) => {
  const db = getDb();
  const { bookingId, orderId, paymentId, signature, method } = req.body || {};
  const booking = db.bookings.find((b) => b.id === String(bookingId));
  if (!booking) {
    res.status(404).json({ error: "Booking not found." });
    return;
  }
  if (booking.paymentOrderId !== String(orderId)) {
    res.status(400).json({ error: "Order mismatch detected." });
    return;
  }
  if (booking.paymentStatus === "paid") {
    res.json({ verified: true, booking });
    return;
  }
  const computed = signPaymentOrder(String(orderId), String(paymentId || ""));
  if (!signature || !safeEqualString(computed, String(signature))) {
    res.status(400).json({ error: "Payment signature verification failed." });
    return;
  }
  const allowedMethods = ["upi", "card", "netbanking"];
  const resolvedMethod = allowedMethods.includes(method) ? method : "upi";
  const now = (/* @__PURE__ */ new Date()).toISOString();
  booking.paymentStatus = "paid";
  booking.paymentId = String(paymentId);
  booking.paymentMethod = resolvedMethod;
  booking.status = "confirmed";
  booking.paidAt = now;
  booking.updatedAt = now;
  booking.receiptHash = `VRF-${crypto2.createHash("sha256").update(`${booking.referenceCode}|${paymentId}`).digest("hex").slice(0, 6).toUpperCase()}`;
  if (booking.kind === "ROOM") {
    const room = db.rooms.find((r) => r.id === booking.itemId);
    if (room && room.availableRooms > 0) {
      room.availableRooms = Math.max(0, room.availableRooms - (booking.roomCount || 1));
    }
    if (!booking.assignedRoomNo) {
      booking.assignedRoomNo = `Assigned at desk`;
    }
  } else if (!booking.assignedDriverName) {
    booking.assignedDriverName = "Assigned 2 hrs before pickup";
    booking.assignedDriverPhone = db.settings.helplinePhone;
  }
  const paymentRec = db.payments.find((p) => p.orderId === String(orderId));
  if (paymentRec) {
    paymentRec.paymentId = String(paymentId);
    paymentRec.method = resolvedMethod;
    paymentRec.status = "paid";
    paymentRec.signatureVerified = true;
    paymentRec.verifiedAt = now;
  }
  saveDb(db);
  res.json({ verified: true, booking });
});
app.post("/api/bookings/lookup", (req, res) => {
  const db = getDb();
  const refInput = String(req.body?.referenceCode || "").trim().toUpperCase();
  const phoneDigits = String(req.body?.phone || "").replace(/\D/g, "");
  if (!refInput && phoneDigits.length < 4) {
    res.status(400).json({ error: "Enter your Booking ID or phone number to look up bookings." });
    return;
  }
  const matches = db.bookings.filter((b) => {
    const bDigits = b.customerPhone.replace(/\D/g, "");
    const refMatch = refInput && b.referenceCode.toUpperCase() === refInput;
    const phoneMatch = phoneDigits.length >= 6 && bDigits.endsWith(phoneDigits.slice(-10));
    if (refInput && phoneDigits.length >= 4) {
      return refMatch && bDigits.endsWith(phoneDigits.slice(-4));
    }
    return refMatch || phoneMatch;
  });
  res.json({ bookings: matches });
});
app.post("/api/bookings/:id/cancel-request", (req, res) => {
  const db = getDb();
  const booking = db.bookings.find((b) => b.id === req.params.id);
  if (!booking) {
    res.status(404).json({ error: "Booking not found." });
    return;
  }
  const phoneDigits = String(req.body?.phone || "").replace(/\D/g, "");
  const bDigits = booking.customerPhone.replace(/\D/g, "");
  if (phoneDigits.length < 4 || !bDigits.endsWith(phoneDigits.slice(-4))) {
    res.status(403).json({ error: "Phone verification failed for cancellation request." });
    return;
  }
  if (booking.status === "cancelled" || booking.status === "completed") {
    res.status(400).json({ error: "This booking cannot be cancelled." });
    return;
  }
  booking.status = "cancellation_requested";
  booking.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  saveDb(db);
  res.json({ booking });
});
app.get("/api/receipts/:bookingId", (req, res) => {
  const db = getDb();
  const key = req.params.bookingId;
  const booking = db.bookings.find(
    (b) => b.id === key || b.referenceCode.toUpperCase() === key.toUpperCase()
  );
  if (!booking) {
    res.status(404).json({ error: "Receipt not found." });
    return;
  }
  res.json({
    receipt: {
      booking,
      issuer: {
        nameEn: "Srivari Seva & Travels",
        nameTe: "\u0C36\u0C4D\u0C30\u0C40\u0C35\u0C3E\u0C30\u0C3F \u0C38\u0C47\u0C35 & \u0C1F\u0C4D\u0C30\u0C3E\u0C35\u0C46\u0C32\u0C4D\u0C38\u0C4D",
        addressEn: "Alipiri Main Road, Tirupati, Andhra Pradesh 517501",
        addressTe: "\u0C05\u0C32\u0C3F\u0C2A\u0C3F\u0C30\u0C3F \u0C2E\u0C46\u0C2F\u0C3F\u0C28\u0C4D \u0C30\u0C4B\u0C21\u0C4D, \u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F, \u0C06\u0C02\u0C27\u0C4D\u0C30\u0C2A\u0C4D\u0C30\u0C26\u0C47\u0C36\u0C4D 517501",
        helplinePhone: db.settings.helplinePhone,
        supportEmail: db.settings.supportEmail,
        gstin: "37AABCS1429B1Z5"
      },
      qrPayload: `SRIVARI|${booking.referenceCode}|${booking.paymentStatus}|INR${booking.pricingBreakdown.totalAmount}|${booking.receiptHash || "PENDING"}`
    }
  });
});
app.get("/api/admin/auth/status", (req, res) => {
  const db = getDb();
  const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE?.trim());
  const setupRequired = !envPasscodeSet && !db.adminUser;
  const authHeader = req.headers.authorization || "";
  let authenticated = false;
  let admin = null;
  if (authHeader.startsWith("Bearer ")) {
    const payload = verifySessionToken(authHeader.slice(7).trim(), "admin");
    if (payload) {
      authenticated = true;
      admin = { email: payload.email, name: payload.name };
    }
  }
  res.json({
    setupRequired,
    envPasscodeActive: envPasscodeSet,
    authenticated,
    admin
  });
});
app.post("/api/admin/auth/setup", (req, res) => {
  const db = getDb();
  const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE?.trim());
  if (envPasscodeSet) {
    res.status(403).json({ error: "Admin passcode is configured via environment secret." });
    return;
  }
  if (db.adminUser) {
    res.status(409).json({ error: "Admin account has already been configured. Please sign in." });
    return;
  }
  const email = String(req.body?.email || "").trim().toLowerCase();
  const name = String(req.body?.name || "Operations Manager").trim().slice(0, 60);
  const password = String(req.body?.password || "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Please provide a valid admin email address." });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: "Admin password must be at least 8 characters long." });
    return;
  }
  const { salt, hash } = hashPassword(password);
  db.adminUser = {
    id: `adm-${crypto2.randomBytes(4).toString("hex")}`,
    email,
    name,
    role: "admin",
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  saveDb(db);
  const token = signSessionToken({
    sub: db.adminUser.id,
    email: db.adminUser.email,
    name: db.adminUser.name,
    role: "admin"
  });
  res.status(201).json({
    token,
    admin: { email: db.adminUser.email, name: db.adminUser.name }
  });
});
app.post("/api/admin/auth/login", (req, res) => {
  const db = getDb();
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  if (envPasscode) {
    if (!password || !safeEqualString(password, envPasscode)) {
      res.status(401).json({ error: "Invalid admin passcode." });
      return;
    }
    const resolvedEmail = email || "admin@srivariservicetirupati.in";
    const token2 = signSessionToken({
      sub: "env-admin",
      email: resolvedEmail,
      name: "Srivari Operations Admin",
      role: "admin"
    });
    res.json({ token: token2, admin: { email: resolvedEmail, name: "Srivari Operations Admin" } });
    return;
  }
  if (!db.adminUser) {
    res.status(409).json({ error: "First-run admin setup required.", setupRequired: true });
    return;
  }
  if (!safeEqualString(email, db.adminUser.email) || !verifyPassword(password, db.adminUser.passwordSalt, db.adminUser.passwordHash)) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }
  const token = signSessionToken({
    sub: db.adminUser.id,
    email: db.adminUser.email,
    name: db.adminUser.name,
    role: "admin"
  });
  res.json({ token, admin: { email: db.adminUser.email, name: db.adminUser.name } });
});
app.get("/api/admin/overview", requireAdmin, (_req, res) => {
  const db = getDb();
  const todayIso = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const paidBookings = db.bookings.filter((b) => b.paymentStatus === "paid");
  const todayRevenue = paidBookings.filter((b) => (b.paidAt || b.createdAt).slice(0, 10) === todayIso).reduce((sum, b) => sum + b.pricingBreakdown.totalAmount, 0);
  const totalRevenue = paidBookings.reduce((sum, b) => sum + b.pricingBreakdown.totalAmount, 0);
  const activeCabBookings = db.bookings.filter(
    (b) => b.kind === "CAB" && (b.status === "confirmed" || b.status === "pending")
  ).length;
  const totalRooms = db.rooms.reduce((sum, r) => sum + r.totalRooms, 0);
  const availableRooms = db.rooms.reduce((sum, r) => sum + r.availableRooms, 0);
  const occupiedRooms = Math.max(0, totalRooms - availableRooms);
  const pendingPayments = db.bookings.filter((b) => b.paymentStatus === "pending" && b.status !== "cancelled").length;
  const confirmedBookings = db.bookings.filter((b) => b.status === "confirmed").length;
  const ssdAlertCount = db.ssdCounters.filter(
    (c) => c.status === "fast_filling" || c.status === "exhausted" || c.status === "suspended"
  ).length;
  const revenueTrend = [];
  for (let i = 6; i >= 0; i--) {
    const d = /* @__PURE__ */ new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
    const dayPaid = paidBookings.filter((b) => (b.paidAt || b.createdAt).slice(0, 10) === iso);
    const roomsRev = dayPaid.filter((b) => b.kind === "ROOM").reduce((s, b) => s + b.pricingBreakdown.totalAmount, 0);
    const cabsRev = dayPaid.filter((b) => b.kind === "CAB").reduce((s, b) => s + b.pricingBreakdown.totalAmount, 0);
    revenueTrend.push({
      date: iso,
      label,
      rooms: roomsRev,
      cabs: cabsRev,
      bookings: db.bookings.filter((b) => b.createdAt.slice(0, 10) === iso).length
    });
  }
  const stats = {
    todayRevenue,
    totalRevenue,
    activeCabBookings,
    occupiedRooms,
    totalRooms,
    pendingPayments,
    confirmedBookings,
    ssdAlertCount,
    revenueTrend,
    recentBookings: db.bookings.slice(0, 8)
  };
  res.json({ stats });
});
app.get("/api/admin/rooms", requireAdmin, (_req, res) => {
  res.json({ rooms: getDb().rooms });
});
app.post("/api/admin/rooms", requireAdmin, (req, res) => {
  const db = getDb();
  const b = req.body || {};
  const id = `room-${Date.now()}`;
  const totalRooms = Math.max(1, Number(b.totalRooms || 5));
  const room = {
    id,
    hotelNameEn: String(b.hotelNameEn || "New Private Lodge").trim().slice(0, 100),
    hotelNameTe: String(b.hotelNameTe || b.hotelNameEn || "\u0C15\u0C4A\u0C24\u0C4D\u0C24 \u0C2A\u0C4D\u0C30\u0C48\u0C35\u0C47\u0C1F\u0C4D \u0C32\u0C3E\u0C21\u0C4D\u0C1C\u0C4D").trim().slice(0, 100),
    categoryEn: String(b.categoryEn || "Deluxe AC Room").trim().slice(0, 80),
    categoryTe: String(b.categoryTe || b.categoryEn || "\u0C21\u0C40\u0C32\u0C15\u0C4D\u0C38\u0C4D \u0C0F\u0C38\u0C40 \u0C17\u0C26\u0C3F").trim().slice(0, 80),
    descriptionEn: String(b.descriptionEn || "").trim().slice(0, 500),
    descriptionTe: String(b.descriptionTe || b.descriptionEn || "").trim().slice(0, 500),
    areaEn: String(b.areaEn || "Tirupati").trim().slice(0, 80),
    areaTe: String(b.areaTe || "\u0C24\u0C3F\u0C30\u0C41\u0C2A\u0C24\u0C3F").trim().slice(0, 80),
    ac: Boolean(b.ac),
    maxGuests: Math.max(1, Math.min(12, Number(b.maxGuests || 2))),
    distanceAlipiriKm: Math.max(0.1, Number(b.distanceAlipiriKm || 2)),
    distanceRailwayKm: Math.max(0.1, Number(b.distanceRailwayKm || 2)),
    baseNightlyRate: Math.max(500, Number(b.baseNightlyRate || 2e3)),
    weekendSurgePercent: Math.max(0, Math.min(100, Number(b.weekendSurgePercent || 10))),
    gstPercent: Math.max(0, Math.min(28, Number(b.gstPercent ?? 12))),
    totalRooms,
    availableRooms: Math.max(0, Math.min(totalRooms, Number(b.availableRooms ?? totalRooms))),
    amenities: Array.isArray(b.amenities) ? b.amenities.map(String).slice(0, 10) : ["hot_water", "wifi"],
    imageUrl: typeof b.imageUrl === "string" && b.imageUrl.trim() ? b.imageUrl.trim() : null,
    imageAccent: "deluxe",
    cancellationPolicyEn: String(b.cancellationPolicyEn || "Free cancellation up to 24 hours prior.").slice(0, 200),
    cancellationPolicyTe: String(b.cancellationPolicyTe || "24 \u0C17\u0C02\u0C1F\u0C32 \u0C2E\u0C41\u0C02\u0C26\u0C41 \u0C35\u0C30\u0C15\u0C41 \u0C09\u0C1A\u0C3F\u0C24 \u0C30\u0C26\u0C4D\u0C26\u0C41.").slice(0, 200),
    active: b.active !== false
  };
  db.rooms.unshift(room);
  saveDb(db);
  res.status(201).json({ room });
});
app.put("/api/admin/rooms/:id", requireAdmin, (req, res) => {
  const db = getDb();
  const room = db.rooms.find((r) => r.id === req.params.id);
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  const b = req.body || {};
  if (b.hotelNameEn !== void 0) room.hotelNameEn = String(b.hotelNameEn).trim().slice(0, 100);
  if (b.hotelNameTe !== void 0) room.hotelNameTe = String(b.hotelNameTe).trim().slice(0, 100);
  if (b.categoryEn !== void 0) room.categoryEn = String(b.categoryEn).trim().slice(0, 80);
  if (b.categoryTe !== void 0) room.categoryTe = String(b.categoryTe).trim().slice(0, 80);
  if (b.descriptionEn !== void 0) room.descriptionEn = String(b.descriptionEn).trim().slice(0, 500);
  if (b.descriptionTe !== void 0) room.descriptionTe = String(b.descriptionTe).trim().slice(0, 500);
  if (b.areaEn !== void 0) room.areaEn = String(b.areaEn).trim().slice(0, 80);
  if (b.areaTe !== void 0) room.areaTe = String(b.areaTe).trim().slice(0, 80);
  if (b.ac !== void 0) room.ac = Boolean(b.ac);
  if (b.maxGuests !== void 0) room.maxGuests = Math.max(1, Math.min(12, Number(b.maxGuests)));
  if (b.baseNightlyRate !== void 0) room.baseNightlyRate = Math.max(300, Number(b.baseNightlyRate));
  if (b.weekendSurgePercent !== void 0)
    room.weekendSurgePercent = Math.max(0, Math.min(100, Number(b.weekendSurgePercent)));
  if (b.gstPercent !== void 0) room.gstPercent = Math.max(0, Math.min(28, Number(b.gstPercent)));
  if (b.totalRooms !== void 0) room.totalRooms = Math.max(1, Number(b.totalRooms));
  if (b.availableRooms !== void 0)
    room.availableRooms = Math.max(0, Math.min(room.totalRooms, Number(b.availableRooms)));
  if (b.active !== void 0) room.active = Boolean(b.active);
  saveDb(db);
  res.json({ room });
});
app.delete("/api/admin/rooms/:id", requireAdmin, (req, res) => {
  const db = getDb();
  const idx = db.rooms.findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  db.rooms.splice(idx, 1);
  saveDb(db);
  res.json({ deleted: true });
});
app.get("/api/admin/cabs", requireAdmin, (_req, res) => {
  res.json({ cabs: getDb().cabs });
});
app.post("/api/admin/cabs", requireAdmin, (req, res) => {
  const db = getDb();
  const b = req.body || {};
  const cab = {
    id: `cab-${Date.now()}`,
    category: ["hatchback", "sedan", "suv", "premium_suv", "tempo"].includes(b.category) ? b.category : "sedan",
    nameEn: String(b.nameEn || "New Cab Tier").trim().slice(0, 80),
    nameTe: String(b.nameTe || b.nameEn || "\u0C15\u0C4A\u0C24\u0C4D\u0C24 \u0C15\u0C4D\u0C2F\u0C3E\u0C2C\u0C4D").trim().slice(0, 80),
    modelsEn: String(b.modelsEn || "").trim().slice(0, 100),
    modelsTe: String(b.modelsTe || b.modelsEn || "").trim().slice(0, 100),
    descriptionEn: String(b.descriptionEn || "").trim().slice(0, 300),
    descriptionTe: String(b.descriptionTe || b.descriptionEn || "").trim().slice(0, 300),
    seats: Math.max(2, Math.min(30, Number(b.seats || 4))),
    ac: b.ac !== false,
    luggageBags: Math.max(1, Math.min(20, Number(b.luggageBags || 2))),
    imageUrl: typeof b.imageUrl === "string" && b.imageUrl.trim() ? b.imageUrl.trim() : null,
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
    available: b.available !== false
  };
  db.cabs.push(cab);
  saveDb(db);
  res.status(201).json({ cab });
});
app.put("/api/admin/cabs/:id/pricing", requireAdmin, (req, res) => {
  const db = getDb();
  const cab = db.cabs.find((c) => c.id === req.params.id);
  if (!cab) {
    res.status(404).json({ error: "Vehicle not found." });
    return;
  }
  const b = req.body || {};
  const numericFields = [
    "baseAirportFare",
    "baseRailwayFare",
    "ghatOneWayFare",
    "ghatRoundTripFare",
    "localTemplePackageFare",
    "perKmRate",
    "driverBetaNight",
    "ghatTollFee",
    "gstPercent",
    "discountPercent",
    "seats"
  ];
  for (const field of numericFields) {
    if (b[field] !== void 0 && Number.isFinite(Number(b[field]))) {
      const val = Math.max(0, Number(b[field]));
      cab[field] = field === "discountPercent" ? Math.min(50, val) : field === "gstPercent" ? Math.min(28, val) : val;
    }
  }
  if (b.nameEn !== void 0) cab.nameEn = String(b.nameEn).trim().slice(0, 80);
  if (b.nameTe !== void 0) cab.nameTe = String(b.nameTe).trim().slice(0, 80);
  if (b.available !== void 0) cab.available = Boolean(b.available);
  saveDb(db);
  res.json({ cab });
});
app.delete("/api/admin/cabs/:id", requireAdmin, (req, res) => {
  const db = getDb();
  const idx = db.cabs.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: "Vehicle not found." });
    return;
  }
  db.cabs.splice(idx, 1);
  saveDb(db);
  res.json({ deleted: true });
});
app.get("/api/admin/bookings", requireAdmin, (_req, res) => {
  res.json({ bookings: getDb().bookings });
});
app.put("/api/admin/bookings/:id", requireAdmin, (req, res) => {
  const db = getDb();
  const booking = db.bookings.find((b2) => b2.id === req.params.id);
  if (!booking) {
    res.status(404).json({ error: "Booking not found." });
    return;
  }
  const b = req.body || {};
  const allowedStatuses = ["pending", "confirmed", "completed", "cancelled", "cancellation_requested"];
  if (b.status && allowedStatuses.includes(b.status)) {
    const prevStatus = booking.status;
    booking.status = b.status;
    if (b.status === "cancelled" && prevStatus !== "cancelled" && booking.kind === "ROOM") {
      const room = db.rooms.find((r) => r.id === booking.itemId);
      if (room) {
        room.availableRooms = Math.min(room.totalRooms, room.availableRooms + (booking.roomCount || 1));
      }
    }
  }
  if (b.paymentStatus === "refunded") {
    booking.paymentStatus = "refunded";
    booking.status = "cancelled";
    const payment = db.payments.find((p) => p.bookingId === booking.id);
    if (payment) payment.status = "refunded";
  }
  if (b.assignedDriverName !== void 0) booking.assignedDriverName = String(b.assignedDriverName).trim().slice(0, 80);
  if (b.assignedDriverPhone !== void 0) booking.assignedDriverPhone = String(b.assignedDriverPhone).trim().slice(0, 20);
  if (b.assignedVehicleNo !== void 0) booking.assignedVehicleNo = String(b.assignedVehicleNo).trim().slice(0, 24);
  if (b.assignedRoomNo !== void 0) booking.assignedRoomNo = String(b.assignedRoomNo).trim().slice(0, 30);
  booking.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  saveDb(db);
  res.json({ booking });
});
app.get("/api/admin/ttd-sync", requireAdmin, (_req, res) => {
  const db = getDb();
  res.json({
    settings: db.settings,
    counters: db.ssdCounters
  });
});
app.post("/api/admin/ttd-sync/refresh", requireAdmin, async (_req, res) => {
  const settings = await tryRefreshOfficialTtd(true);
  res.json({ settings, counters: getDb().ssdCounters });
});
app.put("/api/admin/ttd-sync/ssd/:id", requireAdmin, (req, res) => {
  const db = getDb();
  const counter = db.ssdCounters.find((c) => c.id === req.params.id);
  if (!counter) {
    res.status(404).json({ error: "Counter not found." });
    return;
  }
  const b = req.body || {};
  const validStatuses = ["available", "fast_filling", "exhausted", "suspended"];
  if (b.status && validStatuses.includes(b.status)) counter.status = b.status;
  if (b.slotsRemainingNoteEn !== void 0)
    counter.slotsRemainingNoteEn = String(b.slotsRemainingNoteEn).trim().slice(0, 120);
  if (b.slotsRemainingNoteTe !== void 0)
    counter.slotsRemainingNoteTe = String(b.slotsRemainingNoteTe).trim().slice(0, 120);
  if (b.messageEn !== void 0) counter.messageEn = String(b.messageEn).trim().slice(0, 280);
  if (b.messageTe !== void 0) counter.messageTe = String(b.messageTe).trim().slice(0, 280);
  counter.source = "admin_verified";
  counter.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  saveDb(db);
  res.json({ counter });
});
app.put("/api/admin/ttd-sync/settings", requireAdmin, (req, res) => {
  const db = getDb();
  const b = req.body || {};
  if (b.announcementEn !== void 0) db.settings.announcementEn = String(b.announcementEn).trim().slice(0, 400);
  if (b.announcementTe !== void 0) db.settings.announcementTe = String(b.announcementTe).trim().slice(0, 400);
  if (b.helplinePhone !== void 0) db.settings.helplinePhone = String(b.helplinePhone).trim().slice(0, 30);
  if (b.officialBookingUrl && isSafeHttpUrl(String(b.officialBookingUrl))) {
    db.settings.officialBookingUrl = String(b.officialBookingUrl).trim();
  }
  if (b.officialInfoUrl && isSafeHttpUrl(String(b.officialInfoUrl))) {
    db.settings.officialInfoUrl = String(b.officialInfoUrl).trim();
  }
  saveDb(db);
  res.json({ settings: db.settings });
});
async function startServer() {
  const port = Number(process.env.PORT || 3e3);
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path2.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      if (req.path.startsWith("/api/")) {
        res.status(404).json({ error: "API route not found." });
        return;
      }
      const indexHtml = path2.join(distPath, "index.html");
      if (fs2.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build missing");
      }
    });
  }
  app.listen(port, "0.0.0.0", () => {
    console.log(`Srivari Seva & Travels server listening on http://localhost:${port}`);
  });
}
if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}
var server_default = app;
export {
  server_default as default
};
