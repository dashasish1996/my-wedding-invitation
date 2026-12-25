/**
 * Google Apps Script that saves RSVPs and blessings into your Google Sheet.
 * Paste this into Extensions > Apps Script. See SETUP.md.
 */

// Optional: your email address to get a mail for every reply. "" = no mail.
const NOTIFY_EMAIL = "";

const TABS = {
  rsvp: { name: "RSVP", headers: ["Received", "Name", "Phone", "Attending", "Guests", "Message"] },
  blessing: { name: "Blessings", headers: ["Received", "Name", "Blessing"] },
};

/** Run this once from the editor: it asks for permission and creates the tabs. */
function setup() {
  getTab(TABS.rsvp);
  getTab(TABS.blessing);
  if (NOTIFY_EMAIL) MailApp.getRemainingDailyQuota();
}

/** Opening the web app URL in a browser shows this. */
function doGet() {
  return reply({ ok: true, message: "RSVP endpoint is working" });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const raw = (e && e.postData && e.postData.contents) || "";
    if (!raw || raw.length > 5000) return reply({ ok: false });
    const data = JSON.parse(raw);
    const name = clean(data.name, 80);
    const message = clean(data.message, 600);
    const isBlessing = data.type === "blessing";
    if (isBlessing ? !message : !name) return reply({ ok: false });

    const row = isBlessing
      ? [new Date(), name, message]
      : [new Date(), name, clean(data.phone, 24), data.attending === "yes" ? "Yes" : "No",
         Math.max(0, Math.min(10, Number(data.guests) || 0)), message];

    lock.waitLock(20000); // two guests replying at once must not collide
    getTab(isBlessing ? TABS.blessing : TABS.rsvp).appendRow(row);
    SpreadsheetApp.flush();
    lock.releaseLock();

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, (isBlessing ? "New blessing from " : "New RSVP from ") + (name || "a guest"),
        row.slice(1).join("\n"));
    }
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function getTab(tab) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(tab.name);
  if (!sheet) {
    sheet = book.insertSheet(tab.name);
    sheet.appendRow(tab.headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, tab.headers.length).setFontWeight("bold");
  }
  return sheet;
}

/** Trims text and stops it being run as a spreadsheet formula. */
function clean(value, max) {
  const text = String(value || "").trim().slice(0, max);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
