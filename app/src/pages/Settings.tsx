import { useEffect, useState } from 'react';
import { pv, unwrap } from '../api';
import type { SettingsInfo } from '../types';
import { useCloud, useUI } from '../store';
import { signIn, signOutUser, syncAvailable } from '../sync';
import { GoogleIcon } from '../components/AccountCard';

// Settings: only the account (sign in / sign out) and dark or light colors.
export default function Settings() {
  const show = useUI(s => s.show);
  const account = useCloud(s => s.account);
  const [s, setS] = useState<SettingsInfo | null>(null);
  const err = (e: unknown) => show((e as Error).message, 'err');
  const load = () => { unwrap(pv().settings.get()).then(setS).catch(err); };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const setTheme = async (t: string) => { try { await unwrap(pv().settings.set('theme', t)); document.documentElement.dataset.theme = t; load(); } catch (x) { err(x); } };

  if (!s) return <p>Loading…</p>;
  return (
    <>
      <h1>Settings</h1>

      <section className="panel"><h2>Account</h2>
        {account ? <>
          <div className="account-row">
            {account.photo ? <img className="account-avatar" src={account.photo} alt="" referrerPolicy="no-referrer" />
              : <span className="account-avatar">{(account.name ?? account.email ?? '?')[0].toUpperCase()}</span>}
            <span><strong>{account.name ?? account.email}</strong><small>{account.email}</small></span>
          </div>
          <div className="row"><button className="ghost" onClick={() => void signOutUser()}>Sign out</button></div>
        </> : syncAvailable
          ? <div className="row"><button className="google-btn" onClick={() => void signIn()}><GoogleIcon /> Sign in with Google</button></div>
          : <p className="sub">Sign-in is not available in this version.</p>}
      </section>

      <section className="panel"><h2>Colors</h2>
        <div className="row">
          <button className={s.theme === 'dark' ? '' : 'ghost'} onClick={() => setTheme('dark')}>🌙 Dark</button>
          <button className={s.theme === 'light' ? '' : 'ghost'} onClick={() => setTheme('light')}>☀️ Light</button>
        </div>
      </section>
    </>
  );
}
