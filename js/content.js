/* Everything the couple may need to edit lives in this file.
   Leave a value as "" and the site shows a graceful "coming soon" state. */
window.A2ZEE = {
  // Web address of the Google Apps Script in backend/Code.gs (see README.md).
  // Until this is filled in, RSVP and guestbook entries cannot be received,
  // and the forms say so instead of pretending to send.
  endpoint: "https://script.google.com/macros/s/AKfycbwoSm3jlqSkpeu39lDI4RZko1HsPxbgtCA6dzyYSZ9pElrJa5xK9xjfLvtFhaeZ4jY/exec",

  engagement: {
    venue: "To be confirmed",
    location: "To be confirmed",
    time: "To be confirmed",
    dress: "To be confirmed",
    mapUrl: ""
  },

  maxGuests: 4,

  // Paths to photos, e.g. "assets/photos/couple.jpg"
  // couple can list several: they fade from one to the next.
  photos: { couple: ["assets/photos/couple.jpg", "assets/photos/couple-02.jpg"], met: "", proposal: "" },

  // Each chapter's words. "" keeps the "coming soon" line.
  story: { met: "", connection: "", journey: "", proposal: "" },

  // Add as many as you like. category: prewedding | portraits | engagement | wedding
  // { category: "portraits", src: "assets/photos/01.jpg", alt: "Angela and Zoddah in the garden" }
  gallery: [
    { category: "portraits", src: "assets/photos/portrait-01.jpg", alt: "Angela and Zoddah sharing a playful moment" }
  ],

  // Path to a song you have the right to use, e.g. "assets/song.mp3".
  // The music button stays hidden until this is set.
  music: ""
};
