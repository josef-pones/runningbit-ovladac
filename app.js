"use strict";

// Commands understood by Yahboom's "Bluetooth APP control" hex files for Running:bit.
// Each command is sent over the micro:bit Bluetooth UART service, terminated by "#".

const UART_SERVICE = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
// On the micro:bit, 6E400003 is the characteristic the phone writes to (micro:bit RX).
const UART_RX = "6e400003-b5a3-f393-e0a9-e50e24dcca9e";

// Silent servo commands X1-X4 from the modified programs in hex/ (the original
// Yahboom programs moved the servo on piano keys 1-4 and played a tone with it).
// hold: the robot moves a little on every command, so the key repeats while held.
const ROBOTS = {
  car: {
    name: "A · Autíčko (Pretty car)",
    actions: [
      { code: "X1", label: "Servo", sub: "0°" },
      { code: "X2", label: "Servo", sub: "60°" },
    ],
  },
  clip: {
    name: "B · Robot s klepetem",
    actions: [
      { code: "X1", label: "Otevřít", sub: "klepeto 0°" },
      { code: "X2", label: "Zavřít", sub: "klepeto 60°" },
    ],
  },
  carrier: {
    name: "C · Nosič s lopatou",
    actions: [
      { code: "X1", label: "Lopata nahoru", sub: "drž", hold: true, repeat: 150 },
      { code: "X2", label: "Lopata dolů", sub: "drž", hold: true, repeat: 150 },
      { code: "X4", label: "Úplně nahoru", sub: "lopata" },
      { code: "X3", label: "Na zem", sub: "lopata" },
    ],
    note: "„Drž“ posouvá lopatu po kouscích, dokud tlačítko držíš. Níž než na zem nejde.",
  },
  remover: {
    name: "D · Stěhovák s plošinou",
    actions: [
      { code: "X1", label: "Plošina nahoru", sub: "drž", hold: true, repeat: 150 },
      { code: "X2", label: "Plošina dolů", sub: "drž", hold: true, repeat: 150 },
      { code: "X3", label: "Úplně nahoru", sub: "plošina" },
      { code: "X4", label: "Úplně dolů", sub: "plošina" },
    ],
    note: "„Drž“ posouvá plošinu po kouscích, dokud tlačítko držíš.",
  },
  shooter: {
    name: "E · Střelec",
    actions: [
      { code: "X1", label: "Nabít", sub: "135°" },
      { code: "X2", label: "Hodit", sub: "105°" },
    ],
  },
};

const COLORS = [
  { code: "G", color: "#ff3030", name: "červená" },
  { code: "H", color: "#30d050", name: "zelená" },
  { code: "I", color: "#3070ff", name: "modrá" },
  { code: "J", color: "#ffd400", name: "žlutá" },
  { code: "K", color: "#4b2bd1", name: "indigo" },
  { code: "L", color: "#c040ff", name: "fialová" },
  { code: "M", color: "#000000", name: "zhasnout" },
];

const EFFECTS = [
  { code: "N", label: "Běžící světlo" },
  { code: "P", label: "Kolotoč barev" },
  { code: "Q", label: "Dýchání" },
  { code: "R", label: "Náhodná barva" },
  { code: "W", label: "Vypnout efekt" },
];

const ICONS = [
  { code: "S", label: "🏠 Domeček" },
  { code: "T", label: "😠 Zlobivý" },
  { code: "U", label: "🎵 Nota" },
  { code: "V", label: "🙂 Úsměv" },
  { code: "Z", label: "💀 Blikající lebka" },
  { code: "Y", label: "Zhasnout displej" },
];

const NOTES = [
  { code: "1", label: "C" }, { code: "2", label: "D" }, { code: "3", label: "E" },
  { code: "4", label: "F" }, { code: "5", label: "G" }, { code: "6", label: "A" },
  { code: "7", label: "H" }, { code: "8", label: "C" },
];
const HIGH_NOTES = [
  { code: "B1", label: "C#" }, { code: "B2", label: "D#" }, { code: "B3", label: "F#" },
  { code: "B4", label: "G#" }, { code: "B5", label: "A#" },
];

// A tone blocks the micro:bit for about half a second, so held keys repeat no faster.
const HOLD_REPEAT_MS = 550;

const $ = (sel) => document.querySelector(sel);
const statusEl = $("#status");
const connectBtn = $("#connect");
const logEl = $("#log");

let device = null;
let rxChar = null;
let writeChain = Promise.resolve();
let pending = 0;
let wakeLock = null;

// ---------- Bluetooth ----------

function setStatus(text, cls) {
  statusEl.textContent = text;
  statusEl.className = cls || "";
}

async function connect() {
  if (!navigator.bluetooth) return;
  try {
    setStatus("Hledám…", "busy");
    device = await navigator.bluetooth.requestDevice({
      filters: [{ namePrefix: "BBC micro:bit" }],
      optionalServices: [UART_SERVICE],
    });
    device.addEventListener("gattserverdisconnected", onDisconnected);
    await openGatt();
  } catch (err) {
    console.error(err);
    if (err && err.name === "NotFoundError") {
      setStatus("Nepřipojeno");
    } else {
      setStatus("Chyba: " + (err && err.message ? err.message : err), "");
    }
    rxChar = null;
    updateConnectButton();
  }
}

async function openGatt() {
  setStatus("Připojuji…", "busy");
  const server = await device.gatt.connect();
  const service = await server.getPrimaryService(UART_SERVICE);
  try {
    rxChar = await service.getCharacteristic(UART_RX);
  } catch (e) {
    // Fall back to whichever UART characteristic accepts writes.
    const chars = await service.getCharacteristics();
    rxChar = chars.find((c) => c.properties.write || c.properties.writeWithoutResponse) || null;
  }
  if (!rxChar) throw new Error("micro:bit nemá Bluetooth UART. Nahrál jsi správný hex?");
  setStatus("Připojeno: " + (device.name || "micro:bit"), "on");
  updateConnectButton();
  requestWakeLock();
}

function onDisconnected() {
  rxChar = null;
  writeChain = Promise.resolve();
  pending = 0;
  setStatus("Odpojeno");
  updateConnectButton();
  releaseWakeLock();
}

function disconnect() {
  if (device && device.gatt.connected) device.gatt.disconnect();
}

function updateConnectButton() {
  const on = !!rxChar;
  connectBtn.textContent = on ? "Odpojit" : (device ? "Znovu připojit" : "Připojit");
  connectBtn.classList.toggle("connected", on);
}

connectBtn.addEventListener("click", async () => {
  if (rxChar) {
    disconnect();
  } else if (device && !device.gatt.connected) {
    try { await openGatt(); } catch (e) { console.error(e); await connect(); }
  } else {
    await connect();
  }
});

const encoder = new TextEncoder();

// Recent commands with the time since the previous one, to see what really went out.
const cmdHistory = [];
let lastSentAt = 0;

function logCommand(text) {
  const now = performance.now();
  const gap = lastSentAt ? ((now - lastSentAt) / 1000).toFixed(1) + " s" : "";
  lastSentAt = now;
  cmdHistory.unshift(text + (gap ? "  (+" + gap + ")" : ""));
  cmdHistory.length = Math.min(cmdHistory.length, 8);
  logEl.textContent = cmdHistory.join("\n");
}

function send(code, isRepeat) {
  if (!rxChar) { logCommand(code + "#  (nepřipojeno)"); return; }
  // Drop repeated commands if the link falls behind, so the robot does not keep moving.
  if (pending > 3 || (isRepeat && pending > 0)) return;
  if (!isRepeat) logCommand(code + "#");
  const data = encoder.encode(code + "#");
  pending++;
  writeChain = writeChain
    .then(() => {
      if (!rxChar) return;
      return rxChar.properties.writeWithoutResponse && !rxChar.properties.write
        ? rxChar.writeValueWithoutResponse(data)
        : rxChar.writeValue(data);
    })
    .catch((err) => console.error("write failed", err))
    .finally(() => { pending--; });
}

// ---------- Screen stays on while driving ----------

async function requestWakeLock() {
  try {
    if ("wakeLock" in navigator) wakeLock = await navigator.wakeLock.request("screen");
  } catch (e) { /* not important */ }
}
function releaseWakeLock() {
  if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && rxChar) requestWakeLock();
  if (document.visibilityState === "hidden") stopDriving();
});

// ---------- Buttons ----------

// Presses are tracked with touch events on phones. Calling preventDefault on
// touchstart stops Chrome on Android from turning a long press into a context
// menu or text selection, which would cancel the press while the finger is
// still down (and stop the robot). Mouse events cover computers.
function onPress(el, down, up) {
  const touches = new Set();
  el.addEventListener("touchstart", (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (!touches.size) down();
      touches.add(t.identifier);
    }
  }, { passive: false });
  const touchEnd = (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (touches.delete(t.identifier) && !touches.size) up();
    }
  };
  el.addEventListener("touchend", touchEnd, { passive: false });
  el.addEventListener("touchcancel", touchEnd, { passive: false });

  let mouseDown = false;
  el.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    mouseDown = true;
    down();
  });
  const mouseUp = () => { if (mouseDown) { mouseDown = false; up(); } };
  el.addEventListener("mouseup", mouseUp);
  el.addEventListener("mouseleave", mouseUp);
}

// Press-and-hold driving: send direction on press, "0" (stop) on release.
// While held, the direction is repeated so a lost command cannot leave the robot standing.
const DRIVE_REPEAT_MS = 300;
const heldDrive = []; // stack of {code, el}
let driveTimer = null;

function currentDrive() {
  return heldDrive.length ? heldDrive[heldDrive.length - 1].code : null;
}

function refreshDriveTimer() {
  if (driveTimer) { clearInterval(driveTimer); driveTimer = null; }
  if (heldDrive.length) {
    driveTimer = setInterval(() => {
      const c = currentDrive();
      if (c) send(c, true);
    }, DRIVE_REPEAT_MS);
  }
}

function stopDriving() {
  while (heldDrive.length) heldDrive.pop().el.classList.remove("active");
  refreshDriveTimer();
  send("0");
}

function bindDrive(el) {
  const code = el.dataset.drive;
  onPress(el, () => {
    heldDrive.push({ code, el });
    el.classList.add("active");
    send(code);
    refreshDriveTimer();
  }, () => {
    const i = heldDrive.findIndex((h) => h.el === el);
    if (i < 0) return;
    heldDrive.splice(i, 1);
    el.classList.remove("active");
    const c = currentDrive();
    send(c || "0");
    refreshDriveTimer();
  });
}

// Tap buttons: send once. Hold buttons: repeat while pressed.
function bindTap(el, code, hold, repeatMs) {
  let timer = null;
  onPress(el, () => {
    el.classList.add("active");
    send(code);
    if (hold) timer = setInterval(() => send(code, true), repeatMs || HOLD_REPEAT_MS);
  }, () => {
    el.classList.remove("active");
    if (timer) { clearInterval(timer); timer = null; }
  });
}

function makeButton(parent, cls, html, code, hold, repeatMs) {
  const b = document.createElement("button");
  b.className = cls;
  b.innerHTML = html;
  parent.appendChild(b);
  bindTap(b, code, hold, repeatMs);
  return b;
}

document.querySelectorAll("[data-drive]").forEach(bindDrive);
document.querySelectorAll("[data-send]").forEach((el) => bindTap(el, el.dataset.send, false));
document.addEventListener("contextmenu", (e) => e.preventDefault());

// Robot picker and robot-specific actions
const robotSel = $("#robot");
for (const [key, r] of Object.entries(ROBOTS)) {
  const o = document.createElement("option");
  o.value = key;
  o.textContent = r.name;
  robotSel.appendChild(o);
}
robotSel.value = localStorage.getItem("robot") in ROBOTS ? localStorage.getItem("robot") : "car";

function renderActions() {
  const r = ROBOTS[robotSel.value];
  const box = $("#actions");
  box.innerHTML = "";
  $("#actions-title").textContent = r.name.replace(/^. · /, "");
  for (const a of r.actions) {
    makeButton(box, "big", `${a.label}<small>${a.sub}</small>`, a.code, !!a.hold, a.repeat);
  }
  $("#actions-note").textContent = r.note || "";
}
robotSel.addEventListener("change", () => {
  localStorage.setItem("robot", robotSel.value);
  renderActions();
});
renderActions();

for (const c of COLORS) {
  const b = makeButton($("#colors"), "swatch", "", c.code, false);
  b.style.background = c.color;
  b.title = c.name;
  b.setAttribute("aria-label", c.name);
}
for (const e of EFFECTS) makeButton($("#effects"), "chip", e.label, e.code, false);
for (const i of ICONS) makeButton($("#icons"), "chip", i.label, i.code, false);

// ---------- Custom picture ----------
// Sent as "E" + five base-32 digits, one per row; the left column is the highest bit (16).
const B32 = "0123456789ABCDEFGHIJKLMNOPQRSTUV";
const leds = Array.from({ length: 25 }, () => false);
const ledEls = [];
let drawTimer = null;

function pictureCode(bits) {
  let s = "E";
  for (let r = 0; r < 5; r++) {
    let v = 0;
    for (let c = 0; c < 5; c++) if (bits[r * 5 + c]) v |= 16 >> c;
    s += B32[v];
  }
  return s;
}
function codeToBits(code) {
  const bits = [];
  for (let r = 0; r < 5; r++) {
    const v = B32.indexOf(code[r + 1]);
    for (let c = 0; c < 5; c++) bits.push((v & (16 >> c)) !== 0);
  }
  return bits;
}
// Send the latest picture once the link is free, so quick taps never lose the final state.
function sendPicture() {
  clearTimeout(drawTimer);
  if (rxChar && pending > 0) { drawTimer = setTimeout(sendPicture, 80); return; }
  send(pictureCode(leds));
}
function paint() { leds.forEach((on, i) => ledEls[i].classList.toggle("on", on)); }
function setPicture(bits) { bits.forEach((b, i) => { leds[i] = b; }); paint(); sendPicture(); }

for (let i = 0; i < 25; i++) {
  const b = document.createElement("button");
  b.setAttribute("aria-label", "řádek " + (Math.floor(i / 5) + 1) + ", sloupec " + (i % 5 + 1));
  $("#led-grid").appendChild(b);
  ledEls.push(b);
  onPress(b, () => { leds[i] = !leds[i]; paint(); sendPicture(); }, () => {});
}
onPress($("#draw-clear"), () => setPicture(leds.map(() => false)), () => {});
onPress($("#draw-invert"), () => setPicture(leds.map((b) => !b)), () => {});

function loadSaved() {
  try { return JSON.parse(localStorage.getItem("pictures")) || []; } catch (e) { return []; }
}
function renderSaved() {
  const box = $("#saved-pictures");
  box.textContent = "";
  loadSaved().forEach((code, idx) => {
    const p = document.createElement("button");
    p.className = "pic";
    p.setAttribute("aria-label", "Uložený obrázek " + (idx + 1));
    for (const on of codeToBits(code)) {
      const d = document.createElement("i");
      if (on) d.className = "on";
      p.appendChild(d);
    }
    const del = document.createElement("span");
    del.className = "del";
    del.textContent = "×";
    p.appendChild(del);
    onPress(p, () => {}, () => {});
    p.addEventListener("touchend", (e) => pick(e, del, code, idx));
    p.addEventListener("mouseup", (e) => pick(e, del, code, idx));
    box.appendChild(p);
  });
}
function pick(e, del, code, idx) {
  const t = e.changedTouches ? e.changedTouches[0] : e;
  if (document.elementFromPoint(t.clientX, t.clientY) === del) {
    const list = loadSaved();
    list.splice(idx, 1);
    localStorage.setItem("pictures", JSON.stringify(list));
    renderSaved();
  } else {
    setPicture(codeToBits(code));
  }
}
onPress($("#draw-save"), () => {
  const code = pictureCode(leds);
  const list = loadSaved().filter((c) => c !== code);
  list.unshift(code);
  localStorage.setItem("pictures", JSON.stringify(list.slice(0, 24)));
  renderSaved();
}, () => {});
paint();
renderSaved();
for (const n of NOTES) makeButton($("#piano"), "", n.label, n.code, false);
for (const n of HIGH_NOTES) makeButton($("#piano-high"), "", n.label, n.code, false);

// ---------- Startup ----------

if (!navigator.bluetooth) {
  $("#unsupported").style.display = "block";
  connectBtn.disabled = true;
  setStatus("Bluetooth nedostupný");
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

// Landscape layout sizes the control cards to the screen below the header.
const headerEl = document.querySelector("header");
function updateHeaderHeight() {
  document.documentElement.style.setProperty("--header-h", headerEl.offsetHeight + "px");
}
new ResizeObserver(updateHeaderHeight).observe(headerEl);
updateHeaderHeight();
