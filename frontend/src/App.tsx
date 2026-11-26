import { AppLayout } from './components/templates/AppLayout';
import { AppHeader } from './components/organisms/AppHeader';
import { auth } from './lib/auth';
import { queryClient } from './lib/queryClient';
import { useUI } from './stores/ui';
import { LoginPage } from './pages/LoginPage';
import { MinePage } from './pages/MinePage';
import { FamilyPage } from './pages/FamilyPage';
import { AdminPage } from './pages/AdminPage';

export function App() {
  const session = auth.useSession();
  const { tab, setTab } = useUI();
  if (session.isPending) return <p className="p-6">Cargando…</p>;
  if (!session.data) return <LoginPage />;
  const isAdmin = (session.data.user as { role?: string }).role === 'admin';
  return <>
          <AppHeader userName={session.data.user.name} isAdmin={isAdmin} tab={tab} setTab={setTab} onSignOut={async () => { await auth.signOut(); queryClient.clear(); setTab('mine'); }} />
          <AppLayout>{tab === 'mine' ? <MinePage /> : tab === 'family' ? <FamilyPage /> : isAdmin ? <AdminPage /> : null}
          </AppLayout>
        </>;
}
