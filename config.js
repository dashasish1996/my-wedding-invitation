/* ==========================================================================
   WEDDING_CONFIG — the only file you need to edit for text, dates and media.
   Colours and fonts live in styles.css (:root tokens).

   Dates use ISO 8601 WITH the venue's UTC offset (India is +05:30), so every
   guest sees the same moment wherever they are.
   ========================================================================== */

export const WEDDING_CONFIG = {
  /* Colour theme: "sage" (default) | "rani" | "peacock" — see styles.css */
  theme: "sage",

  couple: {
    first: "Asish",
    second: "Priyanka",
  },

  invocation: "॥ श्री गणेशाय नमः ॥", // "" to hide
  familiesLine: "Together with their families",
  tagline: "are getting married",
  blessing: "With the blessings of our elders, we request the honour of your presence at the wedding celebration of",

  families: {
    first: "Son of Shri Ashok Kumar Dash & Smt. Gayatri Patra",
    second: "Daughter of Shri Brajaraj Nanda & Smt. Meghamala Rath",
  },

  venueCity: "Jayapur, Odisha",

  /* The ceremony: drives the countdown and the scratch card */
 weddingDateISO: "2027-01-26T17:53:00+05:30",
  timeZone: "Asia/Kolkata",
  locale: "en-GB",

  /* motif: "haldi" | "mehndi" | "sangeet" | "wedding" | "reception"
     (picks the illustration AND the tint). image is optional and can be
     .jpg .jpeg .png or .webp: just type the exact file name. */
   events: [
    {
      name: "Haldi", motif: "haldi",
      start: "2027-01-25T09:00:00+05:30", end: "2027-01-25T11:30:00+05:30",
      venue: "NALCO Township Damanjodi", dressCode: "Shades of yellow",
      mapsLink: "https://maps.app.goo.gl/6udLbd5thVaJ5vdc6",
      image: "./assets/event-haldi.webp",
    },
    // {
    //   name: "Mehndi", motif: "mehndi",
    //   start: "2027-02-19T16:00:00+05:30", end: "2027-02-19T19:00:00+05:30",
    //   venue: "Garden Terrace, The Marigold Palace", dressCode: "Greens and florals",
    //   mapsLink: "https://www.google.com/maps/search/?api=1&query=Udaipur+Rajasthan",
    //   image: "./assets/event-mehndi.webp",
    // },
    {
      name: "Sangeet", motif: "sangeet",
      start: "2027-01-25T18:00:00+05:30", end: "2027-01-25T23:00:00+05:30",
      venue: "NALCO Club, Damanjodi", dressCode: "Indo-western glamour",
      mapsLink: "https://maps.app.goo.gl/VtxSjRiMPuDKjAU97",
      image: "./assets/event-sangeet.webp",
    },
    {
      name: "Wedding", motif: "wedding",
      start: "2027-01-26T16:00:00+05:30", end: "2027-01-26T20:00:00+05:30",
      venue: "SS Convention Hall", dressCode: "Traditional Indian",
      mapsLink: "https://maps.app.goo.gl/QWsKegfcUjFi69dT8",
      image: "./assets/event-wedding.webp",
    },
    {
      name: "Wedding Reception", motif: "reception",
      start: "2027-01-27T19:00:00+05:30", end: "2027-01-27T23:00:00+05:30",
      venue: "NALCO Club, Damanjodi", dressCode: "Formal evening wear",
      mapsLink: "https://maps.app.goo.gl/VtxSjRiMPuDKjAU97", // "" = use reception.mapsLink below
      image: "./assets/event-reception.webp",
    },
  ],

  /* Dedicated reception location block — REPLACE with your real venue */
  reception: {
    title: "The reception",
    venueName: "NALCO Club, Damanjodi",
    address: "QW52+3JM, Sector 3, Market Complex, Damanjodi, Odisha 763008, India",
    /* Paste the "Share" link from Google Maps here */
    mapsLink: "https://maps.app.goo.gl/tKzEU9ZptK9ZmcP99",
    /* Used for the embedded map. A place name, address or "lat,lng" */
    mapsQuery: "NALCO Club, Damanjodi",
    embedMap: true,
  },

  /* true = show the "Our moments" photo section, false = hide it completely */
  showGallery: false,

  /* Photos: .jpg .jpeg .png or .webp. Names must match exactly, including
     capitals (photo.JPG is not photo.jpg). Missing files show artwork. */
  gallery: [
    { src: "./assets/moment-1.jpg", caption: "Where it all began" },
    { src: "./assets/moment-2.jpg", caption: "Monsoon walks by the lake" },
    { src: "./assets/moment-3.jpg", caption: "The day she said yes" },
    { src: "./assets/moment-4.jpg", caption: "Two families, one table" },
  ],

  /* Optional artwork overlaid on the drawn courtyard */
  heroImage: "./assets/hero.png",

  /* Background music: save your file as assets/music.mp3 */
  musicUrl: "./assets/music.mp3",
  /* true = music starts when the guest taps "Tap to Open" or "Skip Intro"
     false = music starts only from the music button */
  musicOnOpen: true,

  autoScrollSpeed: 70, // pixels per second

  /* RSVP
     "whatsapp":      opens WhatsApp with the reply typed (guest presses send)
                      AND saves to your Google Sheet if the URL below is set.
     "webhook":       saves to the Google Sheet only.
     "local-preview": sends nothing; guest can copy or share the reply. */
  rsvpMode: "whatsapp",
  /* YOUR number: country code then number, digits only, no + and no leading 0.
     India: "919876543210"   UK: "447700900123" */
  hostWhatsApp: "447438788296",
  /* Google Sheet web app URL ending in /exec (see google-sheet/SETUP.md) */
  rsvpWebhookUrl: "https://script.google.com/macros/s/AKfycbxvvJqbK_slMbZ84xl87f7JCQcb7B9-PhJFiQH4L-38hqT2Mkj3ymcV2tDE0NMFEY9H/exec",
  rsvpByDate: "2027-01-26",

  countdown: {
    title: "Counting down to forever",
    note: "Until the seven vows of our Saat Phere", // line under the boxes
    todayTitle: "Today is the Shubh Vivah",
    marriedTitle: "Happily married",
    marriedNote: "We took our seven vows on", // the date is added after this
  },

  closing: {
    title: "Thank you",
    message: "For your love and blessings. Our celebration will not be complete without you.",
  },
};
