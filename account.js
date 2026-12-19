import { getAccount, shipmentService, shipmentStatus, signOut } from "./data.js";

const status = document.getElementById("account-status");
const content = document.getElementById("account-content");
const signOutButton = document.getElementById("sign-out");
const tableWrap = document.querySelector(".account-table-wrap");
const tableBody = document.getElementById("shipments-body");
const empty = document.getElementById("shipment-empty");
const filter = document.getElementById("shipment-filter");
const activityList = document.getElementById("account-activity");
const tabs = Array.from(document.querySelectorAll(".account-tabs [role='tab']"));
const previousTab = document.getElementById("tab-previous");

function statusGroup(shipment) {
  return shipmentStatus(shipment.status, shipment.statusTone).tone;
}

function trackingUrl(shipment) {
  return `tracking.html?number=${encodeURIComponent(shipment.number)}`;
}

function trackingLink(shipment, text) {
  const link = document.createElement("a");
  link.href = trackingUrl(shipment);
  link.textContent = text;
  return link;
}

function routeLabel(shipment) {
  return `${shipment.origin.city} → ${shipment.destination.city}`;
}

function updateStatusLabel(label, shipment) {
  const displayStatus = shipmentStatus(shipment.status, shipment.statusTone);
  label.dataset.group = displayStatus.tone;
  label.textContent = displayStatus.label;
}

function eventLabel(event) {
  return event ? [event.date, event.time, event.zone].filter(Boolean).join(" ") : "";
}

function weightLabel(value) {
  const weight = String(value ?? "").trim();
  if (!weight) return "Not provided";
  return /\bkg\b/i.test(weight) ? weight : `${weight} kg`;
}

function renderAccountDetails(details) {
  const container = document.getElementById("account-details");
  container.replaceChildren();
  for (const label of ["Date of Deposit", "Storage Monthly Fee", "Amount Outstanding", "Next of kin", "Last Payment Made"]) {
    const value = String(details?.[label] ?? "").trim();
    if (!value) continue;
    const item = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label === "Next of kin" ? "Next of Kin" : label;
    description.textContent = value;
    item.append(term, description);
    container.append(item);
  }
  container.hidden = container.childElementCount === 0;
}

function selectTab(selected, moveFocus = false) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
  }
  if (moveFocus) selected.focus();
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    const available = tabs.filter((item) => !item.hidden);
    const index = available.indexOf(tab);
    let next;
    switch (event.key) {
      case "ArrowLeft": next = (index - 1 + available.length) % available.length; break;
      case "ArrowRight": next = (index + 1) % available.length; break;
      case "Home": next = 0; break;
      case "End": next = available.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectTab(available[next], true);
  });
});

function renderFeatured(shipment) {
  if (!shipment) return;

  document.getElementById("featured-service").textContent = shipment.service || shipmentService;
  document.getElementById("featured-route").textContent = routeLabel(shipment);
  updateStatusLabel(document.getElementById("featured-status"), shipment);
  document.getElementById("featured-number").textContent = shipment.number;
  document.getElementById("featured-weight").textContent = weightLabel(shipment.weight);
  document.getElementById("featured-delivery").textContent = eventLabel(shipment.eta) || "Not yet scheduled";
  document.getElementById("featured-update").textContent = eventLabel(shipment.updated) || "No update yet";
  const link = document.getElementById("featured-link");
  link.href = trackingUrl(shipment);
  link.setAttribute("aria-label", `Track shipment ${shipment.number}`);

  document.getElementById("featured-empty").hidden = true;
  document.getElementById("featured-shipment").hidden = false;
}

function renderPrevious(shipments) {
  const group = filter.value;
  const matching = group === "Mix" ? shipments : shipments.filter((shipment) => statusGroup(shipment) === group);
  tableBody.replaceChildren();

  for (const shipment of matching) {
    const row = tableBody.insertRow();
    const number = row.insertCell();
    number.textContent = shipment.number;
    row.insertCell().textContent = routeLabel(shipment);

    const label = document.createElement("span");
    label.className = "account-label";
    updateStatusLabel(label, shipment);
    row.insertCell().append(label);

    const details = row.insertCell();
    if (shipment.referenceHistory === true) {
      const source = document.createElement("span");
      source.className = "account-reference-history";
      source.textContent = "Reference history";
      number.append(source);
    }
    const link = trackingLink(shipment, "Track");
    link.setAttribute("aria-label", `Track shipment ${shipment.number}`);
    details.append(link);
  }

  tableWrap.hidden = matching.length === 0;
  empty.hidden = matching.length > 0;
  empty.textContent = shipments.length ? "No previous shipments match this status." : "There are no previous shipments yet.";
}

function sortTime(value) {
  return Date.parse(value) || 0;
}

function renderActivity(shipments) {
  activityList.replaceChildren();
  const activity = shipments
    .map((shipment) => {
      const event = [...(shipment.events ?? [])].sort((a, b) =>
        sortTime(b.timestamp || b.date) - sortTime(a.timestamp || a.date)
      )[0];
      return event ? { shipment, event } : null;
    })
    .filter(Boolean)
    .sort((a, b) => sortTime(b.event.timestamp || b.event.date) - sortTime(a.event.timestamp || a.event.date))
    .slice(0, 5);

  if (!activity.length) {
    const item = document.createElement("li");
    item.textContent = "Shipment updates will appear here.";
    activityList.append(item);
  }

  for (const { shipment, event } of activity) {
    const item = document.createElement("li");
    const title = document.createElement("strong");
    title.textContent = event.title;
    const locationLabel = document.createElement("span");
    locationLabel.textContent = event.city ? ` · ${event.city}` : "";
    const time = document.createElement("time");
    time.textContent = eventLabel(event);
    if (event.timestamp) time.dateTime = event.timestamp;
    item.append(title, trackingLink(shipment, shipment.number), locationLabel, time);
    activityList.append(item);
  }
}

function renderAccount(account) {
  const { shipments } = account;
  const ordered = [...shipments].sort((a, b) => sortTime(b.createdAt) - sortTime(a.createdAt));
  const actual = ordered.filter((shipment) => shipment.referenceHistory !== true);
  const designated = account.featuredShipmentId
    ? actual.find((shipment) => shipment.id === account.featuredShipmentId)
    : null;
  const featured = designated ?? actual[0];
  const previous = ordered.filter((shipment) => shipment !== featured);
  const showPrevious = account.accountType === "Old" || (!account.accountType && previous.length > 0);
  const trackCurrent = document.getElementById("track-current-shipment");
  if (featured?.number) trackCurrent.href = `tracking.html?number=${encodeURIComponent(featured.number)}`;
  trackCurrent.hidden = !featured?.number;

  document.getElementById("account-name").textContent = account.name || "Shipment overview";
  const company = document.getElementById("account-company");
  company.textContent = account.company || "";
  company.hidden = !account.company;
  const reference = document.getElementById("account-reference");
  reference.textContent = account.accountId || "";
  reference.hidden = !account.accountId;
  document.getElementById("account-identity").hidden = !account.company && !account.accountId;
  const address = document.getElementById("account-address");
  address.textContent = account.receiverAddress || "";
  address.hidden = !account.receiverAddress;
  renderAccountDetails(account.accountDetails);
  document.getElementById("metric-total").textContent = shipments.length;
  const groups = shipments.map(statusGroup);
  document.getElementById("metric-live").textContent = groups.filter((group) => group === "live").length;
  document.getElementById("metric-completed").textContent = groups.filter((group) => group === "completed").length;
  document.getElementById("metric-blocked-cancelled").textContent = groups.filter((group) => group === "blocked" || group === "cancelled").length;
  const referenceCount = shipments.length - actual.length;
  const metricReference = document.getElementById("metric-reference");
  metricReference.hidden = referenceCount === 0;
  metricReference.textContent = `Includes ${referenceCount} reference record${referenceCount === 1 ? "" : "s"}`;

  previousTab.hidden = !showPrevious;
  if (showPrevious) {
    const preferredGroup = shipmentStatus(account.historyView).tone;
    filter.value = preferredGroup === "unknown" ? "Mix" : preferredGroup;
    filter.addEventListener("change", () => renderPrevious(previous));
    renderPrevious(previous);
  }

  renderFeatured(featured);
  renderActivity([featured, ...previous].filter(Boolean).slice(0, 5));
  status.hidden = true;
  content.hidden = false;
  signOutButton.disabled = false;
}

signOutButton.addEventListener("click", async () => {
  signOutButton.disabled = true;
  signOutButton.setAttribute("aria-busy", "true");
  try {
    await signOut();
    content.hidden = true;
    location.replace("login.html");
  } catch {
    status.textContent = "Sign-out could not be completed. Please try again.";
    status.hidden = false;
    signOutButton.disabled = false;
    signOutButton.removeAttribute("aria-busy");
  }
});

window.addEventListener("pagehide", (event) => {
  if (event.persisted) content.hidden = true;
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) location.reload();
});

try {
  const account = await getAccount();
  if (account) {
    renderAccount(account);
  } else {
    location.replace("login.html");
  }
} catch {
  status.textContent = "The customer account could not be opened. ";
  const link = document.createElement("a");
  link.href = "login.html";
  link.textContent = "Return to sign-in";
  status.append(link);
}
