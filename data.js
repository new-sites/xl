import { webAppUrl } from "./api-config.js";

export const isLiveConfigured = Boolean(webAppUrl.trim());
export const shipmentService = "International Transport Logistics";
export const sampleTrackingNumber = "XL 2026 4827163057";
export const sampleCredentials = Object.freeze({ username: "preview", password: "XpressPreview26" });

const previewSessionKey = "xfl-preview-session";
const liveSessionKey = "xfl-live-session";
const sampleAccount = {
  accountId: "XFL-1042",
  name: "Alex Morgan",
  company: "Harbour Supply Co.",
  featuredShipmentId: sampleTrackingNumber,
  historyView: "Mix"
};

const priorSampleNumbers = {
  XFL26018472: sampleTrackingNumber,
  XFL26018309: "XL 2026 2183605094",
  XFL26018511: "XL 2026 6855110927"
};

const shipments = [
  {
    id: sampleTrackingNumber,
    number: sampleTrackingNumber,
    createdAt: "2026-12-10T07:25:00+11:00",
    reference: "PO-48271",
    service: shipmentService,
    status: "Live",
    statusTone: "live",
    origin: { city: "Sydney, AU", code: "SYD" },
    destination: { city: "Rotterdam, NL", code: "RTM" },
    eta: { date: "15 Dec 2026", time: "09:00–13:00", zone: "CET" },
    updated: { date: "12 Dec 2026", time: "04:15", zone: "SGT" },
    currentLocation: "Departed Singapore Changi Airport, SG",
    pieces: "3 pallets",
    weight: "184 kg",
    checkpoints: [
      { city: "Sydney, AU", code: "SYD", label: "Origin", state: "complete" },
      { city: "Singapore, SG", code: "SIN", label: "Departed hub", state: "complete" },
      { city: "Amsterdam, NL", code: "AMS", label: "Next hub", state: "current" },
      { city: "Rotterdam, NL", code: "RTM", label: "Destination", state: "upcoming" }
    ],
    events: [
      { title: "Departed transfer hub", city: "Singapore, SG", facility: "Changi Air Cargo Centre",
        date: "12 Dec 2026", time: "04:15", zone: "SGT", timestamp: "2026-12-12T04:15:00+08:00", description: "Cargo departed Singapore on its scheduled leg to Amsterdam." },
      { title: "Received at transfer hub", city: "Singapore, SG", facility: "Changi Air Cargo Centre",
        date: "11 Dec 2026", time: "01:10", zone: "SGT", timestamp: "2026-12-11T01:10:00+08:00", description: "The shipment was scanned on arrival and staged for onward transport." },
      { title: "Departed origin airport", city: "Sydney, AU", facility: "Sydney Airport Freight Terminal",
        date: "10 Dec 2026", time: "20:35", zone: "AEDT", timestamp: "2026-12-10T20:35:00+11:00", description: "The shipment left Sydney for its transfer in Singapore." },
      { title: "Cleared for export", city: "Sydney, AU", facility: "Sydney Airport Freight Terminal",
        date: "10 Dec 2026", time: "13:45", zone: "AEDT", timestamp: "2026-12-10T13:45:00+11:00", description: "Export documentation was processed and the shipment was released for loading." },
      { title: "Collected from sender", city: "Sydney, AU", facility: "Ingleburn Collection Depot",
        date: "10 Dec 2026", time: "07:25", zone: "AEDT", timestamp: "2026-12-10T07:25:00+11:00", description: "Three pallets were collected and scanned into the network." }
    ]
  },
  {
    id: "XL 2026 2183605094",
    number: "XL 2026 2183605094",
    createdAt: "2026-12-08T08:58:00+11:00",
    reference: "PO-48136",
    service: shipmentService,
    status: "Completed",
    statusTone: "completed",
    origin: { city: "Melbourne, AU", code: "MEL" },
    destination: { city: "Auckland, NZ", code: "AKL" },
    eta: { date: "9 Dec 2026", time: "14:30", zone: "NZDT" },
    updated: { date: "9 Dec 2026", time: "14:30", zone: "NZDT" },
    currentLocation: "Delivered in Auckland, NZ",
    pieces: "4 cartons",
    weight: "62 kg",
    checkpoints: [
      { city: "Melbourne, AU", code: "MEL", label: "Origin", state: "complete" },
      { city: "Auckland, NZ", code: "AKL", label: "Delivered", state: "complete" }
    ],
    events: [
      { title: "Delivered to recipient", city: "Auckland, NZ", facility: "Auckland",
        date: "9 Dec 2026", time: "14:30", zone: "NZDT", timestamp: "2026-12-09T14:30:00+13:00", description: "The shipment was handed over at the delivery address." },
      { title: "Out for delivery", city: "Auckland, NZ", facility: "Auckland Distribution Depot",
        date: "9 Dec 2026", time: "08:40", zone: "NZDT", timestamp: "2026-12-09T08:40:00+13:00", description: "The local delivery team loaded all four cartons." },
      { title: "Arrived in New Zealand", city: "Auckland, NZ", facility: "Auckland Airport Cargo Terminal",
        date: "8 Dec 2026", time: "19:50", zone: "NZDT", timestamp: "2026-12-08T19:50:00+13:00", description: "Cargo was received from the inbound flight." },
      { title: "Collected from sender", city: "Melbourne, AU", facility: "Melbourne Collection Depot",
        date: "8 Dec 2026", time: "08:58", zone: "AEDT", timestamp: "2026-12-08T08:58:00+11:00", description: "The cartons were scanned at pickup." }
    ]
  },
  {
    id: "XL 2026 6855110927",
    number: "XL 2026 6855110927",
    createdAt: "2026-12-11T11:05:00+10:00",
    reference: "PO-48305",
    service: shipmentService,
    status: "Live",
    statusTone: "live",
    origin: { city: "Brisbane, AU", code: "BNE" },
    destination: { city: "Cairns, AU", code: "CNS" },
    eta: { date: "16 Dec 2026", time: "10:00–16:00", zone: "AEST" },
    updated: { date: "11 Dec 2026", time: "15:20", zone: "AEST" },
    currentLocation: "Pickup scheduled in Brisbane, AU",
    pieces: "2 pallets",
    weight: "120 kg",
    checkpoints: [
      { city: "Brisbane, AU", code: "BNE", label: "Pickup scheduled", state: "current" },
      { city: "Townsville, AU", code: "TSV", label: "Transfer depot", state: "upcoming" },
      { city: "Cairns, AU", code: "CNS", label: "Destination", state: "upcoming" }
    ],
    events: [
      { title: "Pickup scheduled", city: "Brisbane, AU", facility: "Brisbane Dispatch Office",
        date: "11 Dec 2026", time: "15:20", zone: "AEST", timestamp: "2026-12-11T15:20:00+10:00", description: "Pickup is scheduled for 14 Dec 2026. The sender is preparing the pallets for collection." },
      { title: "Booking confirmed", city: "Brisbane, AU", facility: "Brisbane Dispatch Office",
        date: "11 Dec 2026", time: "11:05", zone: "AEST", timestamp: "2026-12-11T11:05:00+10:00", description: "The shipment reference was issued and the road freight booking was confirmed." }
    ]
  },
  {
    id: "XL 2026 4300267128",
    number: "XL 2026 4300267128",
    createdAt: "2026-12-09T02:00:00Z",
    reference: "SAMPLE-PO-003",
    service: shipmentService,
    status: "Live",
    statusTone: "live",
    origin: { city: "Christchurch, NZ", code: "CHC" },
    destination: { city: "Perth, AU", code: "PER" },
    eta: { date: "14 Dec 2026", time: "15:00", zone: "AWST" },
    updated: { date: "11 Dec 2026", time: "16:45", zone: "AEDT" },
    currentLocation: "Arrived in Melbourne, AU",
    pieces: "2 crates",
    weight: "92 kg",
    checkpoints: [
      { city: "Christchurch, NZ", code: "CHC", label: "Origin", state: "complete" },
      { city: "Melbourne, AU", code: "MEL", label: "Transfer hub", state: "current" },
      { city: "Perth, AU", code: "PER", label: "Destination", state: "upcoming" }
    ],
    events: [
      { title: "Arrived at hub", city: "Melbourne, AU", facility: "Melbourne Airport Cargo",
        date: "11 Dec 2026", time: "16:45", zone: "AEDT", timestamp: "2026-12-11T16:45:00+11:00", description: "The crates were scanned at the transfer terminal." },
      { title: "Departed origin airport", city: "Christchurch, NZ", facility: "Christchurch Airport Cargo",
        date: "11 Dec 2026", time: "14:20", zone: "NZDT", timestamp: "2026-12-11T14:20:00+13:00", description: "Cargo departed on the Melbourne service." },
      { title: "Picked up", city: "Christchurch, NZ", facility: "Christchurch Collection Depot",
        date: "10 Dec 2026", time: "10:30", zone: "NZDT", timestamp: "2026-12-10T10:30:00+13:00", description: "Two crates were collected and checked." }
    ]
  }
];

const shipmentStatusLabels = new Map([
  ["live", "Live"],
  ["completed", "Completed"],
  ["blocked", "Blocked"],
  ["cancelled", "Cancelled"],
]);

const legacyShipmentTones = new Map([
  ["in transit", "live"],
  ["in progress", "live"],
  ["in-progress", "live"],
  ["progress", "live"],
  ["awaiting pickup", "live"],
  ["pending", "live"],
  ["delivered", "completed"],
  ["canceled", "cancelled"],
]);

export function shipmentStatus(value, fallbackTone) {
  const label = String(value ?? "").trim();
  const labelKey = label.toLowerCase();
  const toneKey = String(fallbackTone ?? "").trim().toLowerCase();
  const canonicalTone = [labelKey, toneKey].find((key) => shipmentStatusLabels.has(key));
  const tone = canonicalTone ?? legacyShipmentTones.get(labelKey) ?? legacyShipmentTones.get(toneKey) ?? "unknown";
  return {
    tone,
    label: shipmentStatusLabels.get(tone) ?? (label || "Status unavailable"),
  };
}

export function normalizeTrackingNumber(value) {
  return String(value ?? "").trim().toUpperCase().replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s+/g, " ");
}

function trackingKey(value) {
  return normalizeTrackingNumber(value).replace(/[ -]/g, "");
}

async function post(action, fields, endpoint = webAppUrl) {
  const url = new URL(endpoint.trim());
  if (url.protocol !== "https:" || url.username || url.password) {
    throw new Error("The web app needs an HTTPS endpoint.");
  }

  const body = new URLSearchParams(fields);
  body.set("action", action);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { Accept: "application/json" },
      body,
      signal: controller.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer"
    });
    if (!response.ok) throw new Error("The web app could not handle the request.");
    const receipt = await response.json();
    if (typeof receipt?.ok !== "boolean") throw new Error("Invalid web app response.");
    return receipt;
  } finally {
    clearTimeout(timeout);
  }
}

function requireSuccess(receipt) {
  if (!receipt.ok) {
    const error = new Error("The web app rejected the request.");
    error.code = receipt.code;
    throw error;
  }
}

function getLiveSession() {
  const encoded = sessionStorage.getItem(liveSessionKey);
  if (!encoded) return null;
  try {
    const session = JSON.parse(encoded);
    if (typeof session?.token === "string" && session.token && session.expiresAt > Date.now()) {
      return session;
    }
  } catch {
    // Discard cached sessions that cannot be read.
  }
  sessionStorage.removeItem(liveSessionKey);
  return null;
}

export function hasSession() {
  try {
    return isLiveConfigured ? Boolean(getLiveSession()) : sessionStorage.getItem(previewSessionKey) === "active";
  } catch {
    return false;
  }
}

export async function findShipment(number) {
  if (isLiveConfigured) {
    const fields = { number: normalizeTrackingNumber(number) };
    try {
      const session = getLiveSession();
      if (session) fields.token = session.token;
    } catch {
      // Public tracking still works when browser storage is unavailable.
    }
    const receipt = await post("track", fields);
    requireSuccess(receipt);
    if (receipt.shipment === null || typeof receipt.shipment?.number === "string") {
      return receipt.shipment;
    }
    throw new Error("Invalid shipment response.");
  }

  const requested = trackingKey(number);
  const key = priorSampleNumbers[requested] ? trackingKey(priorSampleNumbers[requested]) : requested;
  const match = shipments.find((shipment) => trackingKey(shipment.number) === key);
  return match ? structuredClone(match) : null;
}

export async function signIn(username, password) {
  if (isLiveConfigured) {
    const receipt = await post("login", { username: username.trim(), password });
    if (!receipt.ok && receipt.code === "INVALID_CREDENTIALS") return false;
    requireSuccess(receipt);
    const expiresIn = Number(receipt.expiresIn);
    if (typeof receipt.token !== "string" || !receipt.token || !Number.isFinite(expiresIn) || expiresIn <= 0) {
      throw new Error("Invalid sign-in response.");
    }
    sessionStorage.setItem(liveSessionKey, JSON.stringify({
      token: receipt.token,
      expiresAt: Date.now() + expiresIn * 1000
    }));
    return true;
  }

  if (username.trim().toLowerCase() !== sampleCredentials.username || password !== sampleCredentials.password) {
    return false;
  }
  sessionStorage.setItem(previewSessionKey, "active");
  return true;
}

export async function getAccount() {
  if (isLiveConfigured) {
    const session = getLiveSession();
    if (!session) return null;
    const receipt = await post("account", { token: session.token });
    if (!receipt.ok && receipt.code === "UNAUTHORIZED") {
      sessionStorage.removeItem(liveSessionKey);
      return null;
    }
    requireSuccess(receipt);
    if (!receipt.account || !Array.isArray(receipt.account.shipments)) throw new Error("Invalid account response.");
    return receipt.account;
  }

  if (sessionStorage.getItem(previewSessionKey) !== "active") return null;
  return structuredClone({ ...sampleAccount, shipments });
}

export function signOut() {
  sessionStorage.removeItem(previewSessionKey);
  sessionStorage.removeItem(liveSessionKey);
}

export async function submitEnquiry(fields, override = "") {
  const receipt = await post("enquiry", fields, override.trim() || webAppUrl);
  requireSuccess(receipt);
}
