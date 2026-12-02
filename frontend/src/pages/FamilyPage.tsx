import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { FamilySummary } from '../components/organisms/FamilySummary';
import { ReportExpenseList } from '../components/organisms/ReportExpenseList';
import { api } from '../lib/api';
import { ErrorText } from '../components/atoms/ErrorText';
import { todayInBuenosAires } from '../lib/format';
import type { Family, Grouping, Member, ReportPeriod } from '../types';

export function FamilyPage() {

  const [member, setMember] = React.useState('');
  const [grouping, setGrouping] = React.useState('');
  const [initialDate] = React.useState(todayInBuenosAires);
  const [period, setPeriod] = React.useState<ReportPeriod>('monthly');
  const [year, setYear] = React.useState(initialDate.slice(0, 4));
  const [month, setMonth] = React.useState(initialDate.slice(5, 7));
  const validYear = /^\d{4}$/.test(year) && Number(year) >= 2 && Number(year) <= 9998;
  const users = useQuery({ queryKey: ['users'], queryFn: () => api<Member[]>('/users') });
  const groups = useQuery({ queryKey: ['groupings'], queryFn: () => api<Grouping[]>('/groupings') });
  const family = useQuery({ queryKey: ['family', member, grouping, period, year, month], enabled: validYear, queryFn: () => {
    const params = new URLSearchParams();
    params.set('period', period);
    params.set('year', year);
    params.set('month', month);
    if (member) params.set('userId', member);
    if (grouping) params.set('groupingId', grouping);
    const query = params.toString();
    return api<Family>(`/expenses/family${query ? `?${query}` : ''}`);
  } });
  const formatMonth = (value: string) => new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
  const lastMonth = family.data ? new Date(new Date(`${family.data.end}T00:00:00Z`).getTime() - 86400000).toISOString().slice(0, 10) : '';
  const description = family.data ? family.data.period === 'annual' ? `Año ${family.data.year}` : family.data.period === 'interannual' ? `${formatMonth(family.data.start)} a ${formatMonth(lastMonth)}` : formatMonth(family.data.start) : '';
  
  return <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold">Reportes</h1>
              <p className="mt-1 text-sm capitalize text-slate-500">{description ? `Resumen: ${description}` : 'Elegí un período para ver el resumen.'}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div><label htmlFor="report-period" className="label">Período</label><select id="report-period" className="input" value={period} onChange={e => setPeriod(e.target.value as ReportPeriod)}><option value="monthly">Mensual</option><option value="annual">Anual</option><option value="interannual">Interanual (12 meses anteriores)</option></select></div>
              {period !== 'annual' && <div><label htmlFor="report-month" className="label">Mes {period === 'interannual' ? 'de referencia' : ''}</label><select id="report-month" className="input" value={month} onChange={e => setMonth(e.target.value)}>{Array.from({ length: 12 }, (_, index) => { const value = String(index + 1).padStart(2, '0'); return <option key={value} value={value}>{new Intl.DateTimeFormat('es-AR', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2020, index, 1)))}</option>; })}</select></div>}
              <div><label htmlFor="report-year" className="label">Año</label><input id="report-year" className="input" type="number" min="2" max="9998" value={year} onChange={e => setYear(e.target.value)} />{!validYear && <p role="alert" className="text-sm text-red-700">Ingresá un año de cuatro dígitos entre 0002 y 9998.</p>}</div>
            </div>
            {period === 'interannual' && <p className="text-sm text-slate-500">Incluye los 12 meses completos anteriores al mes de referencia; no incluye ese mes.</p>}
            <div className="max-w-xs">
              <label htmlFor="report-grouping" className="label">Agrupación</label>
              <select id="report-grouping" className="input" value={grouping} onChange={e => setGrouping(e.target.value)}>
                <option value="">Todas las agrupaciones y gastos sin agrupación</option>
                {groups.data?.map(item => <option key={item.id} value={item.id}>{item.name}{!item.active ? ' (inactiva)' : ''}</option>)}
              </select>
              <ErrorText error={groups.error} />
            </div>
            <div className="max-w-xs">
              <label htmlFor="member" className="label">Ver gastos de</label>
              <select id="member" className="input" value={member} onChange={e => setMember(e.target.value)}>
                <option value="">Toda la familia</option>
                {users.data?.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
              <ErrorText error={users.error} />
            </div>
            <ErrorText error={family.error} />
            {validYear && family.isLoading && <p>Cargando…</p>}
            {validYear && family.data && <FamilySummary data={family.data} totalLabel="Total del período" />}
            {validYear && grouping && family.data?.historical && <section className="space-y-4"><h2 className="text-xl font-bold">Total histórico de la agrupación</h2><FamilySummary data={family.data.historical} totalLabel="Total de todos los meses" /></section>}
            {validYear && family.data && <ReportExpenseList expenses={family.data.expenses} />}
          </div>;

}
