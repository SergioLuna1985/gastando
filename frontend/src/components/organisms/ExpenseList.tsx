import { Pencil, Trash2 } from 'lucide-react';
import { ErrorText } from '../atoms/ErrorText';
import { date, money } from '../../lib/format';
import type { Expense } from '../../types';

type Props = { expenses: Expense[] | undefined; isLoading: boolean; error: unknown; removeError: unknown; editDisabled?: boolean; onEdit: (item: Expense) => void; onRemove: (id: number) => void };

export function ExpenseList({ expenses, isLoading, error, removeError, editDisabled, onEdit, onRemove }: Props) {
  return <section className="card"><h2 className="text-lg font-semibold">Últimos gastos</h2><p className="mt-1 text-sm text-slate-500">Tus últimos 5 registros</p>{isLoading ? <p className="mt-5 text-sm">Cargando…</p> : <ErrorText error={error} />}{expenses?.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Todavía no registraste gastos.</p>}<ul className="mt-3 divide-y divide-slate-100">{expenses?.map(item => <li key={item.id} className="flex items-center justify-between gap-2 py-4"><div className="min-w-0"><p className="break-words font-medium">{item.category}</p>{item.detail && <p className="mt-1 break-words text-sm text-slate-600">{item.detail}</p>}<p className="mt-1 text-xs text-slate-500">{date(item.expenseDate)}</p>{item.groupingName && <p className="mt-1 break-words text-xs text-slate-500">{item.groupingName}</p>}<p className="mt-1 font-semibold text-emerald-800">{money(item.amount)}</p></div><div className="flex shrink-0"><button className="p-2 text-slate-500 hover:text-emerald-800" aria-label={`Editar gasto de ${item.category}`} disabled={editDisabled} onClick={() => onEdit(item)}><Pencil size={18} /></button><button className="p-2 text-slate-500 hover:text-red-700" aria-label={`Eliminar gasto de ${item.category}`} onClick={() => onRemove(item.id)}><Trash2 size={18} /></button></div></li>)}</ul><ErrorText error={removeError} /></section>;
}
