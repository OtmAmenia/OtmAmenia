/* Retreat content and schedule live here for simple organizer updates. */
const RETREAT_DATE = { year: 2026, month: 12, day: 21 };
const EASTERN_ZONE = "America/New_York";
const SCHEDULE = [
  { start: "09:15", end: "09:30", activity: "Orientation" },
  { start: "09:30", end: "10:45", activity: "Praise and Bible Study 1" },
  { start: "10:45", end: "11:00", activity: "Break" },
  { start: "11:00", end: "12:00", activity: "Q&A" },
  { start: "12:00", end: "13:00", activity: "Lunch" },
  { start: "13:00", end: "14:30", activity: "Activity Stations" },
  { start: "14:30", end: "14:45", activity: "Break" },
  { start: "14:45", end: "16:00", activity: "Praise & Bible Study 2" },
  { start: "16:00", end: "16:30", activity: "Cell Group Sharing" },
  { start: "16:30", end: "17:00", activity: "Dinner" },
  { start: "17:30", end: "19:00", activity: "Praise & Prayer Night" },
  { start: "19:00", end: "19:30", activity: "Reflection Writing & Sharing" }
];
const ZONES = ["America/Anchorage", "America/Los_Angeles", "America/Denver", "America/Chicago", "America/New_York", "America/Halifax", "America/Sao_Paulo", "Atlantic/Azores", "Europe/London", "Europe/Paris", "Europe/Helsinki", "Africa/Johannesburg", "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney", "Pacific/Auckland"];
const config = window.RETREAT_CONFIG || {};
const byId = (id) => document.getElementById(id);
const pad = (num) => String(num).padStart(2, "0");
function partsInZone(date, zone) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(date);
  return Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, Number(part.value)]));
}
// Convert a wall-clock date/time in an IANA zone to an instant without fixed offsets.
function instantInZone(year, month, day, hour, minute, zone) {
  const target = Date.UTC(year, month - 1, day, hour, minute, 0);
  let guess = target;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const shown = partsInZone(new Date(guess), zone);
    const represented = Date.UTC(shown.year, shown.month - 1, shown.day, shown.hour, shown.minute, shown.second);
    const difference = target - represented;
    if (!difference) break;
    guess += difference;
  }
  return new Date(guess);
}
function formatTime(date, zone) {
  return new Intl.DateTimeFormat(undefined, { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(date);
}
function formatLocalDate(date, zone) {
  return new Intl.DateTimeFormat(undefined, { timeZone: zone, weekday: "short", month: "short", day: "numeric" }).format(date);
}
function dateKey(date, zone) {
  const p = partsInZone(date, zone);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}
function prettyZone(zone) {
  try { return new Intl.DateTimeFormat(undefined, { timeZone: zone, timeZoneName: "long" }).formatToParts(new Date("2026-12-21T17:00:00Z")).find((p) => p.type === "timeZoneName")?.value || zone; }
  catch { return zone; }
}
function renderSchedule(zone) {
  byId("local-heading").textContent = zone === EASTERN_ZONE ? "Your selected time" : `${zone.replaceAll("_", " ")} time`;
  byId("detected-zone").textContent = `Selected: ${zone.replaceAll("_", " ")} · ${prettyZone(zone)}`;
  byId("schedule-body").innerHTML = SCHEDULE.map((item) => {
    const [sh, sm] = item.start.split(":").map(Number);
    const [eh, em] = item.end.split(":").map(Number);
    const start = instantInZone(RETREAT_DATE.year, RETREAT_DATE.month, RETREAT_DATE.day, sh, sm, EASTERN_ZONE);
    const end = instantInZone(RETREAT_DATE.year, RETREAT_DATE.month, RETREAT_DATE.day, eh, em, EASTERN_ZONE);
    const localStart = formatTime(start, zone), localEnd = formatTime(end, zone);
    const dateNote = formatLocalDate(start, zone);
    const changedDate = dateKey(start, zone) !== dateKey(start, EASTERN_ZONE);
    return `<tr><td>${formatTime(start, EASTERN_ZONE)} – ${formatTime(end, EASTERN_ZONE)}</td><td>${localStart} – ${localEnd}${changedDate ? ` · <small class="date-note">${dateNote}</small>` : ""}</td><td>${item.activity}</td></tr>`;
  }).join("");
}
function initializeTimeZone() {
  let detected = "America/New_York";
  try { detected = Intl.DateTimeFormat().resolvedOptions().timeZone || detected; } catch { /* use Eastern fallback */ }
  const select = byId("timezone-select");
  const choices = [...new Set([...ZONES, detected])];
  select.innerHTML = choices.map((zone) => `<option value="${zone}">${zone.replaceAll("_", " ")}${zone === detected ? " (detected)" : ""}</option>`).join("");
  select.value = detected;
  renderSchedule(detected);
  select.addEventListener("change", () => renderSchedule(select.value));
  byId("my-time-button").addEventListener("click", () => { select.value = detected; renderSchedule(detected); });
}
function initializeCountdown() {
  const target = instantInZone(RETREAT_DATE.year, RETREAT_DATE.month, RETREAT_DATE.day, 0, 0, EASTERN_ZONE);
  const update = () => {
    let remaining = Math.max(0, target - Date.now());
    const days = Math.floor(remaining / 86400000); remaining %= 86400000;
    const hours = Math.floor(remaining / 3600000); remaining %= 3600000;
    const minutes = Math.floor(remaining / 60000);
    byId("countdown").textContent = Date.now() >= target ? "Today is retreat day" : `${days} days · ${hours} hours · ${minutes} minutes`;
  };
  update(); window.setInterval(update, 60000);
}
function initializeConfig() {
  byId("welcome-message").textContent = config.welcomeMessage || "Welcome! Retreat details will be posted here soon.";
  if (config.flyerPath) { byId("flyer-image").src = config.flyerPath; byId("flyer-link").href = config.flyerPath; byId("flyer-download").href = config.flyerPath; }
  if (config.logoPath) document.querySelectorAll(".brand-mark").forEach((mark) => { mark.innerHTML = `<img src="${config.logoPath}" alt="" style="width:100%;height:100%;object-fit:contain">`; });
  byId("announcement-list").innerHTML = (config.announcements || []).map((item) => `<article class="announcement-card"><span>${item.label}</span><p>${item.text}</p></article>`).join("");
  if (config.googleFormEmbedUrl) {
    byId("form-placeholder").hidden = true;
    byId("form-container").hidden = false;
    byId("form-container").innerHTML = `<iframe title="Private retreat question form" src="${config.googleFormEmbedUrl}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  }
  if (config.protectedZoomInfoUrl) {
    byId("zoom-button").href = config.protectedZoomInfoUrl;
    byId("zoom-button").textContent = "Open private Zoom details ↗";
    byId("zoom-button").classList.remove("is-disabled");
    byId("zoom-button").removeAttribute("aria-disabled");
    byId("zoom-button").target = "_blank";
    byId("zoom-button").rel = "noopener";
  }
}
function initializeMenu() {
  const toggle = document.querySelector(".menu-toggle"), nav = byId("main-nav");
  toggle.addEventListener("click", () => { const open = toggle.getAttribute("aria-expanded") !== "true"; toggle.setAttribute("aria-expanded", String(open)); nav.classList.toggle("open", open); });
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }));
}
initializeConfig(); initializeTimeZone(); initializeCountdown(); initializeMenu();
