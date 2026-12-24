// ── Teacher account labels (role.js) ──
// TeacherBanner: on every page while a teacher account is signed in. It sits
// at the bottom of the screen and lets clicks pass through, so it never covers
// a button. OffTag: on anything switched off for students. TeacherTag: next to
// what a teacher sees early (a solution).

import { useTeacher, TEACHER_BANNER, TEACHER_REASON, OFF_FOR_STUDENTS } from './role.js';

const MONO = "'Space Mono', ui-monospace, monospace";

export default function TeacherBanner() {
  const teacher = useTeacher();
  if (!teacher) return null;
  return (
    <div role="status" data-teacher-banner style={{
      position: 'fixed', left: '50%', bottom: 10, transform: 'translateX(-50%)', zIndex: 2000, pointerEvents: 'none',
      background: '#16294A', color: '#FFFFFF', border: '2px solid #E7A13E', borderRadius: 999,
      padding: '6px 16px', fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 13, fontWeight: 700,
      boxShadow: '0 2px 10px rgba(22,41,74,.25)', whiteSpace: 'nowrap', maxWidth: 'calc(100vw - 20px)', overflow: 'hidden', textOverflow: 'ellipsis',
    }}>
      🎓 {TEACHER_BANNER}
    </div>
  );
}

const tagStyle = (bg, fg, border) => ({
  display: 'inline-block', fontFamily: MONO, fontSize: 10, fontWeight: 700, letterSpacing: '0.04em', lineHeight: 1.4,
  background: bg, color: fg, border: `1px solid ${border}`, borderRadius: 999, padding: '1px 7px', whiteSpace: 'nowrap', verticalAlign: 'middle',
});

export function OffTag({ style }) {
  return <span data-off-tag style={{ ...tagStyle('#FBEDEC', '#B0322F', '#E8B4B2'), ...style }}>{OFF_FOR_STUDENTS}</span>;
}

export function TeacherTag({ style, children = TEACHER_REASON }) {
  return <span data-teacher-tag style={{ ...tagStyle('#FDF3E3', '#8A5A16', '#E7A13E'), ...style }}>🎓 {children}</span>;
}
