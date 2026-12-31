import { ExercisePlayer } from './player/index.ts'

// بيانات الحركات تُجلب مباشرة من مستودع المشروع الأصلي (CORS مفتوح).
const DATA_BASE = 'https://raw.githubusercontent.com/cihataykas/talktofit-3d-exercises/main/data'
const STORE_KEY = 'fit-track-3d-arabic:v1'

const DAYS = [
  ['sat', 'السبت'], ['sun', 'الأحد'], ['mon', 'الاثنين'], ['tue', 'الثلاثاء'],
  ['wed', 'الأربعاء'], ['thu', 'الخميس'], ['fri', 'الجمعة'],
]
// getDay(): 0=الأحد … 6=السبت
const TODAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][new Date().getDay()]

const MUSCLES_AR = {
  Chest: 'صدر', Lats: 'ظهر عريض', 'Upper Back': 'ظهر علوي', 'Lower Back': 'أسفل الظهر',
  Traps: 'ترابيس', 'Front Delts': 'أكتاف أمامية', 'Side Delts': 'أكتاف جانبية',
  'Rear Delts': 'أكتاف خلفية', Biceps: 'بايسبس', Triceps: 'ترايسبس', Forearms: 'سواعد',
  Core: 'بطن وجذع', Quads: 'أفخاذ أمامية', Hamstrings: 'أفخاذ خلفية', Glutes: 'مؤخرة',
  Calves: 'بطات', Adductors: 'ضامة', Abductors: 'مبعدة', 'Hip Flexors': 'ثنيات الورك',
  Neck: 'رقبة', Obliques: 'خواصر', Tibialis: 'ساق أمامية',
}
const muscleAr = (name) => MUSCLES_AR[name] || name

const blankState = () => ({
  days: Object.fromEntries(DAYS.map(([id]) => [id, { title: '', rest: false, exercises: [] }])),
  logs: {}, // exerciseId -> [{at: ISO, weight, reps}]
})
let state = blankState()
try {
  const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
  if (saved && saved.days) state = { ...blankState(), ...saved }
} catch { /* بداية نظيفة */ }
const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(state))

const app = document.getElementById('app')
const titleEl = document.getElementById('pageTitle')
const backBtn = document.getElementById('backBtn')
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const uid = () => Math.random().toString(36).slice(2, 10)
const dayName = (id) => DAYS.find(([d]) => d === id)[1]

let view = { name: 'week' }
let player = null
let catalog = null

function go(next) { view = next; render(); window.scrollTo(0, 0) }
backBtn.onclick = () => go(view.name === 'exercise' ? { name: 'day', day: view.day } : { name: 'week' })

function render() {
  backBtn.classList.toggle('hidden', view.name === 'week')
  if (view.name === 'week') renderWeek()
  else if (view.name === 'day') renderDay(view.day)
  else renderExercise(view.day, view.exId)
}

/* ---------- الأسبوع ---------- */
function renderWeek() {
  titleEl.textContent = 'تماريني'
  app.innerHTML = DAYS.map(([id, name]) => {
    const d = state.days[id]
    const sub = d.rest ? 'يوم راحة' : d.exercises.length ? `${d.exercises.length} تمرين` : 'ما فيه تمارين بعد'
    return `<button class="day-card ${id === TODAY ? 'today' : ''}" data-day="${id}">
      <span class="day-name">${name}</span>${id === TODAY ? '<span class="badge">اليوم</span>' : ''}${d.rest ? '<span class="badge rest">راحة</span>' : ''}
      <div class="day-sub">${esc(d.title) || sub}${d.title ? ` · ${sub}` : ''}</div>
    </button>`
  }).join('') + '<p class="muted" style="text-align:center">اضغط أي يوم عشان تسمّيه وتضيف تمارينه.</p>'
  app.querySelectorAll('[data-day]').forEach((el) => (el.onclick = () => go({ name: 'day', day: el.dataset.day })))
}

/* ---------- اليوم ---------- */
function renderDay(dayId) {
  const d = state.days[dayId]
  titleEl.textContent = dayName(dayId) + (d.title ? ` · ${d.title}` : '')
  app.innerHTML = `
    <label for="dayTitle">اسم اليوم (مثل: صدر وتراي)</label>
    <input id="dayTitle" value="${esc(d.title)}" placeholder="بدون اسم">
    <div class="switch-row"><span>يوم راحة</span><input type="checkbox" id="dayRest" ${d.rest ? 'checked' : ''}></div>
    <h2 class="section">التمارين</h2>
    ${d.exercises.length ? d.exercises.map((ex, i) => `
      <button class="ex-card" data-ex="${ex.id}">
        <span class="day-name">${i + 1}. ${esc(ex.name)}</span>
        <div class="day-sub">${ex.catalogId ? 'مع حركة ثلاثية الأبعاد' : 'بدون حركة'}${lastLogText(ex.id) ? ` · آخر مرة: ${lastLogText(ex.id)}` : ''}</div>
      </button>`).join('') : '<div class="empty">ما أضفت تمارين لهذا اليوم بعد.</div>'}
    <button class="btn block" id="addEx">+ إضافة تمرين</button>`
  document.getElementById('dayTitle').onchange = (e) => { d.title = e.target.value.trim(); save(); renderDay(dayId) }
  document.getElementById('dayRest').onchange = (e) => { d.rest = e.target.checked; save() }
  app.querySelectorAll('[data-ex]').forEach((el) => (el.onclick = () => go({ name: 'exercise', day: dayId, exId: el.dataset.ex })))
  document.getElementById('addEx').onclick = () => openAddExercise(dayId)
}

/* ---------- إضافة تمرين + بحث الكتالوج ---------- */
async function loadCatalog() {
  if (catalog) return catalog
  const res = await fetch(`${DATA_BASE}/catalog.json`)
  if (!res.ok) throw new Error('catalog ' + res.status)
  catalog = await res.json()
  return catalog
}

function openModal(title, html) {
  document.getElementById('modalTitle').textContent = title
  document.getElementById('modalBody').innerHTML = html
  document.getElementById('modal').classList.remove('hidden')
}
const closeModal = () => document.getElementById('modal').classList.add('hidden')
document.getElementById('modalClose').onclick = closeModal
document.getElementById('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal() })

async function openAddExercise(dayId) {
  openModal('إضافة تمرين', `
    <label for="exName">اسم التمرين عندك</label>
    <input id="exName" placeholder="مثل: بنش برس">
    <label for="exSearch">ابحث عن حركته ثلاثية الأبعاد (بالإنجليزي)</label>
    <input id="exSearch" placeholder="bench press" dir="ltr" style="text-align:left">
    <label for="exMuscle">تصفية بالعضلة</label>
    <select id="exMuscle"><option value="">كل العضلات</option></select>
    <div id="exResults" style="margin-top:14px"><p class="muted">جارٍ تحميل كتالوج الحركات…</p></div>
    <button class="btn block" id="exSave" disabled>حفظ التمرين</button>
    <button class="btn secondary block" id="exSaveNoMove">حفظ بدون حركة</button>`)
  let picked = null
  const nameInput = document.getElementById('exName')
  const saveBtn = document.getElementById('exSave')
  const doSave = (entry) => {
    const name = nameInput.value.trim() || (entry ? entry.name : '')
    if (!name) { nameInput.focus(); return }
    state.days[dayId].exercises.push({
      id: uid(), name,
      catalogId: entry?.id || null,
      shares: entry ? entry.muscles.map((m) => m.share) : [],
      mistakes: entry?.mistakes || [],
    })
    save(); closeModal(); renderDay(dayId)
  }
  document.getElementById('exSaveNoMove').onclick = () => doSave(null)
  saveBtn.onclick = () => doSave(picked)
  try {
    const items = await loadCatalog()
    const muscleSel = document.getElementById('exMuscle')
    ;[...new Set(items.flatMap((e) => e.muscles.map((m) => m.name)))].sort()
      .forEach((m) => muscleSel.insertAdjacentHTML('beforeend', `<option value="${esc(m)}">${muscleAr(m)}</option>`))
    const results = document.getElementById('exResults')
    const draw = () => {
      const q = document.getElementById('exSearch').value.trim().toLowerCase()
      const mus = muscleSel.value
      const found = items.filter((e) =>
        (!q || e.name.toLowerCase().includes(q) || e.id.includes(q.replace(/\s+/g, '-'))) &&
        (!mus || e.muscles.some((m) => m.name === mus))).slice(0, 40)
      results.innerHTML = found.length ? found.map((e) => `
        <button class="result ${picked?.id === e.id ? 'on' : ''}" data-id="${e.id}">
          <div class="en">${esc(e.name)}</div>
          <div class="mus">${e.muscles.map((m) => muscleAr(m.name)).join(' · ')}</div>
        </button>`).join('') : '<p class="muted">ما لقينا حركة مطابقة. جرّب كلمة ثانية أو احفظه بدون حركة.</p>'
      results.querySelectorAll('[data-id]').forEach((el) => (el.onclick = () => {
        picked = items.find((e) => e.id === el.dataset.id)
        if (!nameInput.value.trim()) nameInput.value = picked.name
        saveBtn.disabled = false
        draw()
      }))
    }
    document.getElementById('exSearch').oninput = draw
    muscleSel.onchange = draw
    draw()
  } catch {
    document.getElementById('exResults').innerHTML = '<p class="muted">ما قدرنا نحمّل كتالوج الحركات. تأكد من الاتصال، أو احفظ التمرين بدون حركة وأضفها لاحقًا.</p>'
  }
}

/* ---------- السجل ---------- */
const dayKey = (iso) => iso.slice(0, 10)
function sessions(exId) {
  const byDay = new Map()
  for (const log of state.logs[exId] || []) {
    const k = dayKey(log.at)
    if (!byDay.has(k)) byDay.set(k, [])
    byDay.get(k).push(log)
  }
  return [...byDay.entries()].sort((a, b) => b[0].localeCompare(a[0])) // الأحدث أولًا
}
function lastLogText(exId) {
  const today = dayKey(new Date().toISOString())
  const prev = sessions(exId).find(([k]) => k !== today)
  if (!prev) return ''
  return prev[1].map((s) => `${s.weight}كجم×${s.reps}`).join('، ')
}
const fmtDate = (k) => new Date(k + 'T12:00:00').toLocaleDateString('ar-SA', { weekday: 'long', day: 'numeric', month: 'long' })

/* ---------- التمرين + الحركة 3D ---------- */
function renderExercise(dayId, exId) {
  const ex = state.days[dayId].exercises.find((e) => e.id === exId)
  if (!ex) return go({ name: 'day', day: dayId })
  titleEl.textContent = ex.name
  const today = dayKey(new Date().toISOString())
  const all = sessions(exId)
  const todaySets = all.find(([k]) => k === today)?.[1] || []
  const prev = all.find(([k]) => k !== today)
  const history = all.filter(([k]) => k !== today).slice(0, 8)

  app.innerHTML = `
    ${ex.catalogId ? `
    <div class="player-wrap">
      <canvas id="player"></canvas>
      <div class="player-msg" id="playerMsg"><span>جارٍ تحميل الحركة…</span></div>
    </div>
    <div class="controls">
      <button class="btn secondary" id="playBtn">إيقاف</button>
      <select id="speedSel" aria-label="السرعة">
        <option value="0.5">سرعة ٠٫٥×</option><option value="1" selected>سرعة ١×</option>
        <option value="1.5">سرعة ١٫٥×</option><option value="2">سرعة ٢×</option>
      </select>
    </div>
    ${ex.mistakes?.length ? `<div class="chips" id="mistakeChips">
      <button class="chip on" data-mode="good">الأداء الصحيح</button>
      ${ex.mistakes.map((m, i) => `<button class="chip bad" data-mode="${i}">خطأ: ${esc(m.label)}</button>`).join('')}
    </div>` : ''}
    <p class="muted">اسحب على المجسّم عشان تدوّره.</p>`
    : '<div class="empty">هذا التمرين بدون حركة ثلاثية الأبعاد.</div>'}

    <h2 class="section">تسجيل جولة</h2>
    <div class="row">
      <div><label for="wInput">الوزن (كجم)</label><input id="wInput" type="number" inputmode="decimal" min="0" step="0.5" placeholder="60"></div>
      <div><label for="rInput">التكرارات</label><input id="rInput" type="number" inputmode="numeric" min="1" step="1" placeholder="10"></div>
    </div>
    <button class="btn block" id="logBtn">سجّل الجولة ${todaySets.length + 1}</button>

    <h2 class="section">جولات اليوم</h2>
    ${todaySets.length ? todaySets.map((s, i) => `
      <div class="set-row"><span>جولة ${i + 1}: <b>${s.weight} كجم × ${s.reps}</b></span>
      <button class="del" data-del="${s.at}" aria-label="حذف الجولة">✕</button></div>`).join('')
      : '<p class="muted">ما سجّلت جولات اليوم بعد.</p>'}

    ${prev ? `<h2 class="section">آخر مرة (${fmtDate(prev[0])})</h2>
      ${prev[1].map((s, i) => `<div class="set-row"><span>جولة ${i + 1}: <b>${s.weight} كجم × ${s.reps}</b></span></div>`).join('')}` : ''}

    ${history.length > 1 ? `<h2 class="section">السجل</h2>${history.slice(1).map(([k, sets]) => `
      <div class="set-row"><span>${fmtDate(k)}</span><span class="muted">${sets.map((s) => `${s.weight}×${s.reps}`).join('، ')}</span></div>`).join('')}` : ''}

    <button class="btn danger block" id="delEx" style="margin-top:28px">حذف هذا التمرين من الجدول</button>`

  document.getElementById('logBtn').onclick = () => {
    const weight = parseFloat(document.getElementById('wInput').value)
    const reps = parseInt(document.getElementById('rInput').value, 10)
    if (!(weight >= 0) || !(reps > 0)) return
    ;(state.logs[exId] ||= []).push({ at: new Date().toISOString(), weight, reps })
    save(); renderExercise(dayId, exId)
  }
  app.querySelectorAll('[data-del]').forEach((el) => (el.onclick = () => {
    state.logs[exId] = (state.logs[exId] || []).filter((l) => l.at !== el.dataset.del)
    save(); renderExercise(dayId, exId)
  }))
  document.getElementById('delEx').onclick = () => {
    if (!confirm(`حذف «${ex.name}» من الجدول؟ سجلّه بيبقى محفوظ على جهازك.`)) return
    state.days[dayId].exercises = state.days[dayId].exercises.filter((e) => e.id !== exId)
    save(); go({ name: 'day', day: dayId })
  }

  if (ex.catalogId) startPlayer(ex)
}

async function startPlayer(ex) {
  const canvas = document.getElementById('player')
  const msg = document.getElementById('playerMsg')
  try {
    player?.dispose()
    player = new ExercisePlayer(canvas, { data: DATA_BASE, accent: 0x03d173 })
    const ok = await player.load(ex.catalogId, 'male', ex.shares || [])
    if (!ok) return
    msg.classList.add('hidden')
    const playBtn = document.getElementById('playBtn')
    playBtn.onclick = () => {
      if (player.playing) { player.pause(); playBtn.textContent = 'تشغيل' }
      else { player.play(); playBtn.textContent = 'إيقاف' }
    }
    document.getElementById('speedSel').onchange = (e) => { player.speed = parseFloat(e.target.value) }
    document.querySelectorAll('#mistakeChips .chip').forEach((chip) => (chip.onclick = () => {
      document.querySelectorAll('#mistakeChips .chip').forEach((c) => c.classList.remove('on'))
      chip.classList.add('on')
      if (chip.dataset.mode === 'good') player.compare(null)
      else player.compare(ex.mistakes[Number(chip.dataset.mode)], true)
    }))
  } catch (err) {
    console.error(err)
    msg.innerHTML = `<span>ما قدرت الحركة تتحمّل. تأكد من الاتصال وحاول مرة ثانية.</span>
      <button class="btn small" id="retryBtn">إعادة المحاولة</button>`
    document.getElementById('retryBtn').onclick = () => startPlayer(ex)
  }
}

render()
