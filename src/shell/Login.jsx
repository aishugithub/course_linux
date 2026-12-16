import { useState, useEffect } from 'react';
import { loginStudent, registerStudent, requestReset, confirmReset, changePassword } from './api.js';
import { logEvent } from './analytics.js';
import COURSE_CONFIG from '../../config/course.config.js';
import { LIGHT as D, FONT, MONO } from './brand.js';

// Local aliases mapped onto the shared DARK palette (see brand.js) so this page
// matches the dark-and-on-brand Landing/Dashboard. `blue` is the action colour
// and is now the brand amber; `yellow` is the amber-toned warning text.
const C = {
  bg: D.bgDeep, surface: D.surface, card: D.surfaceRaised, border: D.border,
  blue: D.amber, green: D.green, red: D.red, yellow: D.amberSoft, muted: D.inkMuted,
  text: D.ink, soft: D.inkSoft,
};

// Text colour that sits ON the amber action colour (buttons/toggle) — the deep
// navy panel tone, which reads far better on amber than white does.
const ON_ACCENT = '#111A2E';

export default function Login({ onLogin, onBack, notice }) {
  // 'signin' = existing account (a roll number the teacher added OR a previously
  // registered email). 'register' = brand-new public account.
  // 'forgot' = "Forgot password?" (step 1: login, step 2: emailed code + new password).
  // 'mustChange' = signed in with a password the teacher reset: choose a new one first.
  const [mode, setMode] = useState('signin');

  const [rollNo, setRollNo]     = useState('');   // sign-in: email or roll number
  const [password, setPassword] = useState('');

  const [name, setName]                 = useState('');
  const [email, setEmail]               = useState('');
  const [newPassword, setNewPassword]   = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  // On by default; a learner on a shared lab computer unticks it.
  const [keep, setKeep] = useState(true);

  // Forgot password
  const [step, setStep]         = useState(1);
  const [resetLogin, setResetLogin] = useState('');
  const [code, setCode]         = useState('');
  const [info, setInfo]         = useState('');
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow]           = useState(Date.now());
  // After a teacher reset: the sign-in waiting for a new password.
  const [pending, setPending]   = useState(null);

  useEffect(() => {
    if (mode !== 'forgot' || step !== 2) return undefined;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [mode, step]);
  const waitSec = Math.max(0, Math.ceil((resendAt - now) / 1000));

  function goTo(m) {
    setMode(m); setError(''); setInfo('');
    setNewPassword(''); setConfirmPassword(''); setCode('');
  }

  function openForgot() {
    setResetLogin(rollNo.trim());
    setStep(1);
    goTo('forgot');
  }

  async function sendCode(e) {
    if (e) e.preventDefault();
    if (!resetLogin.trim()) { setError('Please enter your email or roll number.'); return; }
    setLoading(true); setError('');
    const result = await requestReset(resetLogin.trim());
    setLoading(false);
    if (result.network || !result.success) { setError(result.message || 'Could not send the code. Please try again.'); return; }
    setInfo(result.message);
    setStep(2); setCode('');
    setResendAt(Date.now() + 60000); setNow(Date.now());
  }

  async function handleReset(e) {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.replace(/\s/g, ''))) { setError('Please type the 6-digit code from the email.'); return; }
    if (newPassword.trim().length < 6) { setError('Please choose a password with at least 6 characters.'); return; }
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    setLoading(true); setError('');
    const result = await confirmReset(resetLogin.trim(), code.replace(/\s/g, ''), newPassword.trim());
    setLoading(false);
    if (result.success && result.student) { onLogin(result.student, { keep }); }
    else { setError(result.message || 'Could not change your password. Please try again.'); }
  }

  async function handleMustChange(e) {
    e.preventDefault();
    if (newPassword.trim().length < 6) { setError('Please choose a password with at least 6 characters.'); return; }
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    setLoading(true); setError('');
    const result = await changePassword(pending.student, pending.oldPassword, newPassword.trim());
    setLoading(false);
    if (result.success) { onLogin(pending.student, { keep }); return; }
    if (result.code === 'SESSION') { setPending(null); setPassword(''); goTo('signin'); setError('Please sign in again.'); return; }
    setError(result.message || 'Could not change your password. Please try again.');
  }

  async function handleSignIn(e) {
    e.preventDefault();
    if (!rollNo.trim() || !password.trim()) { setError('Please enter your email/roll number and password.'); return; }
    setLoading(true); setError('');
    const result = await loginStudent(rollNo.trim(), password.trim());
    setLoading(false);
    if (result.success && result.mustChange) {
      setPending({ student: result.student, oldPassword: password.trim() });
      setPassword('');
      goTo('mustChange');
    }
    else if (result.success) { onLogin(result.student, { keep }); }
    else { setError(result.message || 'Invalid credentials. Please try again.'); }
  }

  async function handleRegister(e) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !newPassword.trim()) { setError('Please fill in your name, email, and a password.'); return; }
    if (newPassword.length < 6) { setError('Please choose a password with at least 6 characters.'); return; }
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    setLoading(true); setError('');
    const result = await registerStudent(email.trim(), newPassword, name.trim());
    setLoading(false);
    if (result.success) {
      logEvent('signup', { userId: result.student.rollNo }); // only on a real new account, not every sign-in
      onLogin(result.student, { isNew: true, keep });
    }
    else { setError(result.message || 'Could not create your account. Please try again.'); }
  }

  return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, padding: '24px 16px' }}>
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: '40px 40px', width: '100%', maxWidth: 420, boxShadow: '0 8px 28px rgba(22,41,74,0.12)' }}>

        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          {/* Brand mark: the three climbing steps (see brand.js / logo handoff) */}
          <svg width="52" height="52" viewBox="0 0 100 100" aria-hidden="true" style={{ display: 'inline-block', marginBottom: 10 }}>
            <rect x="8" y="60" width="26" height="26" rx="7" fill={D.ink} />
            <rect x="37" y="37" width="26" height="26" rx="7" fill={D.ink} />
            <rect x="66" y="14" width="26" height="26" rx="7" fill={D.amber} />
          </svg>
          <h1 style={{ color: C.text, fontSize: 20, fontWeight: 700, margin: 0 }}>Foothold</h1>
          <p style={{ color: D.bronze, fontFamily: MONO, fontSize: 13, fontWeight: 700, margin: '6px 0 0' }}>{COURSE_CONFIG.courseTitle}</p>
        </div>

        {/* ── Sign in / Register toggle ── */}
        {(mode === 'signin' || mode === 'register') && <div style={{ display: 'flex', border: `1px solid ${C.border}`, borderRadius: 10, marginBottom: 20, overflow: 'hidden' }}>
          {['signin', 'register'].map(m => (
            <button key={m} onClick={() => { setMode(m); setError(''); }}
              style={{
                flex: 1, padding: '10px 0', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 700,
                background: mode === m ? C.blue : 'transparent', color: mode === m ? ON_ACCENT : C.muted,
                fontFamily: FONT,
              }}>
              {m === 'signin' ? 'Sign In' : 'Create Account'}
            </button>
          ))}
        </div>}

        {notice && !error && (mode === 'signin' || mode === 'register') && (
          <div style={{ background: 'rgba(231,161,62,0.14)', border: `1px solid ${D.amber}`, borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: C.text, fontSize: 13, lineHeight: 1.5 }}>
            {notice}
          </div>
        )}

        {mode === 'forgot' ? (
          <ForgotPassword
            step={step} resetLogin={resetLogin} setResetLogin={setResetLogin} info={info}
            code={code} setCode={setCode} newPassword={newPassword} setNewPassword={setNewPassword}
            confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword}
            error={error} loading={loading} waitSec={waitSec}
            onSend={sendCode} onReset={handleReset}
            onBack={() => { setPassword(''); goTo('signin'); }} />
        ) : mode === 'mustChange' ? (
          <form onSubmit={handleMustChange}>
            <h2 style={titleStyle}>Choose your own password</h2>
            <p style={leadStyle}>
              Your teacher has reset your password. Choose a new one that only you know. You will use it from now on.
            </p>
            <PasswordPair newPassword={newPassword} setNewPassword={setNewPassword}
              confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} />
            {error && <ErrorBox text={error} />}
            <SubmitButton loading={loading} label="Save and continue →" loadingLabel="Saving…" />
          </form>
        ) : mode === 'signin' ? (
          <form onSubmit={handleSignIn}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ color: C.soft, fontSize: 13, display: 'block', marginBottom: 6 }}>Email or Roll Number</label>
              <input type="text" value={rollNo} onChange={e => setRollNo(e.target.value)} placeholder="you@example.com"
                style={inputStyle} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ color: C.soft, fontSize: 13, display: 'block', marginBottom: 6 }}>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password"
                style={inputStyle} />
              <div style={{ textAlign: 'right', marginTop: 6 }}>
                <button type="button" onClick={openForgot} style={linkStyle}>Forgot password?</button>
              </div>
            </div>
            {error && <ErrorBox text={error} />}
            <KeepBox keep={keep} setKeep={setKeep} />
            <SubmitButton loading={loading} label="Sign In →" loadingLabel="Signing in…" />
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ color: C.soft, fontSize: 13, display: 'block', marginBottom: 6 }}>Your Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Priya Sharma" style={inputStyle} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ color: C.soft, fontSize: 13, display: 'block', marginBottom: 6 }}>Email (this becomes your username)</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" style={inputStyle} />
            </div>
            <div style={{ marginBottom: 8 }}>
              <label style={{ color: C.soft, fontSize: 13, display: 'block', marginBottom: 6 }}>Choose a Password</label>
              <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="At least 6 characters" style={inputStyle} />
            </div>
            {/* Important: make it unmistakable this isn't their real email password. */}
            <p style={{ color: C.yellow, fontSize: 12, lineHeight: 1.5, margin: '0 0 16px' }}>
              ⚠️ This is a new password just for Foothold — <strong>not</strong> the password for your email account.
            </p>
            <div style={{ marginBottom: 20 }}>
              <label style={{ color: C.soft, fontSize: 13, display: 'block', marginBottom: 6 }}>Confirm Password</label>
              <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Re-enter your password" style={inputStyle} />
            </div>
            {error && <ErrorBox text={error} />}
            <KeepBox keep={keep} setKeep={setKeep} />
            <SubmitButton loading={loading} label="Create Account →" loadingLabel="Creating your account…" />
          </form>
        )}

        {/* Sheets-backed backend can be a little slow, especially the first request -- set expectations rather than let it look stuck. */}
        <p style={{ color: C.muted, fontSize: 11, textAlign: 'center', marginTop: 16, lineHeight: 1.5 }}>
          Signing in or creating an account can take a few seconds — thanks for your patience.
        </p>

        {onBack && mode !== 'mustChange' && (
          <button onClick={onBack} style={{ width: '100%', marginTop: 12, background: 'transparent', border: 'none', color: C.muted, fontSize: 13, cursor: 'pointer', textAlign: 'center' }}>
            ← Continue exploring without an account
          </button>
        )}
      </div>
    </div>
  );
}

// Step 1: which login. Step 2: the emailed code and a new password.
function ForgotPassword(p) {
  if (p.step === 1) {
    return (
      <form onSubmit={p.onSend}>
        <h2 style={titleStyle}>Forgot your password?</h2>
        <p style={leadStyle}>
          Type the email or roll number you sign in with. We will email you a 6-digit code.
        </p>
        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>Email or Roll Number</label>
          <input type="text" value={p.resetLogin} onChange={e => p.setResetLogin(e.target.value)} placeholder="you@example.com" style={inputStyle} autoFocus />
        </div>
        {p.error && <ErrorBox text={p.error} />}
        <SubmitButton loading={p.loading} label="Send code →" loadingLabel="Sending…" />
        <button type="button" onClick={p.onBack} style={{ ...linkStyle, display: 'block', margin: '14px auto 0' }}>← Back to sign in</button>
      </form>
    );
  }
  return (
    <form onSubmit={p.onReset}>
      <h2 style={titleStyle}>Check your email</h2>
      <div style={{ background: 'rgba(231,161,62,0.14)', border: `1px solid ${D.amber}`, borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: C.text, fontSize: 13, lineHeight: 1.5 }}>
        {p.info}
      </div>
      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>6-digit code</label>
        <input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={p.code}
          onChange={e => p.setCode(e.target.value)} placeholder="123456" style={{ ...inputStyle, fontFamily: MONO, letterSpacing: 4 }} autoFocus />
      </div>
      <PasswordPair newPassword={p.newPassword} setNewPassword={p.setNewPassword}
        confirmPassword={p.confirmPassword} setConfirmPassword={p.setConfirmPassword} />
      {p.error && <ErrorBox text={p.error} />}
      <SubmitButton loading={p.loading} label="Set new password →" loadingLabel="Saving…" />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
        <button type="button" onClick={p.onBack} style={linkStyle}>← Back to sign in</button>
        <button type="button" onClick={() => p.onSend()} disabled={p.waitSec > 0 || p.loading}
          style={{ ...linkStyle, color: p.waitSec > 0 ? C.muted : linkStyle.color, cursor: p.waitSec > 0 ? 'default' : 'pointer' }}>
          {p.waitSec > 0 ? `Send a new code (in ${p.waitSec} s)` : 'Send a new code'}
        </button>
      </div>
    </form>
  );
}

function PasswordPair({ newPassword, setNewPassword, confirmPassword, setConfirmPassword }) {
  return (
    <>
      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>New password</label>
        <input type="password" autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="At least 6 characters" style={inputStyle} />
      </div>
      <div style={{ marginBottom: 20 }}>
        <label style={labelStyle}>Type it again</label>
        <input type="password" autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Same password again" style={inputStyle} />
      </div>
    </>
  );
}

const labelStyle = { color: C.soft, fontSize: 13, display: 'block', marginBottom: 6 };
const titleStyle = { color: C.text, fontSize: 17, fontWeight: 700, margin: '0 0 8px' };
const leadStyle = { color: C.soft, fontSize: 13.5, lineHeight: 1.55, margin: '0 0 18px' };
const linkStyle = { background: 'transparent', border: 'none', padding: 0, color: D.blue, fontSize: 13, cursor: 'pointer', fontFamily: FONT };

const inputStyle = {
  width: '100%', padding: '10px 14px', borderRadius: 8, background: C.card, border: `1px solid ${C.border}`,
  color: C.text, fontSize: 15, outline: 'none', boxSizing: 'border-box',
};

function KeepBox({ keep, setKeep }) {
  return (
    <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, margin: '0 0 16px', color: C.soft, fontSize: 13, lineHeight: 1.45, cursor: 'pointer' }}>
      <input type="checkbox" checked={keep} onChange={e => setKeep(e.target.checked)} style={{ marginTop: 2, accentColor: D.amber }} />
      <span>Keep me signed in on this device <span style={{ color: C.muted }}>(untick on a shared or lab computer)</span></span>
    </label>
  );
}

function ErrorBox({ text }) {
  return (
    <div style={{ background: 'rgba(176,50,47,0.08)', border: `1px solid ${C.red}`, borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: C.red, fontSize: 13 }}>
      {text}
    </div>
  );
}

function SubmitButton({ loading, label, loadingLabel }) {
  return (
    <button type="submit" disabled={loading}
      style={{ width: '100%', padding: '12px', borderRadius: 8, background: loading ? C.muted : C.blue, color: ON_ACCENT, fontWeight: 700, fontSize: 15, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', fontFamily: FONT }}>
      {loading ? loadingLabel : label}
    </button>
  );
}
