/* ==========================================================================
   app.js — behaviour only. Content: config.js. Artwork: art.js.
   ========================================================================== */
import { WEDDING_CONFIG as C } from "./config.js";
import * as art from "./art.js";
import { BLESSINGS, suggestBlessing } from "./blessings.js";

const $ = (sel) => document.querySelector(sel);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
document.documentElement.classList.add("js");
document.documentElement.dataset.theme = C.theme || "sage";

/* Tiny DOM helper. Config text is always inserted as text, never as HTML. */
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) el.setAttribute(k, v);
  el.append(...kids.filter((k) => k != null));
  return el;
}
/* Only for our own SVG strings from art.js */
const fromSvg = (markup) => {
  const t = document.createElement("template");
  t.innerHTML = markup.trim();
  return t.content.firstChild;
};
/* Optional image laid over artwork; removes itself if the file is missing. */
function optionalImage(src, alt) {
  if (!src) return null;
  const img = h("img", { alt, loading: "lazy", decoding: "async" });
  img.addEventListener("error", () => img.remove());
  img.src = src;
  return img;
}

/* ---------- artwork ---------- */
document.querySelectorAll("[data-art]").forEach((el) => {
  const name = el.dataset.art;
  el.innerHTML = (art[name] || art.icons[name])();
});

/* ---------- dates (always shown in the venue's time zone) ---------- */
const fmt = (iso, options) => new Intl.DateTimeFormat(C.locale, { timeZone: C.timeZone, ...options }).format(new Date(iso));
const longDate = (iso) => fmt(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const time = (iso) => fmt(iso, { hour: "numeric", minute: "2-digit", hour12: true });
const reception = C.events.find((e) => e.motif === "reception");

if (C.showGallery === false) $("#moments").remove();
const countText = {
  title: "Counting down to forever",
  note: "Until the seven vows of our Saat Phere",
  todayTitle: "Today is the Shubh Vivah",
  marriedTitle: "Happily married",
  marriedNote: "We took our seven vows on",
  ...C.countdown,
};
$("#countTitle").textContent = countText.title;

/* ---------- text bindings ---------- */
const coupleShort = `${C.couple.first} & ${C.couple.second}`;
const text = {
  coupleShort,
  first: C.couple.first,
  second: C.couple.second,
  invocation: C.invocation,
  familiesLine: C.familiesLine,
  tagline: C.tagline,
  blessing: C.blessing,
  familyFirst: C.families.first,
  familySecond: C.families.second,
  venueCity: C.venueCity,
  weddingDay: longDate(C.weddingDateISO),
  dateWeekday: fmt(C.weddingDateISO, { weekday: "long" }),
  dateDay: fmt(C.weddingDateISO, { day: "numeric" }),
  dateMonth: fmt(C.weddingDateISO, { month: "long" }),
  dateYear: fmt(C.weddingDateISO, { year: "numeric" }),
  receptionTitle: C.reception.title,
  receptionVenue: C.reception.venueName,
  receptionAddress: C.reception.address,
  receptionWhen: reception ? `${longDate(reception.start)}, ${time(reception.start)}` : "",
  closingTitle: C.closing.title,
  closingMessage: C.closing.message,
};
document.querySelectorAll("[data-bind]").forEach((el) => {
  el.textContent = text[el.dataset.bind] ?? "";
  if (!el.textContent) el.hidden = true;
});
document.title = `${coupleShort} | Wedding invitation`;

/* Hero artwork override */
if (C.heroImage) {
  const img = $("#heroImage");
  img.onload = () => (img.hidden = false);
  img.src = C.heroImage;
}

/* ==========================================================================
   1. Cover and curtain reveal
   ========================================================================== */
const cover = $("#cover");
const invite = $("#invite");
let coverTimers = [];

history.scrollRestoration = "manual";
scrollTo(0, 0);
document.body.classList.add("locked");
invite.inert = true;

function finishOpening() {
  if (cover.classList.contains("gone")) return;
  coverTimers.forEach(clearTimeout);
  cover.classList.add("gone");
  document.body.classList.remove("locked");
  invite.inert = false;
  invite.classList.add("opened");
  $("#autoBtn").hidden = reduceMotion.matches;
  $("#musicBtn").hidden = false;
  startPetals();
}
/* Must run directly inside the tap, or browsers block the sound */
function musicFromTap() {
  if (C.musicOnOpen && C.musicUrl && !playing) toggleMusic(true, false);
}

$("#openBtn").addEventListener("click", () => {
  $("#openBtn").disabled = true;
  musicFromTap();
  if (reduceMotion.matches) {
    finishOpening();
    return;
  }
  cover.classList.add("opening"); // doors swing
  coverTimers = [
    setTimeout(() => { cover.classList.add("parting"); }, 1350), // silk parts
    setTimeout(() => { invite.classList.add("opened"); }, 2500), // names write in
    setTimeout(finishOpening, 3450),
  ];
});
$("#skipBtn").addEventListener("click", () => { musicFromTap(); finishOpening(); });

/* ==========================================================================
   2. Music (off until asked) and auto-scroll
   ========================================================================== */
const musicBtn = $("#musicBtn");
let playing = false, audioEl, audioCtx, chimeTimer;
musicBtn.innerHTML = art.icons.mute();

/* Built-in fallback: a slow pentatonic chime, generated in the browser */
function startChimes() {
  audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
  audioCtx.resume();
  const notes = [293.66, 329.63, 369.99, 440, 493.88, 587.33];
  const pattern = [0, 2, 3, 5, 4, 3, 1, 2, 0, 3, 2, 1];
  let i = 0;
  const play = () => {
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.value = notes[pattern[i++ % pattern.length]];
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.09, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 2.3);
  };
  play();
  chimeTimer = setInterval(play, 750);
}
function setPlaying(on) {
  playing = on;
  musicBtn.setAttribute("aria-pressed", String(on));
  musicBtn.setAttribute("aria-label", on ? "Pause music" : "Play music");
  musicBtn.innerHTML = on ? art.icons.music() : art.icons.mute();
}
async function toggleMusic(on, chimeFallback = true) {
  clearInterval(chimeTimer);
  audioEl?.pause();
  setPlaying(on);
  if (!on) return;
  if (C.musicUrl) {
    audioEl ||= Object.assign(new Audio(C.musicUrl), { loop: true });
    try { await audioEl.play(); }
    catch { // missing or blocked file
      if (!playing) return;
      if (chimeFallback) startChimes(); else setPlaying(false);
    }
  } else startChimes();
}
musicBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  resumeOnReturn = false;
  toggleMusic(!playing);
});
let resumeOnReturn = false;
async function resumeMusic() {
  if (!resumeOnReturn || document.hidden) return;
  await toggleMusic(true, !C.musicUrl);
  if (playing) resumeOnReturn = false;
  /* some phones insist on a touch first, so try again on the next one */
  else addEventListener("click", resumeMusic, { once: true });
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return resumeMusic();
  if (playing) { resumeOnReturn = true; toggleMusic(false); }
});
addEventListener("pageshow", resumeMusic);

const autoBtn = $("#autoBtn");
let scrollFrame = 0;
function stopScroll() {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
  autoBtn.setAttribute("aria-pressed", "false");
}
function startScroll() {
  autoBtn.setAttribute("aria-pressed", "true");
  let last = performance.now(), y = scrollY;
  const step = (now) => {
    y += (C.autoScrollSpeed * Math.min(now - last, 50)) / 1000;
    last = now;
    scrollTo(0, y);
    if (y >= document.documentElement.scrollHeight - innerHeight - 1) return stopScroll();
    scrollFrame = requestAnimationFrame(step);
  };
  scrollFrame = requestAnimationFrame(step);
}
autoBtn.addEventListener("click", () => (scrollFrame ? stopScroll() : startScroll()));
/* Any manual interaction hands control back to the guest */
["wheel", "touchstart", "pointerdown", "keydown"].forEach((type) =>
  addEventListener(type, (e) => { if (scrollFrame && e.target !== autoBtn) stopScroll(); }, { passive: true }),
);

/* ==========================================================================
   3. Countdown
   ========================================================================== */
const dayKey = (date) => new Intl.DateTimeFormat("en-CA", { timeZone: C.timeZone }).format(date);
const target = new Date(C.weddingDateISO);
let countTimer;

function tick() {
  const now = new Date();
  const left = target - now;
  const isToday = dayKey(now) === dayKey(target);
  const isPast = !isToday && left < 0;

  $("#countGrid").hidden = left <= 0;
  if (Number.isNaN(left)) {
    $("#countGrid").hidden = true;
    $("#countNote").textContent = "Date to be announced";
    return clearInterval(countTimer);
  }
  if (isPast) {
    $("#countTitle").textContent = countText.marriedTitle;
    $("#countNote").textContent = `${countText.marriedNote} ${longDate(C.weddingDateISO)}.`;
    return clearInterval(countTimer);
  }
  if (isToday) $("#countTitle").textContent = countText.todayTitle;
  if (left <= 0) {
    $("#countNote").textContent = "The celebrations have begun.";
    return;
  }
  const s = Math.floor(left / 1000);
  const parts = { cdDays: Math.floor(s / 86400), cdHours: Math.floor(s / 3600) % 24, cdMins: Math.floor(s / 60) % 60, cdSecs: s % 60 };
  for (const [id, v] of Object.entries(parts)) $(`#${id}`).textContent = String(v).padStart(2, "0");
  $("#countNote").textContent = isToday ? `We marry at ${time(C.weddingDateISO)}.` : countText.note;
  $("#countSr").textContent = `${parts.cdDays} days and ${parts.cdHours} hours until the wedding`;
}
countTimer = setInterval(tick, 1000);
tick();

/* ==========================================================================
   4. Scratch to reveal
   ========================================================================== */
const heart = $("#heart"), canvas = $("#scratchCanvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });
const W = 300, H = 280;
let scratched = false, lastPoint = null;

/* Resolve a CSS token (including color-mix) to a colour canvas understands */
function token(name) {
  const probe = h("span", { style: `color:var(${name});display:none` });
  document.body.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}
function paintFoil() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = token("--accent-secondary");
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = token("--bg-paper");
  for (let i = 0; i < 260; i++) {
    ctx.globalAlpha = 0.08 + (i % 5) * 0.05;
    ctx.beginPath();
    ctx.arc((i * 137.5) % W, (i * 71.3) % H, 0.8 + (i % 3) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  ctx.font = `600 22px ${getComputedStyle(document.body).getPropertyValue("--font-display")}`;
  ctx.fillText("Scratch here", W / 2, H / 2 - 10);
}
function revealDate() {
  if (scratched) return;
  scratched = true;
  heart.classList.add("done");
  $("#heartFace").removeAttribute("aria-hidden");
  $("#revealBtn").hidden = true;
  $("#revealedNote").textContent = `Save the date: ${longDate(C.weddingDateISO)}`;
  burstPetals();
}
function scratch(e) {
  const r = canvas.getBoundingClientRect();
  const p = { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineWidth = 42;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo((lastPoint || p).x, (lastPoint || p).y);
  ctx.lineTo(p.x + 0.1, p.y);
  ctx.stroke();
  lastPoint = p;
}
function checkProgress() {
  lastPoint = null;
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let clear = 0, total = 0;
  for (let i = 3; i < data.length; i += 64) { total++; if (data[i] < 40) clear++; }
  if (clear / total > 0.42) revealDate();
}
canvas.addEventListener("pointerdown", (e) => { canvas.setPointerCapture(e.pointerId); lastPoint = null; scratch(e); });
canvas.addEventListener("pointermove", (e) => { if (canvas.hasPointerCapture(e.pointerId)) scratch(e); });
canvas.addEventListener("pointerup", checkProgress);
canvas.addEventListener("pointercancel", checkProgress);
$("#revealBtn").addEventListener("click", revealDate);
document.fonts.ready.then(() => { if (!scratched && !lastPoint) paintFoil(); });
paintFoil();

/* ==========================================================================
   5. Events
   ========================================================================== */
const meta = (icon, label, cls = "") => h("p", { class: `meta ${cls}` }, fromSvg(art.icons[icon]()), h("span", {}, label));

for (const ev of C.events) {
  const motif = h("div", { class: "motif-wrap" });
  motif.innerHTML = (art.motifs[ev.motif] || art.motifs.wedding)();
  motif.append(...[optionalImage(ev.image, "")].filter(Boolean));

  const link = ev.mapsLink || C.reception.mapsLink;
  const body = h("div", { class: "arch-body" },
    motif,
    h("h3", {}, ev.name),
    h("p", { class: "when" }, longDate(ev.start)),
    meta("clock", `${time(ev.start)} onwards`),
    meta("pin", ev.venue, "venue"),
    h("p", { class: "dress" }, h("small", {}, "Dress code"), h("b", {}, ev.dressCode), h("span", { class: "swatch" })),
    h("a", { class: "btn ghost", href: link, target: "_blank", rel: "noopener noreferrer", "aria-label": `View on Map: ${ev.name}` },
      fromSvg(art.icons.pin()), "View on Map"),
  );
  const top = h("div", { class: "arch-top" }), bottom = h("div", { class: "arch-bottom" });
  top.innerHTML = bottom.innerHTML = art.archCap();
  $("#eventList").append(h("article", { class: "arch event reveal", "data-motif": ev.motif }, top, body, bottom));
}

/* ==========================================================================
   6. Reception map and address
   ========================================================================== */
$("#mapLink").href = C.reception.mapsLink;

function loadMap() {
  if (!C.reception.embedMap || $("#mapBox iframe")) return;
  if (!navigator.onLine) {
    $("#mapStatus").textContent = "You're offline. The address is below.";
    addEventListener("online", loadMap, { once: true });
    return;
  }
  /* The drawn card stays underneath. If the embed is blocked, guests still
     have the address and the "Open in Google Maps" link below. */
  const frame = h("iframe", {
    title: `Map showing ${C.reception.venueName}`,
    src: `https://www.google.com/maps?q=${encodeURIComponent(C.reception.mapsQuery)}&output=embed`,
    loading: "lazy",
    referrerpolicy: "no-referrer-when-downgrade",
  });
  const giveUp = setTimeout(() => frame.remove(), 10000);
  frame.addEventListener("load", () => clearTimeout(giveUp));
  $("#mapBox").append(frame);
}

let toastTimer;
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
async function copyText(value, done) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const area = h("textarea", { readonly: "" });
    area.value = value;
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    if (!ok) return toast("Couldn't copy. Press and hold the text to copy it.");
  }
  toast(done);
}
$("#copyAddress").addEventListener("click", () =>
  copyText(`${C.reception.venueName}, ${C.reception.address}`, "Address copied"));

/* ==========================================================================
   7. Moments carousel
   ========================================================================== */
function setupCarousel() {
  const track = $("#track"), viewport = $("#viewport"), thumbs = $("#thumbs");
  const slides = C.gallery.length;
  let index = 0;

  C.gallery.forEach((item, i) => {
    const slide = h("figure", { class: "slide", role: "group", "aria-label": `${i + 1} of ${slides}: ${item.caption}`, style: "margin:0" });
    slide.innerHTML = art.momentArt(i);
    const img = optionalImage(item.src, item.caption);
    if (img) { img.draggable = false; slide.append(img); }
    track.append(slide);

    const thumb = h("button", { type: "button", "aria-label": `Show photo: ${item.caption}` });
    thumb.innerHTML = art.momentArt(i);
    const small = optionalImage(item.src, "");
    if (small) { small.addEventListener("load", () => thumb.replaceChildren(small)); small.loading = "eager"; }
    thumb.addEventListener("click", () => go(i));
    thumbs.append(thumb);
  });

  function go(i) {
    if (!slides) return;
    index = (i + slides) % slides;
    track.style.transform = `translateX(${-100 * index}%)`;
    $("#caption").textContent = C.gallery[index].caption;
    [...thumbs.children].forEach((t, n) => t.setAttribute("aria-current", String(n === index)));
    [...track.children].forEach((s, n) => s.setAttribute("aria-hidden", String(n !== index)));
  }
  $("#prevBtn").addEventListener("click", () => go(index - 1));
  $("#nextBtn").addEventListener("click", () => go(index + 1));
  $("#carousel").addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") go(index - 1);
    if (e.key === "ArrowRight") go(index + 1);
  });
  let swipeStart = null;
  viewport.addEventListener("pointerdown", (e) => { swipeStart = e.clientX; viewport.setPointerCapture(e.pointerId); });
  viewport.addEventListener("pointerup", (e) => {
    if (swipeStart == null) return;
    const dx = e.clientX - swipeStart;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    swipeStart = null;
  });
  viewport.addEventListener("pointercancel", () => (swipeStart = null));
  go(0);
}
if (C.showGallery !== false) setupCarousel();

/* ==========================================================================
   8. Scroll reveals
   ========================================================================== */
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("in");
      io.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  const mapIo = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { loadMap(); mapIo.disconnect(); }
  }, { rootMargin: "400px" });
  mapIo.observe($("#mapBox"));
} else {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  loadMap();
}

/* ---------- petals and butterflies ---------- */
let petalsOn = false;
function startPetals() {
  if (petalsOn || reduceMotion.matches) return;
  petalsOn = true;
  for (let i = 0; i < 7; i++) {
    $("#drift").append(h("span", { class: "petal", style: `left:${(i * 29 + 6) % 96}%;animation-delay:${i * 1.3}s;animation-duration:${9 + (i % 4)}s;margin-top:-4px` }));
  }
}
function release(count) {
  if (reduceMotion.matches) return;
  for (let i = 0; i < count; i++) {
    const b = fromSvg(art.butterfly());
    b.style.left = `${30 + Math.random() * 40}%`;
    b.style.animationDelay = `${i * 0.25}s`;
    b.addEventListener("animationend", (e) => { if (e.target === b) b.remove(); });
    $("#drift").append(b);
  }
}
const burstPetals = () => release(5);
const hostPhone = String(C.hostWhatsApp || "").replace(/\D/g, "");
const waUrl = (message) => `https://wa.me/${hostPhone}?text=${encodeURIComponent(message)}`;
const openWhatsApp = (message) => window.open(waUrl(message), "_blank", "noopener");

/* ---------- Google Sheet (or any https endpoint) ---------- */
function sheetUrl() {
  if (C.rsvpMode === "local-preview") return null;
  try {
    const url = new URL(C.rsvpWebhookUrl);
    return url.protocol === "https:" && url.host !== location.host ? url.href : null;
  } catch { return null; }
}
/* Resolves true when saved. text/plain avoids a CORS preflight; keepalive lets
   the request finish even when the phone switches to WhatsApp. */
async function saveToSheet(url, payload) {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...payload, sentAt: new Date().toISOString() }),
      keepalive: true,
      signal: AbortSignal.timeout?.(20000),
    });
    if (!res.ok) return false;
    const body = await res.json().catch(() => ({}));
    return body.ok !== false;
  } catch { return false; }
}

/* ---------- blessing suggestions (part of the RSVP form) ---------- */
const box = $("#rsvpMessage");
let tone = "traditional", lastSuggestion = "";
const hasOwnText = () => box.value.trim() !== "" && box.value !== lastSuggestion;
function fillSuggestion() {
  box.value = lastSuggestion = suggestBlessing(tone, coupleShort);
  $("#suggestRsvp").textContent = "Suggest another";
}
for (const [key, set] of Object.entries(BLESSINGS)) {
  const input = h("input", { type: "radio", name: "tone", value: key });
  input.checked = key === tone;
  /* "click" so that tapping the pre-selected style also gives a suggestion */
  input.addEventListener("click", () => { tone = key; if (!hasOwnText()) fillSuggestion(); });
  $("#tones").append(h("label", {}, input, h("span", {}, set.label)));
}
$("#suggestRsvp").addEventListener("click", () => {
  if (hasOwnText() && !confirm("Replace your message with a suggestion?")) return;
  fillSuggestion();
});

/* The button at the end of the page leads back to the one form */
$("#blessBtn").addEventListener("click", () => {
  const goal = $("#rsvpForm").hidden ? $("#summary") : $(".rsvp");
  goal.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
});

/* ==========================================================================
   9. RSVP
   ========================================================================== */
const form = $("#rsvpForm");
let reply = "", attendingYes = true;

if (C.rsvpByDate) $("#rsvpBy").textContent = `Kindly reply by ${fmt(`${C.rsvpByDate}T12:00:00Z`, { day: "numeric", month: "long", year: "numeric" })}`;
form.addEventListener("change", () => { $("#guestField").hidden = form.elements.attending.value === "no"; });

function showSummary(title, note) {
  form.hidden = true;
  $("#summary").hidden = false;
  $("#summaryTitle").textContent = title;
  $("#summaryNote").textContent = note;
  $("#summaryText").textContent = reply;
  $("#icsBtn").hidden = !attendingYes;
  $("#waLink").href = waUrl(reply);
  $("#summary").focus();
}

/* ---------- phone: India by default ---------- */
const codeSelect = $("#countryCode"), phoneInput = $("#rsvpPhone");
codeSelect.value = C.defaultCountryCode || "+91";

/* Returns { value } when fine (or empty), otherwise { error } */
function readPhone() {
  const raw = phoneInput.value.trim();
  if (!raw) return { value: "" };
  if (/[^\d\s()+.-]/.test(raw)) return { error: "Use digits only in the phone number." };

  let code = codeSelect.value;
  let digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+") || raw.startsWith("00")) { // guest typed the code too
    digits = digits.replace(/^00/, "");
    if (digits.startsWith("91")) { code = "+91"; digits = digits.slice(2); }
    else {
      return digits.length >= 8 && digits.length <= 15
        ? { value: `+${digits}` }
        : { error: "That number doesn't look complete. Check it and try again." };
    }
  }
  if (code === "+91") {
    if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
    return /^[6-9]\d{9}$/.test(digits)
      ? { value: `+91 ${digits}` }
      : { error: "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9." };
  }
  digits = digits.replace(/^0+/, "");
  return digits.length >= 6 && digits.length <= 12
    ? { value: `${code} ${digits}` }
    : { error: "That number doesn't look right for the country code chosen." };
}
function showPhoneError(message = "") {
  $("#phoneError").textContent = message;
  phoneInput.toggleAttribute("aria-invalid", Boolean(message));
}
phoneInput.addEventListener("blur", () => showPhoneError(readPhone().error));
phoneInput.addEventListener("input", () => showPhoneError());
codeSelect.addEventListener("change", () => showPhoneError(phoneInput.value && readPhone().error));

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.name = data.name.trim();
  attendingYes = data.attending === "yes";
  const guests = Number(data.guests);

  if (!data.name) { $("#formError").textContent = "Please enter your name."; form.elements.name.focus(); return; }
  if (attendingYes && !(Number.isInteger(guests) && guests >= 1 && guests <= 10)) {
    $("#formError").textContent = "Enter a number of guests from 1 to 10."; form.elements.guests.focus(); return;
  }
  const phone = readPhone();
  showPhoneError(phone.error);
  if (phone.error) { phoneInput.focus(); return; }
  data.phone = phone.value;
  delete data.countryCode;
  $("#formError").textContent = "";

  reply = [
    `RSVP for ${coupleShort}`,
    `Name: ${data.name}`,
    data.phone && `Phone: ${data.phone}`,
    `Attending: ${attendingYes ? "Joyfully accept" : "Regretfully decline"}`,
    attendingYes && `Guests: ${guests}`,
    data.message && `Message: ${data.message}`,
  ].filter(Boolean).join("\n");

  const url = sheetUrl();
  const useWhatsApp = C.rsvpMode === "whatsapp" && hostPhone;
  delete data.tone;
  if (!url && C.rsvpMode !== "local-preview") console.warn("Sheet not saved: rsvpWebhookUrl is empty or not an https address.");
  const saving = url
    ? saveToSheet(url, { ...data, type: "rsvp", guests: attendingYes ? guests : 0 })
    : null;
  release(3);

  if (useWhatsApp) {
    openWhatsApp(reply); // same tap as above, so it isn't blocked
    showSummary("Press send in WhatsApp", "Your reply reaches us once you send it. If WhatsApp didn't open, use the button below.");
    if (saving) {
      $("#summaryNote").textContent = (await saving)
        ? "We've saved your reply. Please also press send in WhatsApp."
        : "We couldn't save your reply online. Please press send in WhatsApp so we get it.";
    }
    return;
  }
  if (!saving) {
    showSummary("Your reply is ready", "It hasn't been sent yet. Share it with us on WhatsApp, or copy it.");
    return;
  }
  const button = $("#sendBtn");
  button.disabled = true;
  button.textContent = "Sending";
  if (await saving) showSummary("RSVP sent", "Thank you. We have your reply.");
  else showSummary("Your reply didn't send", "Please share it with us on WhatsApp, or copy it.");
  button.disabled = false;
  button.textContent = "Send RSVP & blessing";
});
$("#editRsvp").addEventListener("click", () => { $("#summary").hidden = true; form.hidden = false; form.elements.name.focus(); });
$("#copyRsvp").addEventListener("click", () => copyText(reply, "Reply copied"));

/* ---------- calendar (.ics), built locally ---------- */
const icsDate = (iso) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
const icsText = (v) => String(v).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
/* RFC 5545: lines are folded at 75 octets */
function fold(line) {
  const enc = new TextEncoder();
  let out = "", bytes = 0;
  for (const ch of line) {
    const size = enc.encode(ch).length;
    if (bytes + size > 74) { out += "\r\n "; bytes = 1; }
    out += ch;
    bytes += size;
  }
  return out;
}
$("#icsBtn").addEventListener("click", () => {
  const stamp = icsDate(new Date().toISOString());
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invite//EN", "CALSCALE:GREGORIAN"];
  C.events.forEach((ev, i) => lines.push(
    "BEGIN:VEVENT",
    `UID:${icsDate(ev.start)}-${i}@wedding-invite`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${icsDate(ev.start)}`,
    `DTEND:${icsDate(ev.end)}`,
    `SUMMARY:${icsText(`${ev.name}: ${coupleShort}`)}`,
    `LOCATION:${icsText(`${ev.venue}, ${C.venueCity}`)}`,
    `DESCRIPTION:${icsText(`Dress code: ${ev.dressCode}`)}`,
    "END:VEVENT",
  ));
  lines.push("END:VCALENDAR");
  const blob = new Blob([lines.map(fold).join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
  const a = h("a", { href: URL.createObjectURL(blob), download: "wedding-celebrations.ics" });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
});
