# A2ZEE — The Love Story

Wedding website for Angela Obeng Boateng & Zoddah Wise, 12 & 13 February 2027.

- `index.html`: the sealed envelope. This is the link to share.
- `celebration.html`: the full site. `celebration.html#rsvp` goes straight to the RSVP.
- `js/content.js`: **the file to edit** for engagement details, story, photos, music and the RSVP address.
- `backend/Code.gs`: saves RSVPs and guestbook messages to a Google Sheet.

There is nothing to build. Open `index.html` in a browser, or upload the folder to any static host.

## Turn on RSVP and the guestbook

Both forms stay closed until this is done.

1. Create a Google Sheet. Choose Extensions > Apps Script and replace the code there with `backend/Code.gs`.
2. Choose Deploy > New deployment > Web app. Execute as **Me**, access **Anyone**. Approve the prompts.
3. Copy the web app address (it ends in `/exec`) into `endpoint` in `js/content.js`.
4. Send a test RSVP and check that it appears in the `RSVPs` tab.

Guestbook messages appear on the site once you type `yes` in the `approved` column.
If a guest updates their RSVP, a new row is added; the latest row counts.
Keep the Sheet itself private: it holds guests' emails and phone numbers.
