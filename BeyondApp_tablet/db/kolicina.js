// Rules for the quantity field in the "stop process" popup.
// - "kom" (komad): whole numbers only, a decimal can't even be typed.
// - "kg": decimals allowed when typed (comma or dot, up to 3 decimals).
// - The + / - buttons always work in whole numbers:
//     + on a decimal rounds UP     (2,3 -> 3), otherwise adds 1
//     - on a decimal drops it      (2,3 -> 2), otherwise subtracts 1

// Text -> number ("12,5" and "12.5" both work; "" -> 0)
export const uBroj = (tekst) =>
  Number(String(tekst ?? "").replace(",", ".")) || 0;

// Pieces: digits only, no leading zeros ("05" -> "5"); "" allowed while typing
export const ocistiKom = (tekst) =>
  String(tekst ?? "")
    .replace(/[^0-9]/g, "")
    .replace(/^0+(?=\d)/, "");

// Kilograms: digits and ONE decimal separator (the one typed is kept),
// at most 3 decimals, no leading zeros (",5" -> "0,5", "007" -> "7")
export const ocistiKg = (tekst) => {
  let s = String(tekst ?? "").replace(/[^0-9.,]/g, "");
  const i = s.search(/[.,]/);
  if (i >= 0) {
    s = s.slice(0, i + 1) + s.slice(i + 1).replace(/[.,]/g, "");
    s = s.slice(0, i + 1 + 3);
  }
  s = s.replace(/^0+(?=\d)/, "");
  if (/^[.,]/.test(s)) s = "0" + s;
  return s;
};

// + button
export const korakGore = (tekst) => {
  const n = uBroj(tekst);
  return String(Number.isInteger(n) ? n + 1 : Math.ceil(n));
};

// - button (never below 0)
export const korakDole = (tekst) => {
  const n = uBroj(tekst);
  return String(Math.max(0, Number.isInteger(n) ? n - 1 : Math.floor(n)));
};

// Switching to pieces: just drop the decimal (12,7 -> 12)
export const uKomade = (tekst) => String(Math.floor(uBroj(tekst)));

// When the field is left: "" -> "0", "12," -> "12"
export const zavrsiUnos = (tekst) => {
  const s = String(tekst ?? "").replace(/[.,]$/, "");
  return s === "" ? "0" : s;
};

// For showing: 12.5 -> "12,5", 3 -> "3"
export const prikaziBroj = (n) =>
  String(Math.round((Number(n) || 0) * 1000) / 1000).replace(".", ",");
