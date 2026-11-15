// Turns what a player typed (or an answer's name) into a plain comparable form: no accents, no capitals,
// no punctuation, one space between words, and no leading "the", "a" or "an".

export function normalize(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(the|a|an) /, '');
}
