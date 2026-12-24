// ============================================================
//  VISIBILITY.JS — which modules, lessons and lesson pages are open.
//
//  The teacher switches items on and off in the admin console (Admin.gs,
//  Visibility tab). The site asks the backend once at load and again after
//  sign-in / sign-off (action getVisibility), and keeps the last answer on
//  this device so a slow or unreachable backend still shows the last known
//  settings. With no answer at all, every item follows its default.
//
//  Keys:   M:<moduleId>   U:<unitId>   S:<unitId>:<n>  (n = page number, from 1)
//  States: 'on' / 'off'. No entry → on, unless the config entry has
//  defaultOff: true (then off until the teacher switches it on).
//  An item is shown only if it AND everything above it is on.
//
//  Hidden items keep their saved progress; they just leave the course %
//  and the certificate rules (Dashboard.jsx, completion.js).
//  A teacher account (role.js) sees every item; what is off for students
//  is tagged "Off for students" (the ...OffForStudents checks).
// ============================================================

import { useSyncExternalStore } from 'react';
import COURSE_CONFIG from '../../config/course.config.js';
import { fetchVisibility } from './api.js';
import SITE from '../../config/site.js';
import { isTeacher, onRoleChange } from './role.js';

const CACHE_KEY = 'foothold_visibility_v1';

const MODULE_OF = {};
const UNIT_CFG = {};
COURSE_CONFIG.modules.forEach((m) => m.units.forEach((u) => { MODULE_OF[u.unitId] = m; UNIT_CFG[u.unitId] = u; }));

function readCache() {
  try { const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); return c && c.states && typeof c.states === 'object' ? c.states : {}; }
  catch { return {}; }
}

let states = readCache();
let version = 0;
const listeners = new Set();

// Replace the whole map (from the backend, or a test). Re-renders every user.
export function setVisibilityStates(next) {
  states = next && typeof next === 'object' ? next : {};
  version += 1;
  listeners.forEach((f) => f());
}

export function stateOf(key, defaultOff = false) {
  if (SITE.demo) return 'on';   // local demo, no backend: show everything (config/site.js)
  const s = states[key];
  return s === 'on' || s === 'off' ? s : defaultOff ? 'off' : 'on';
}

const moduleOn = (mod) => !!mod && stateOf('M:' + mod.moduleId, mod.defaultOff) === 'on';

// A unit that is not in the config (an old link) is left alone.
function unitOn(unitId) {
  const mod = MODULE_OF[unitId];
  if (!mod) return true;
  return moduleOn(mod) && stateOf('U:' + unitId, UNIT_CFG[unitId].defaultOff) === 'on';
}

// n is the page's 1-based position in the lesson's own list of sections.
export const sectionVisible = (unitId, n) => isTeacher() || stateOf(`S:${unitId}:${n}`) === 'on';

export const moduleVisible = (mod) => !!mod && (isTeacher() || moduleOn(mod));
export const unitVisible = (unitId) => isTeacher() || unitOn(unitId);
export const moduleOffForStudents = (mod) => !!mod && !moduleOn(mod);
export const unitOffForStudents = (unitId) => !unitOn(unitId);

// React: re-render when the map (or the teacher role) changes. Returns a
// number that changes with either.
const subscribe = (f) => { listeners.add(f); const off = onRoleChange(f); return () => { listeners.delete(f); off(); }; };
export function useVisibility() {
  return useSyncExternalStore(subscribe, () => version * 2 + (isTeacher() ? 1 : 0));
}

// Ask the backend for the switches that apply to this learner (their class,
// or All classes when signed out). On failure, keep what we have.
export async function refreshVisibility(student) {
  const r = await fetchVisibility(student && student.token);
  if (!r || !r.success || !r.states || typeof r.states !== 'object') return false;
  setVisibilityStates(r.states);
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ states: r.states, cls: r.cls || '', at: new Date().toISOString() })); } catch { /* storage blocked */ }
  return true;
}
