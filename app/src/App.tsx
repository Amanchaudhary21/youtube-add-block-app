import { useEffect } from 'react';
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Home from './pages/Home';
import Watch from './pages/Watch';
import History from './pages/History';
import Favorites from './pages/Favorites';
import Playlists from './pages/Playlists';
import Settings from './pages/Settings';
import { useCloud, useUI } from './store';
import AccountCard from './components/AccountCard';
import LoginScreen from './components/LoginScreen';
import { initSync, syncAvailable } from './sync';
import { useClipboardAutoplay } from './clipboard';
import { pv, unwrap } from './api';

const links = [
  { to: '/', label: 'Home', icon: 'M3 10.8 12 3l9 7.8v9a1.2 1.2 0 0 1-1.2 1.2h-5.3v-6.2h-5v6.2H4.2A1.2 1.2 0 0 1 3 19.8z' },
  { to: '/history', label: 'History', icon: 'M3.3 12a8.7 8.7 0 1 0 2.5-6.1L3 8.5M3 4v4.5h4.5M12 7v5l3.2 2' },
  { to: '/favorites', label: 'Favorites', icon: 'M20.4 8.5c0 4.1-8.4 10-8.4 10s-8.4-5.9-8.4-10a4.2 4.2 0 0 1 8.4-1.1 4.2 4.2 0 0 1 8.4 1.1Z' },
  { to: '/playlists', label: 'Playlists', icon: 'M4 5h16M4 10h16M4 15h10M4 20h10M18 15v6m-3-3h6' },
];

function Icon({ path }: { path: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>;
}

export default function App() {
  const nav = useNavigate();
  const location = useLocation();
  const show = useUI(s => s.show);
  const toast = useUI(s => s.toast);
  const dataVersion = useCloud(s => s.dataVersion);
  const authReady = useCloud(s => s.authReady);
  const signedIn = useCloud(s => !!s.account);
  useEffect(() => { void initSync(); }, []);
  useClipboardAutoplay();
  // search lives on Home: go there and put the cursor in the box
  const focusSearch = () => { nav('/'); setTimeout(() => document.getElementById('main-search')?.focus(), 50); };
  const page = links.find(link => link.to === location.pathname)?.label ?? (location.pathname === '/watch' ? 'Now playing' : location.pathname === '/settings' ? 'Settings' : 'Workspace');

  useEffect(() => {
    void Promise.resolve()
      .then(() => unwrap(pv().settings.get()))
      .then(s => { document.documentElement.dataset.theme = s.theme; })
      .catch(e => show((e as Error).message, 'err'));
    const onKey = (e: KeyboardEvent) => {
      if (!e.ctrlKey) return;
      const k = e.key.toLowerCase();
      if (k === 'k') { e.preventDefault(); focusSearch(); }
      else if (k === 'h') { e.preventDefault(); nav('/history'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav, show]);

  // the website opens on a sign-in screen; the app shows only after signing in with Google
  if (syncAvailable && !authReady) return <div className="splash">Loading…</div>;
  if (syncAvailable && !signedIn) return <><LoginScreen />{toast && <div className={`toast ${toast.kind}`} role="status">{toast.msg}</div>}</>;

  return (
    <div className="shell">
      <aside className="sidebar" aria-label="Main navigation">
        <NavLink to="/" className="brand" aria-label="YouTube Ad Block App home">
          <span className="brand-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.8v12.4L18 12 8 5.8Z" /></svg></span>
          <span className="brand-name">add<span>block</span></span>
        </NavLink>

        <p className="nav-caption">Workspace</p>
        <nav className="nav-links">
          {links.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <Icon path={icon} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-spacer" />
        <AccountCard />
        <NavLink to="/settings" aria-label="Settings" className={({ isActive }) => `nav-link settings-link${isActive ? ' active' : ''}`}>
          <Icon path="M12 8.3a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4ZM19.4 13.5a7.7 7.7 0 0 0 0-3l1.5-1.2-1.6-2.8-1.8.7a7.5 7.5 0 0 0-2.6-1.5L14.6 4h-3.2l-.3 1.8a7.5 7.5 0 0 0-2.6 1.5l-1.8-.7-1.6 2.8L6.6 11a7.7 7.7 0 0 0 0 3l-1.5 1.2 1.6 2.8 1.8-.7a7.5 7.5 0 0 0 2.6 1.5l.3 1.8h3.2l.3-1.8a7.5 7.5 0 0 0 2.6-1.5l1.8.7 1.6-2.8-1.5-1.2Z" />
          <span>Settings</span>
        </NavLink>
        <div className="sidebar-footer"><span className="footer-dot" /> Local-first · This browser</div>
      </aside>

      <main className="content">
        <header className="topbar">
          <div className="topbar-left">
            <span className="brand-mark mobile-only" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.8v12.4L18 12 8 5.8Z" /></svg></span>
            <div className="topbar-title"><span>YOUTUBE AD BLOCK APP</span><strong>{page}</strong></div>
          </div>
          <div className="topbar-actions">
            <a className="yt-link" href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="Open YouTube in a new tab"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.8v12.4L18 12 8 5.8Z" /></svg>YouTube</a>
            <span className="privacy-status desktop-only"><i /> Local &amp; private</span>
            <div className="mobile-only topbar-account"><AccountCard /></div>
          </div>
        </header>
        <div className="page-scroll"><div className="page">
          <Routes key={dataVersion}>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Home />} />
            <Route path="/watch" element={<Watch />} />
            <Route path="/history" element={<History />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/playlists" element={<Playlists />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </div></div>
      </main>
      {toast && <div className={`toast ${toast.kind}`} role="status">{toast.msg}</div>}
    </div>
  );
}
