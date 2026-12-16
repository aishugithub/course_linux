// ============================================================
//  CHANGEPASSWORD.JSX — the "Change password" box a signed-in learner
//  opens from the Dashboard header. Calls changePassword (Passwords.gs):
//  this device stays signed in, every other device is signed out.
// ============================================================
import { useState } from 'react';
import { changePassword } from './api.js';
import { LIGHT as D, FONT } from './brand.js';

export default function ChangePassword({ student, onClose }) {
  const [oldPassword, setOld] = useState('');
  const [newPassword, setNew] = useState('');
  const [again, setAgain] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!oldPassword.trim()) { setError('Please type your current password.'); return; }
    if (newPassword.trim().length < 6) { setError('Please choose a password with at least 6 characters.'); return; }
    if (newPassword !== again) { setError('Passwords do not match.'); return; }
    setLoading(true); setError('');
    const r = await changePassword(student, oldPassword.trim(), newPassword.trim());
    setLoading(false);
    if (r.success) setDone(true);
    else setError(r.message || 'Could not change your password. Please try again.');
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Change password" onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(22,41,74,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 16, fontFamily: FONT }}>
      <div onClick={e => e.stopPropagation()}
        style={{ background: D.surface, border: `1px solid ${D.border}`, borderRadius: 14, padding: '28px 28px 24px', width: '100%', maxWidth: 380, boxShadow: '0 8px 28px rgba(22,41,74,0.18)', textAlign: 'left' }}>
        <h2 style={{ color: D.ink, fontSize: 17, fontWeight: 700, margin: '0 0 14px' }}>Change password</h2>
        {done ? (
          <>
            <p style={{ color: D.green, fontSize: 14, lineHeight: 1.55, margin: '0 0 18px' }}>
              Your password has been changed. Use the new one next time you sign in. You have been signed out on your other devices.
            </p>
            <button onClick={onClose} style={btn(true)}>Done</button>
          </>
        ) : (
          <form onSubmit={submit}>
            <Field label="Current password" value={oldPassword} set={setOld} auto="current-password" focus />
            <Field label="New password" value={newPassword} set={setNew} auto="new-password" hint="At least 6 characters" />
            <Field label="Type it again" value={again} set={setAgain} auto="new-password" hint="Same password again" />
            {error && (
              <div style={{ background: 'rgba(176,50,47,0.08)', border: `1px solid ${D.red}`, borderRadius: 8, padding: '10px 14px', margin: '0 0 14px', color: D.red, fontSize: 13 }}>
                {error}
              </div>
            )}
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" onClick={onClose} style={btn(false)}>Cancel</button>
              <button type="submit" disabled={loading} style={btn(true, loading)}>{loading ? 'Saving…' : 'Save new password'}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, set, auto, hint, focus }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ color: D.inkSoft, fontSize: 13, display: 'block', marginBottom: 6 }}>{label}</label>
      <input type="password" autoComplete={auto} value={value} onChange={e => set(e.target.value)} placeholder={hint} autoFocus={focus}
        style={{ width: '100%', padding: '10px 14px', borderRadius: 8, background: D.surfaceRaised, border: `1px solid ${D.border}`, color: D.ink, fontSize: 15, outline: 'none', boxSizing: 'border-box' }} />
    </div>
  );
}

function btn(primary, busy) {
  return {
    flex: 1, padding: '11px', borderRadius: 8, fontWeight: 700, fontSize: 14, fontFamily: FONT,
    cursor: busy ? 'not-allowed' : 'pointer',
    background: primary ? (busy ? D.inkMuted : D.amber) : 'transparent',
    color: primary ? '#111A2E' : D.inkSoft,
    border: primary ? 'none' : `1px solid ${D.border}`,
    width: '100%',
  };
}
