// One entry is a complete charge. Multiple entries are individual response charges.
export function sumPages(text: string, optional: boolean, pl: boolean) {
  const invalid = (error: string) => ({ error, hundredths: undefined });
  if (text.length > 12000)
    return invalid(pl ? 'Maksymalnie 12 000 znaków.' : 'Use at most 12,000 characters.');
  if (optional && !text.trim()) return { hundredths: undefined, error: '' };
  const lines = text.trimEnd().split('\n');
  if (lines.length > 1000)
    return invalid(pl ? 'Maksymalnie 1000 stron.' : 'Use at most 1,000 pages.');
  let total = 0;
  for (const [index, raw] of lines.entries()) {
    const value = raw.trim();
    if (!/^\d+(?:[.,]\d{1,2})?$/.test(value)) {
      return invalid(
        pl
          ? `Wiersz ${index + 1}. Wpisz nieujemną liczbę z maks. 2 miejscami po przecinku.`
          : `Line ${index + 1}. Enter a nonnegative number with up to 2 decimal places.`
      );
    }
    total += Math.round(Number(value.replace(',', '.')) * 100);
    if (total > 100000000)
      return invalid(pl ? 'Suma przekracza 1 000 000 RU.' : 'Total exceeds 1,000,000 RU.');
  }
  return { hundredths: total, error: '' };
}
