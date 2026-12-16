import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

// ── Course manifest ──
// Reads every lesson file and lists the programs a learner has to write in it
// (id, title, kind, optional). Two uses:
//   1. `virtual:foothold-manifest` — imported by the Dashboard, so it can show
//      "7 of 9 programs" per unit without loading the lessons themselves.
//   2. `course-manifest.json` — written next to the built site, so the teacher's
//      class dashboard (ClassDashboard.gs) knows the course's units and programs.
// It is rebuilt on every build, so it can never fall out of step with the lessons.
const LESSON_DIR = path.resolve('src/lessons')

// A program's task (JSX) as one short plain-English line, for the teacher's
// dashboard: "Marks are 80, 91 and 76, so the total is 247. It prints ..."
function plainTask(body) {
  const m = body.match(/task:\s*<>([\s\S]*?)<\/>/) || body.match(/task:\s*"((?:[^"\\]|\\.)*)"/)
  if (!m) return ''
  const kept = []   // {"text"} pieces are set aside first, so a "{" inside one survives
  const text = m[1]
    .replace(/\{\s*(["'`])((?:(?!\1)[\s\S])*)\1\s*\}/g, (_, q, t) => '\u0000' + (kept.push(t) - 1) + '\u0001')
    .replace(/\{[^{}]*\}/g, '')                                 // other {expressions}
    .replace(/\u0000(\d+)\u0001/g, (_, i) => kept[i])
    .replace(/<[^>]+>/g, '')                                      // tags
    .replace(/\\n/g, ' / ')                                      // a written \n between output lines
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim()
  if (text.length <= 170) return text
  const cut = text.slice(0, 170)
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), 120)) + '...'
}

// Which page (1-based) of the lesson each program sits on, from where E.<id>
// appears among the sections. Crucibles have four fixed stages.
function programPages(src) {
  const out = {}
  const crucible = { spark: 1, flame: 2, forge: 3, temper: 4 }
  for (const [stage, n] of Object.entries(crucible)) {
    const m = src.match(new RegExp(`\\b${stage}=\\{\\[([^\\]]*)\\]\\}`))
    if (m) for (const r of m[1].matchAll(/\bE\.(\w+)/g)) out[r[1]] = n
  }
  const start = src.search(/\bconst sections\s*=\s*\[/)
  if (start < 0) return out
  const marks = [...src.slice(start).matchAll(/\blabel:\s*"(?:[^"\\]|\\.)*",\s*kicker:/g)].map(m => start + m.index)
  marks.forEach((at, i) => {
    const part = src.slice(at, i + 1 < marks.length ? marks[i + 1] : undefined)
    for (const r of part.matchAll(/\bE\.(\w+)/g)) if (!(r[1] in out)) out[r[1]] = i + 1
  })
  return out
}

// The lesson's quiz questions, in order (so the dashboard can name the ones
// a class gets wrong).
function quizQuestions(src) {
  const m = src.match(/\bconst quiz\s*=\s*\[([\s\S]*?)\n\];/)
  return m ? [...m[1].matchAll(/\bq:\s*"((?:[^"\\]|\\.)*)"/g)].map(x => x[1].replace(/\\(.)/g, '$1')) : []
}

function readExercises() {
  const out = {}
  for (const file of fs.readdirSync(LESSON_DIR).filter(f => f.endsWith('.jsx'))) {
    const src = fs.readFileSync(path.join(LESSON_DIR, file), 'utf8')
    if (!src.includes('kit/')) continue            // older click-through lessons have no typed programs
    const starts = [...src.matchAll(/\bid:\s*"([^"]+)",\s*kind:\s*"([a-z]+)"/g)]
    const pages = programPages(src)
    const list = starts.map((m, i) => {
      const body = src.slice(m.index, i + 1 < starts.length ? starts[i + 1].index : m.index + 4000)
      const title = body.match(/title:\s*"((?:[^"\\]|\\.)*)"/)
      return { id: m[1], kind: m[2], title: title ? title[1].replace(/\\(.)/g, '$1') : m[1], optional: /\boptional:\s*true\b/.test(body.slice(0, 400).split('task:')[0]), page: pages[m[1]] || 0, desc: plainTask(body) }
    })
    if (list.length) out[file.replace('.jsx', '')] = list
  }
  return out
}

// The tab labels of every lesson, in order (the pages the admin console can
// switch off one by one; ClassDashboard/Admin read them from course-manifest.json).
// Lessons list their sections as { label: "...", kicker: "...", ... }; the
// Crucibles get their four stages from src/kit/Crucible.jsx.
const CRUCIBLE_TABS = ['✨ Spark', '🔥 Flame', '⚒️ Forge', '🗡️ Temper']
function readTabs() {
  const out = {}
  for (const file of fs.readdirSync(LESSON_DIR).filter(f => f.endsWith('.jsx'))) {
    const src = fs.readFileSync(path.join(LESSON_DIR, file), 'utf8')
    if (/import\s+CrucibleShell\b/.test(src)) { out[file.replace('.jsx', '')] = CRUCIBLE_TABS; continue }
    if (!/\bLessonShell\b/.test(src)) continue
    const labels = [...src.matchAll(/\blabel:\s*"((?:[^"\\]|\\.)*)",\s*kicker:/g)].map(m => m[1].replace(/\\(.)/g, '$1'))
    if (labels.length) out[file.replace('.jsx', '')] = labels
  }
  return out
}

function footholdManifest() {
  const ID = 'virtual:foothold-manifest'
  return {
    name: 'foothold-manifest',
    resolveId(id) { if (id === ID) return '\0' + ID },
    load(id) { if (id === '\0' + ID) return `export default ${JSON.stringify(readExercises())};` },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(LESSON_DIR.replace(/\\/g, '/')) || file.startsWith(LESSON_DIR)) {
        const mod = server.moduleGraph.getModuleById('\0' + ID)
        if (mod) server.moduleGraph.invalidateModule(mod)
      }
    },
    async generateBundle() {
      const cfg = (await import(pathToFileURL(path.resolve('config/course.config.js')).href)).default
      const exercises = readExercises()
      const tabs = readTabs()
      const quizzes = {}
      for (const file of fs.readdirSync(LESSON_DIR).filter(f => f.endsWith('.jsx'))) {
        const q = quizQuestions(fs.readFileSync(path.join(LESSON_DIR, file), 'utf8'))
        if (q.length) quizzes[file.replace('.jsx', '')] = q
      }
      const manifest = {
        courseId: cfg.courseId,
        courseTitle: cfg.courseTitle,
        modules: cfg.modules.filter(m => !m.hidden).map(m => ({
          moduleId: m.moduleId,
          title: m.moduleTitle,
          ...(m.label ? { label: m.label } : {}),
          defaultOff: !!m.defaultOff,
          labRecord: !!m.labRecord,
          units: m.units.map(u => ({
            unitId: u.unitId,
            title: u.title,
            optional: !!u.optional,
            defaultOff: !!u.defaultOff,
            tabs: tabs[u.unitId] || [],
            programs: (exercises[u.unitId] || []).filter(x => !x.optional).map(x => ({ id: x.id, title: x.title, kind: x.kind, page: x.page, desc: x.desc })),
            quiz: quizzes[u.unitId] || [],
          })),
        })),
      }
      this.emitFile({ type: 'asset', fileName: 'course-manifest.json', source: JSON.stringify(manifest) })
    },
  }
}

// The site's path on GitHub Pages is the repository's name. The deploy workflow
// passes it in (SITE_BASE), so a teacher who names their copy anything at all
// needs no change here. The fallback is used only for local builds.
export default defineConfig({
  plugins: [react(), footholdManifest()],
  base: process.env.SITE_BASE || '/course_linux/',
})
