export type ReportPeriod = 'monthly' | 'annual' | 'interannual';

export function reportRange(period: ReportPeriod, year: number, month: number) {
  const monthText = String(month).padStart(2, '0');
  if (period === 'annual') return { start: `${String(year).padStart(4, '0')}-01-01`, end: `${String(year + 1).padStart(4, '0')}-01-01` };
  if (period === 'interannual') return { start: `${String(year - 1).padStart(4, '0')}-${monthText}-01`, end: `${String(year).padStart(4, '0')}-${monthText}-01` };
  return { start: `${String(year).padStart(4, '0')}-${monthText}-01`, end: `${String(month === 12 ? year + 1 : year).padStart(4, '0')}-${String(month === 12 ? 1 : month + 1).padStart(2, '0')}-01` };
}
