import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Brand } from './Brand';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { NotificationBell } from '../features/NotificationBell';
import { ToastViewport } from '../ui/ToastViewport';

export function AppLayout() {
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const open = useUIStore((state) => state.mobileNavOpen);
  const setOpen = useUIStore((state) => state.setMobileNavOpen);
  const addToast = useUIStore((state) => state.addToast);
  const navigate = useNavigate();
  const signOut = () => {
    void import('../../services/authApi').then(({ authApi }) => authApi.logout()).catch(() => undefined);
    clearSession();
    setOpen(false);
    navigate('/');
    addToast({ tone: 'success', message: 'You have been signed out.' });
  };
  const close = () => setOpen(false);
  return (
    <>
      <ToastViewport />
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <button
            className="menu-toggle"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            ☰
          </button>
          <nav className={`main-nav ${open ? 'nav-open' : ''}`}>
            <NavLink onClick={close} to="/#activity">
              Activity
            </NavLink>
            <NavLink onClick={close} to="/impact">
              Impact
            </NavLink>
            {user ? (
              <>
                <NotificationBell />
                <NavLink onClick={close} className="nav-workspace" to="/workspace">
                  {user.role === 'Resident' ? 'My reports' : 'Workspace'}
                </NavLink>
                <button className="button button-ghost nav-signout" onClick={signOut}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <NavLink onClick={close} to="/login">
                  Sign in
                </NavLink>
                <NavLink
                  onClick={close}
                  className="button button-primary nav-report"
                  to={user ? '/report' : '/login'}
                >
                  Report an issue
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="footer-inner">
          <Brand compact />
          <span>Cleaner drains. Stronger communities.</span>
          <small>Community resilience · Nigeria</small>
        </div>
      </footer>
    </>
  );
}
