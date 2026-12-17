import {
  findShipment, isLiveConfigured, normalizeTrackingNumber, sampleTrackingNumber, shipmentService, shipmentStatus,
} from "./data.js";

const form = document.getElementById("tracking-form");
const input = document.getElementById("tracking-number");
const feedback = document.getElementById("lookup-feedback");
const result = document.getElementById("tracking-result");
const empty = document.getElementById("tracking-empty");
const miss = document.getElementById("tracking-miss");
const sampleButton = document.getElementById("sample-button");
const submitButton = form.querySelector('button[type="submit"]');
const routeStops = document.getElementById("route-stops");
const routeScrollbar = document.getElementById("route-scrollbar");

let lookupPending = false;

const setText = (id, value) => {
  document.getElementById(id).textContent = value;
};

function element(tag, value, className) {
  const item = document.createElement(tag);
  item.textContent = value;
  if (className) item.className = className;
  return item;
}

function clockLabel(mark) {
  return [mark?.time, mark?.zone].filter(Boolean).join(" ");
}

function weightLabel(value) {
  const weight = String(value ?? "").trim();
  if (!weight) return "Not provided";
  return /\bkg\b/i.test(weight) ? weight : `${weight} kg`;
}

function report(message, state = "ready") {
  feedback.textContent = message;
  feedback.hidden = !message;
  feedback.dataset.state = state;
}

function stopItem(stop) {
  const item = element("li", "", "route-stop");
  item.dataset.state = stop.state;
  if (stop.state === "current") item.setAttribute("aria-current", "step");
  const marker = element("span", "", "stop-marker");
  marker.setAttribute("aria-hidden", "true");
  item.append(
    marker,
    element("span", stop.label, "stop-label"),
    element("strong", stop.city, "stop-city"),
    element("span", stop.code, "stop-code"),
  );
  return item;
}

function routeOverflow() {
  return Math.max(0, routeStops.scrollWidth - routeStops.clientWidth);
}

function syncRoutePosition() {
  const overflow = routeOverflow();
  routeScrollbar.value = overflow ? routeStops.scrollLeft / overflow * 100 : 0;
}

function updateRouteScrollbar() {
  const width = routeStops.clientWidth;
  const hasOverflow = width > 0 && routeOverflow() > 0;
  routeScrollbar.hidden = !hasOverflow;
  routeStops.toggleAttribute("data-custom-scrollbar", hasOverflow);
  if (hasOverflow) {
    const thumbWidth = width * width / routeStops.scrollWidth;
    routeScrollbar.style.setProperty("--route-thumb-width", `${thumbWidth}px`);
    syncRoutePosition();
  }
}

routeStops.addEventListener("scroll", syncRoutePosition, { passive: true });
routeScrollbar.addEventListener("input", () => {
  routeStops.scrollLeft = routeScrollbar.valueAsNumber / 100 * routeOverflow();
});
if (typeof ResizeObserver === "function") {
  new ResizeObserver(updateRouteScrollbar).observe(routeStops);
} else {
  window.addEventListener("resize", updateRouteScrollbar);
}

function eventItem(event, index) {
  const item = element("li", "", "scan");
  const time = element("time", "", "scan-time");
  if (event.timestamp) time.dateTime = event.timestamp;
  time.append(
    element("strong", event.date),
    element("span", clockLabel(event)),
  );
  const copy = element("div", "", "scan-copy");
  copy.append(
    element("h4", event.title),
    element("p", event.city ?? "", "scan-place"),
    element("p", event.description, "scan-description"),
  );
  if (index === 0) {
    item.dataset.latest = "";
    copy.prepend(element("span", "Latest update", "latest-tag"));
  }
  item.append(time, copy);
  return item;
}

function renderShipment(shipment, displayStatus) {
  const context = shipment.referenceHistory ? "Reference shipment" : isLiveConfigured ? "Shipment details" : "Shipment preview";
  result.querySelector(".result-heading .tracking-kicker").textContent = context;
  setText("result-title", shipment.number);
  const status = document.getElementById("shipment-status");
  status.textContent = displayStatus.label;
  status.dataset.tone = displayStatus.tone;

  const scan = [shipment.updated?.date, clockLabel(shipment.updated)].filter(Boolean).join(", ");
  const latest = [shipment.currentLocation, scan].filter(Boolean).join(" · ");
  setText("latest-scan", latest || "No update recorded yet");
  setText("delivery-title", "Delivery estimate");
  setText("delivery-date", shipment.eta?.date || "Not yet scheduled");

  const facts = [
    ["Service", shipment.service || shipmentService],
    ["Origin", shipment.origin?.city],
    ["Destination", shipment.destination?.city],
    ["Weight", weightLabel(shipment.weight)],
    ["Receiver’s address", shipment.receiverAddress],
  ];
  document.getElementById("shipment-facts").replaceChildren(
    ...facts.filter(([, value]) => value).map(([label, value]) => {
      const row = element("div", "");
      row.append(element("dt", label), element("dd", value));
      return row;
    }),
  );

  const stops = shipment.checkpoints ?? [];
  const events = shipment.events ?? [];
  routeStops.replaceChildren(
    ...(stops.length ? stops.map(stopItem) : [element("li", "Route checkpoints will appear here when available.")]),
  );
  document.getElementById("shipment-history").replaceChildren(
    ...(events.length ? events.map(eventItem) : [element("li", "No scans recorded yet.")]),
  );
  const scans = events.length;
  setText("event-count", `${scans} ${scans === 1 ? "scan" : "scans"}`);
  result.hidden = false;
  routeStops.scrollLeft = 0;
  updateRouteScrollbar();
}

function setSearchNumber(number) {
  const url = new URL(location.href);
  if (number) url.searchParams.set("number", number);
  else url.searchParams.delete("number");
  history.replaceState(null, "", url);
}

async function lookup(rawNumber, updateAddress = false, trigger = submitButton) {
  if (lookupPending) return;
  const number = normalizeTrackingNumber(rawNumber);
  result.hidden = true;
  empty.hidden = false;
  miss.hidden = true;
  input.removeAttribute("aria-invalid");

  if (!/^[A-Z0-9][A-Z0-9 -]{2,39}$/.test(number)) {
    if (updateAddress) setSearchNumber("");
    report("Enter a tracking number using letters, numbers, or hyphens.", "error");
    input.setAttribute("aria-invalid", "true");
    input.focus();
    return;
  }

  empty.hidden = true;
  if (updateAddress) setSearchNumber(number);
  lookupPending = true;
  submitButton.disabled = true;
  sampleButton.disabled = true;
  trigger.setAttribute("aria-busy", "true");
  report("Looking up shipment…", "loading");
  try {
    const shipment = await findShipment(number);
    if (!shipment) {
      const message = isLiveConfigured
        ? "No shipment was found for this number."
        : "Live tracking is unavailable in this preview. You can try the sample shipment.";
      report(message, "error");
      miss.hidden = false;
      return;
    }
    const displayStatus = shipmentStatus(shipment.status, shipment.statusTone);
    renderShipment(shipment, displayStatus);
    report(`Showing shipment ${shipment.number}. ${displayStatus.label}.`);
    if (updateAddress) result.scrollIntoView({ block: "start" });
  } catch (error) {
    if (error.code === "INVALID_INPUT") {
      report("Check the tracking number on your shipment confirmation.", "error");
      miss.hidden = false;
    } else {
      report("Shipment details are temporarily unavailable. Please try again.", "error");
    }
  } finally {
    lookupPending = false;
    submitButton.disabled = false;
    sampleButton.disabled = false;
    trigger.removeAttribute("aria-busy");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  lookup(input.value, true);
});

sampleButton.addEventListener("click", () => {
  input.value = sampleTrackingNumber;
  lookup(sampleTrackingNumber, true, sampleButton);
});

if (isLiveConfigured) {
  sampleButton.hidden = true;
}

const requestedNumber = new URLSearchParams(location.search).get("number")?.trim();
if (requestedNumber) {
  input.value = requestedNumber;
  lookup(requestedNumber);
}
