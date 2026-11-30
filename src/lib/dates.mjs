/** Preserve the author's precision. Never substitute today's date. */
export function isPartialDate(value) {
  if (typeof value !== 'string' || !/^\d{4}(?:-\d{2})?(?:-\d{2})?$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  if (year < 1 || year > 9999) return false;
  if (month !== undefined && (month < 1 || month > 12)) return false;
  if (day !== undefined) {
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (day < 1 || day > days[month - 1]) return false;
  }
  return true;
}
export const isExactDate = value => isPartialDate(value) && value.length === 10;
export function dateKey(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  return isPartialDate(value) ? value : undefined;
}
export function compareDates(a, b) {
  const left = dateKey(a), right = dateKey(b);
  if (!left && !right) return 0;
  if (!left) return 1;
  if (!right) return -1;
  return left.localeCompare(right);
}
export function preciseDateLabel(value, lang = 'zh') {
  const key = dateKey(value);
  if (!key) return lang === 'zh' ? '日期待补充' : 'Date not yet recorded';
  const [year, month, day] = key.split('-').map(Number);
  if (!month) return lang === 'zh' ? `${year} 年` : String(year);
  if (lang === 'zh') return day ? `${year} 年 ${month} 月 ${day} 日` : `${year} 年 ${month} 月`;
  const monthName = new Intl.DateTimeFormat('en', {month: 'short', timeZone: 'UTC'}).format(new Date(Date.UTC(2000, month - 1, 1)));
  return day ? `${monthName} ${day}, ${year}` : `${monthName} ${year}`;
}
