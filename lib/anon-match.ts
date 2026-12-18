/** Pencocokan tebakan nama pengirim anonim. Dipakai server (menentukan) dan pratinjau (lokal). */
export const MAX_GUESSES = 3;

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

/** Cocok bila tebakan sama dengan nama lengkap, atau sama dengan salah satu kata namanya (minimal 3 huruf). */
export function guessMatches(guess: string, fullName: string) {
  const g = normalize(guess);
  if (g.length < 2) return false;
  if (g === normalize(fullName)) return true;
  return fullName.split(/\s+/).some((word) => {
    const n = normalize(word);
    return n.length >= 3 && n === g;
  });
}
