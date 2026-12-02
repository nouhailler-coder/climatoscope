/**
 * ClimatOSCOPE — Scientific Formatters
 */

export function formatScientificValue(
  val: number | null | undefined,
  unit: string = '',
  decimals: number = 2,
  language: 'fr' | 'en' = 'fr'
): string {
  if (val === null || val === undefined || isNaN(val)) return '—';
  const locale = language === 'en' ? 'en-US' : 'fr-FR';
  const formatted = val.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return unit ? `${formatted} ${unit}` : formatted;
}

export function formatAnomaly(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return '—';
  const prefix = val > 0 ? '+' : '';
  return `${prefix}${val.toFixed(2)} °C`;
}

export function formatYearOrMonth(timestamp: string, language: 'fr' | 'en' = 'fr'): string {
  if (!timestamp) return '';
  if (timestamp.length === 4) return timestamp;
  if (timestamp.length === 7) {
    const [year, month] = timestamp.split('-');
    const monthNames =
      language === 'en'
        ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        : ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    const mIdx = parseInt(month, 10) - 1;
    return `${monthNames[mIdx] || month} ${year}`;
  }
  return timestamp;
}
