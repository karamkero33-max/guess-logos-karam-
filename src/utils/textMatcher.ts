/**
 * Normalizes Arabic and English strings for forgiving quiz comparison.
 * Handles:
 * - Alef forms (أ, إ, آ, ٱ -> ا)
 * - Taa Marbouta and Haa (ة -> ه)
 * - Yaa forms (ى, ئ -> ي)
 * - Strips all Arabic Tashkeel / Diacritics
 * - Removes non-alphanumeric punctuation and extra spaces
 * - Lowercases English characters
 */
export function normalizeAnswerText(text: string): string {
  if (!text) return '';

  return text
    .toLowerCase()
    .trim()
    // Remove Arabic diacritics
    .replace(/[\u064B-\u065F\u0670]/g, '')
    // Normalize Alefs
    .replace(/[أإآٱ]/g, 'ا')
    // Normalize Taa Marbouta
    .replace(/ة/g, 'ه')
    // Normalize Yaa / Alef Maksura
    .replace(/[ىئ]/g, 'ي')
    // Remove symbols and extra whitespace
    .replace(/[-_.,/\\()!?;:'"״]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Checks if user input matches any accepted answer for a logo item.
 */
export function checkAnswerMatch(userInput: string, acceptedAnswers: string[]): boolean {
  const normalizedInput = normalizeAnswerText(userInput);
  if (!normalizedInput) return false;

  return acceptedAnswers.some((ans) => {
    const normalizedTarget = normalizeAnswerText(ans);
    // Direct match
    if (normalizedInput === normalizedTarget) return true;

    // Substring match for lengthy brand names (e.g., "نادي الزمالك" vs "الزمالك")
    if (
      normalizedInput.length >= 3 &&
      (normalizedTarget.includes(normalizedInput) || normalizedInput.includes(normalizedTarget))
    ) {
      return true;
    }

    return false;
  });
}
