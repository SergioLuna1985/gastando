import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, send } from '../../lib/api';
import { money, parseAmount } from '../../lib/format';
import { ErrorText } from '../atoms/ErrorText';

type FixedItem = { id: number; detail: string; dueDate: string | null; lastAmount: number | null; paid: boolean };
type FixedResponse = { month: string; items: FixedItem[] };

function FixedExpenseRow({ item, month }: { item: FixedItem; month: string }) {
  const qc = useQueryClient();
  const [amount, setAmount] = React.useState('');
  const [dueDate, setDueDate] = React.useState(item.dueDate ?? '');
  React.useEffect(() => { setDueDate(item.dueDate ?? ''); }, [item.dueDate, month]);
  const refresh = () => { qc.invalidateQueries({ queryKey: ['fixed-expenses'] }); qc.invalidateQueries({ queryKey: ['mine'] }); qc.invalidateQueries({ queryKey: ['family'] }); };
  const payment = useMutation({
    mutationFn: () => api(`/fixed-expenses/${item.id}/pay`, send('POST', { amount: parseAmount(amount), month })),
    onSuccess: () => { setAmount(''); refresh(); },
    onError: () => { qc.invalidateQueries({ queryKey: ['fixed-expenses'] }); },
  });
  const due = useMutation({
    mutationFn: () => api(`/fixed-expenses/${item.id}/due-date`, send('PATCH', { dueDate: dueDate || null, month })),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fixed-expenses'] }),
  });
  const [year, number] = month.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return <li className="space-y-3 py-4">
    <div className="flex items-start justify-between gap-2"><p className="break-words font-semibold">{item.detail}</p><span className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${item.paid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{item.paid ? 'Pagado' : 'Pendiente'}</span></div>
    <p className="text-sm text-slate-500">Último importe: {item.lastAmount === null ? 'Sin pagos registrados' : money(item.lastAmount)}</p>
    <div className="grid gap-3 md:grid-cols-2">
      <div className="min-w-0">
        <label className="label" htmlFor={`fixed-due-${item.id}`}>Vencimiento de este mes</label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <input id={`fixed-due-${item.id}`} className="input" type="date" min={`${month}-01`} max={`${month}-${lastDay}`} value={dueDate} onChange={event => setDueDate(event.target.value)} />
          <button type="button" className="btn-secondary" disabled={due.isPending || dueDate === (item.dueDate ?? '')} onClick={() => due.mutate()}>Guardar fecha</button>
        </div>
        <p className="mt-1 text-xs text-slate-500">Dejá vacío para volver al vencimiento habitual.</p>
        <ErrorText error={due.error} />
      </div>
      <form className="min-w-0" onSubmit={event => { event.preventDefault(); payment.mutate(); }}>
        <label className="label" htmlFor={`fixed-amount-${item.id}`}>Importe en pesos</label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <input id={`fixed-amount-${item.id}`} className="input" inputMode="decimal" placeholder="Ej. 1500,50" value={amount} onChange={event => setAmount(event.target.value)} disabled={item.paid || payment.isPending} />
          <button className="btn w-full" disabled={item.paid || payment.isPending}>{item.paid ? 'Pago registrado' : 'Registrar pago'}</button>
        </div>
        <ErrorText error={payment.error} />
      </form>
    </div>
  </li>;
}

export function FixedExpenseList() {
  const list = useQuery({ queryKey: ['fixed-expenses'], queryFn: () => api<FixedResponse>('/fixed-expenses'), refetchInterval: 30000 });
  return <section className="card xl:col-span-2"><h2 className="text-lg font-semibold">Gastos fijos mensuales</h2><p className="mt-1 text-sm text-slate-500">Compartidos por toda la familia</p>{list.isLoading && <p className="mt-5 text-sm">Cargando…</p>}<ErrorText error={list.error} />{list.data?.items.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Todavía no hay gastos fijos configurados.</p>}<ul className="divide-y divide-slate-100">{list.data?.items.map(item => <FixedExpenseRow key={`${list.data!.month}-${item.id}`} item={item} month={list.data!.month} />)}</ul></section>;
}
