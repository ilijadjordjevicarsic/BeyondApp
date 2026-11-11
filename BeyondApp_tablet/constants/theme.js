// Design system for the whole app: colors, text sizes, spacing, corners.
// Professional and calm: thin 1px borders, moderate corners, subtle shadows,
// muted accent colors. Text and touch targets stay comfortably large (many
// users are older). Use these values instead of new numbers / colors.

// Blue and white, based on the official Sri Chinmoy websites
// (srichinmoycentre.org sky, srichinmoyraces.org royal/navy, peacerun.org ink/red).
// Saturation sits between the bright and the softened versions: clearly blue, never neon.
// Green from the original palette returns for start / confirm, and the original
// amber returns for pause, refined into a true gold (less orange, no brown cast)
// that pairs with navy ink: blue and gold.
// Always pair a fill with its "na*" token for text and icons.

export const boje = {
  // Brand blues
  navy: "#1F4677", // titles, end-of-flow emphasis
  primarna: "#2A62B0", // main buttons (Sačuvaj, Dalje), selected tab, links
  primarnaPritisnuta: "#22508F",
  nebo: "#A8D6F2", // clear sky: header, highlights, selected chips
  neboPritisnuto: "#92CAEC",
  plava: "#2F99D0", // accent: progress bars, focus rings (not for small text)
  plavaSvetla: "#EAF2FC", // soft fills, selected rows
  plavaSrednja: "#D2E5F7",
  plavaIvica: "#B4D3EF",
  bela: "#FFFFFF",

  // Green from the original palette: start / confirm / running
  zelena: "#39a94d", // original #23915F, deepened a hair so white text passes AA
  zelenaPritisnuta: "#368c14",
  zelenaSvetla: "#EBF6F0",
  zelenaIvica: "#C5E5D3",
  zelenaTekst: "#196e0f", // green text on white or zelenaSvetla

  // Surfaces and text
  pozadina: "#F4F9FD", // screen background, blue-white
  povrsina: "#FFFFFF", // cards, popups, inputs
  ivica: "#DDE8F3", // card borders, dividers (1px)
  ivicaJaka: "#BED0E3", // input borders (1px)
  tekst: "#132A4E",
  tekstSporedni: "#53688C",

  // Header and panels (LinearGradient-ready stop arrays)
  gradijentZaglavlje: ["#A8D6F2", "#C6E4F7", "#EAF2FC"], // sky fading into white
  gradijentPanel: ["#F7FBFE", "#EAF2FC"], // soft radial glow, centre → edge
  naZaglavlju: "#132A4E",

  // Process states
  aktivno: "#1E8456", // running: dot, stripe, timer text (matches the Start button)
  aktivnoSvetla: "#F1F9F5", // running row background
  pauza: "#f4d07c", // gold: pause button, stripe, dot, "Pauzirano" pill (original #C0842F)
  pauzaPritisnuta: "#e3b542",
  pauzaSvetla: "#ffedd6", // row / card while paused
  pauzaIvica: "#ffdf86",
  pauzaTekst: "#4e3500", // gold text on white or pauzaSvetla

  // End / stop / errors
  crvena: "#cf2323",
  crvenaPritisnuta: "#9A303A",
  crvenaSvetla: "#FCEFF0",
  crvenaSrednja: "#F6DCDF",
  crvenaIvica: "#EEC7CB",
  crvenaTekst: "#B33A45",

  // Warning: same gold family as pause, lighter
  upozorenjeSvetla: "#FDF8EC",
  upozorenjeIvica: "#F0E0B6",
  upozorenjeTekst: "#855F10",

  onemoguceno: "#EDF2F7",
  onemogucenoTekst: "#8D9AAE",

  // Text and icons on fills
  naPrimarnoj: "#FFFFFF",
  naZelenoj: "#FFFFFF",
  naPauzi: "#132A4E", // navy ink on gold, never white
  naCrvenoj: "#FFFFFF",

  // Depth and focus
  sjaj: "rgba(47, 153, 208, 0.28)", // focus ring halo
  senka: "rgba(19, 42, 78, 0.08)", // navy-tinted shadow, never grey
  zatamnjenje: "rgba(19, 42, 78, 0.40)", // behind popups
};

// Old names from earlier versions, so nothing breaks.
Object.assign(boje, {
  jedinstvo: boje.navy,
  plavaTekst: boje.primarna,
});

// Text sizes (readable, not oversized)
export const font = {
  mali: 15, // small labels, badges
  telo: 18, // normal text
  veliki: 19, // buttons, important text
  podnaslov: 24, // section titles
  naslov: 30, // screen / popup titles
  broj: 40, // timers, big numbers
};

// Spacing scale: use only these
export const razmak = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32, xxxl: 48 };

// Corners: small (badges, checkboxes), cards/rows, popups, buttons.
// pill = circle, only for round icon buttons and dots.
export const radijus = { s: 6, m: 8, l: 12, dugme: 8, pill: 999 };

// Heights of touch targets
export const visina = {
  dugme: 54, // every button
  dugmeVeliko: 62, // main action on a screen
  unos: 58, // text inputs
  red: 76, // list rows
};

// Very subtle shadow (cards rely mostly on the 1px border)
export const senka = {
  shadowColor: "#132A4E",
  shadowOpacity: 0.05,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 1,
};
