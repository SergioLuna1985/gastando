import { date, money } from '../../lib/format';
import type { Family } from '../../types';

export function ReportExpenseList({ expenses }: { expenses: Family['expenses'] }) {
  return <section className="card">
    <h2 className="text-lg font-semibold">Detalle de gastos</h2>
    {expenses.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">No hay gastos para los filtros seleccionados.</p> :
      <ul className="mt-3 divide-y divide-slate-100">{expenses.map(item => <li key={item.id} className="py-4">
        <p className="break-words font-medium">{item.category}</p>
        {item.detail && <p className="mt-1 break-words text-sm text-slate-600">{item.detail}</p>}
        <p className="mt-1 text-xs text-slate-500">{date(item.expenseDate)} · {item.userName}</p>
        {item.groupingName && <p className="mt-1 break-words text-xs text-slate-500">{item.groupingName}</p>}
        <p className="mt-1 font-semibold text-emerald-800">{money(item.amount)}</p>
      </li>)}</ul>}
  </section>;
}
