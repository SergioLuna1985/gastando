import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { money } from '../../lib/format';
import type { Summary } from '../../types';

const colors = ['#047857', '#38bdf8', '#f59e0b', '#a78bfa', '#f472b6', '#fb7185', '#84cc16', '#14b8a6', '#6366f1', '#f97316', '#64748b', '#ca8a04'];

export function FamilySummary({ data, totalLabel = 'Total gastado este mes' }: { data: Summary; totalLabel?: string }) {
  return <div className="grid gap-6 md:grid-cols-2 md:items-start"><section className="rounded-2xl bg-emerald-900 p-6 text-white"><p className="text-sm text-emerald-100">{totalLabel}</p><p className="mt-2 break-words text-3xl font-bold">{money(data.total)}</p></section><section className="card"><h2 className="text-lg font-semibold">Por categoría</h2>{data.total === 0 ? <p className="py-10 text-center text-sm text-slate-500">No hay gastos para este período.</p> : <><div className="h-56 w-full"><ResponsiveContainer><PieChart><Pie data={data.categories} dataKey="amount" nameKey="category" innerRadius={55} outerRadius={90}>{data.categories.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}</Pie><Tooltip formatter={value => money(Number(value))} /></PieChart></ResponsiveContainer></div><ul className="space-y-3">{data.categories.map((cat, i) => <li key={cat.category} className="flex items-start justify-between gap-3 text-sm"><span className="flex min-w-0 items-center gap-2"><span className="h-3 w-3 shrink-0 rounded-full" style={{ background: colors[i % colors.length] }} />{cat.category}</span><span className="shrink-0 font-semibold">{money(cat.amount)}</span></li>)}</ul></>}</section></div>;
}
