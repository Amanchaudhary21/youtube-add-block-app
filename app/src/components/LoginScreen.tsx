import { useCloud } from '../store';
import { signIn } from '../sync';
import { GoogleIcon } from './AccountCard';

/** First screen: sign in with Google before the app opens. */
export default function LoginScreen() {
  const sync = useCloud(s => s.sync);
  return (
    <div className="login-screen">
      <div className="login-card">
        <span className="brand-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.8v12.4L18 12 8 5.8Z" /></svg></span>
        <h1>YouTube Ad Block App</h1>
        <p>Sign in with your Google (Gmail) account. Your history, favorites and playlists stay the same on every phone and computer.</p>
        <button className="google-btn" onClick={() => void signIn()} disabled={sync === 'signing-in'}>
          <GoogleIcon /> {sync === 'signing-in' ? 'Signing in…' : 'Sign in with Google'}
        </button>
        <small>Only your name, email and picture are used, to keep your library private to you.</small>
      </div>
    </div>
  );
}
