/* A2ZEE RSVP + guestbook receiver. Paste into a Google Sheet's
   Extensions > Apps Script editor. Setup steps are in README.md. */
const TABS = {
  rsvp: { name: 'RSVPs', fields: ['name', 'email', 'phone', 'attending', 'event', 'guests', 'message'] },
  wish: { name: 'Guestbook', fields: ['name', 'message'] }
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const data = JSON.parse(e.postData.contents);
    const tab = Object.prototype.hasOwnProperty.call(TABS, data.type) ? TABS[data.type] : null;
    if (!tab) return reply({ ok: false, error: 'Unknown form' });
    if (data.website) return reply({ ok: true }); // hidden field: only bots fill it in
    if (!String(data.name || '').trim()) return reply({ ok: false, error: 'Name is required' });
    if (data.type === 'wish' && !String(data.message || '').trim()) return reply({ ok: false, error: 'Message is required' });
    lock.waitLock(20000);
    sheet(tab).appendRow([new Date()].concat(tab.fields.map(function (f) { return text(data[f]); })));
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'Could not save' });
  } finally {
    lock.releaseLock();
  }
}

// Public: returns only guestbook messages the couple approved, never RSVPs.
function doGet() {
  const rows = sheet(TABS.wish).getDataRange().getValues().slice(1);
  const wishes = rows
    .filter(function (r) { return String(r[3]).trim().toLowerCase() === 'yes'; })
    .map(function (r) { return { name: String(r[1]), message: String(r[2]) }; })
    .reverse();
  return reply({ ok: true, wishes: wishes });
}

function sheet(tab) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName(tab.name);
  if (!s) {
    s = book.insertSheet(tab.name);
    s.appendRow(['received'].concat(tab.fields, tab === TABS.wish ? ['approved'] : []));
    s.setFrozenRows(1);
  }
  return s;
}

// The leading apostrophe makes Sheets store plain text, so "+233..." keeps its
// plus sign and nobody can submit a formula.
function text(v) { return v === undefined || v === '' ? '' : "'" + String(v).slice(0, 1000); }

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
