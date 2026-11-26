import { Wallet, LogOut } from 'lucide-react';
import type { Tab } from '../../types';

type Props = { userName: string; isAdmin: boolean; tab: Tab; setTab: (tab: Tab) => void; onSignOut: () => void };

export function AppHeader({ userName, isAdmin, tab, setTab, onSignOut }: Props) {
  return <header className="sticky top-0 z-10 border-b border-emerald-900 bg-emerald-900 text-white"><div className="mx-auto max-w-5xl px-4"><div className="flex h-14 items-center justify-between gap-3"><div className="flex items-center gap-2 font-bold"><Wallet size={20} /> Gastando</div><div className="flex min-w-0 items-center gap-3"><span className="truncate text-sm text-emerald-100">{userName}</span><button aria-label="Cerrar sesión" title="Cerrar sesión" onClick={onSignOut}><LogOut size={19} /></button></div></div><nav aria-label="Navegación principal" className="flex gap-5 overflow-x-auto text-sm font-medium">{([['mine', 'Mis gastos'], ['family', 'Reportes'], ...(isAdmin ? [['admin', 'Administración']] : [])] as [Tab, string][]).map(([key, label]) => <button key={key} onClick={() => setTab(key)} className={`whitespace-nowrap border-b-2 pb-3 pt-1 ${tab === key ? 'border-emerald-300 text-white' : 'border-transparent text-emerald-200'}`}>{label}</button>)}</nav></div></header>;
}
