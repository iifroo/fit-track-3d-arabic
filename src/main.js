import { ExercisePlayer } from './player/index.ts'

// بيانات الحركات تُجلب مباشرة من مستودع المشروع الأصلي (CORS مفتوح).
const DATA_BASE = 'https://raw.githubusercontent.com/cihataykas/talktofit-3d-exercises/main/data'
const STORE_KEY = 'fit-track-3d-arabic:v1'

const DAY_IDS = ['sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri']
// getDay(): 0=الأحد … 6=السبت
const TODAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][new Date().getDay()]

const STR = {
  ar: {
    appTitle: 'تماريني', docTitle: 'تماريني ثلاثية الأبعاد', back: 'رجوع', close: 'إغلاق',
    male: 'رجل', female: 'امرأة', bodyLabel: 'جسم الحركة',
    footer: 'الحركات ثلاثية الأبعاد من مشروع <a href="https://github.com/cihataykas/talktofit-3d-exercises" target="_blank" rel="noopener">TalktoFit 3D Exercises</a> (MIT) · بياناتك محفوظة على جهازك فقط',
    days: { sat: 'السبت', sun: 'الأحد', mon: 'الاثنين', tue: 'الثلاثاء', wed: 'الأربعاء', thu: 'الخميس', fri: 'الجمعة' },
    dayShort: { sat: 'سبت', sun: 'أحد', mon: 'اثنين', tue: 'ثلاثاء', wed: 'أربعاء', thu: 'خميس', fri: 'جمعة' },
    weekTitle: 'جدول الأسبوع', weekSub: 'أيامك وتمارينك في مكان واحد، مع الحركة ثلاثية الأبعاد لكل تمرين.',
    statWorkoutDays: 'أيام تمرين', statExercises: 'تمرين في الجدول', statRestDays: 'أيام راحة',
    today: 'اليوم', rest: 'راحة', restDay: 'يوم راحة',
    exCount: (n) => `${n} تمرين`, noExYet: 'ما فيه تمارين بعد',
    weekHint: 'اضغط أي يوم عشان تسمّيه وتضيف تمارينه.',
    dayTitleLabel: 'اسم اليوم (مثل: صدر وتراي)', dayTitlePh: 'بدون اسم',
    exercises: 'التمارين', withMove: 'مع حركة ثلاثية الأبعاد', noMove: 'بدون حركة',
    lastTime: 'آخر مرة', kg: 'كجم',
    noExDay: 'ما أضفت تمارين لهذا اليوم بعد.', addEx: 'إضافة تمرين',
    addExTitle: 'إضافة تمرين', exNameLabel: 'اسم التمرين عندك', exNamePh: 'مثل: بنش برس',
    searchLabel: 'ابحث عن حركته ثلاثية الأبعاد (بالإنجليزي)',
    muscleFilter: 'تصفية بالعضلة', allMuscles: 'كل العضلات',
    loadingCatalog: 'جارٍ تحميل كتالوج الحركات…',
    saveEx: 'حفظ التمرين', saveNoMove: 'حفظ بدون حركة',
    previewMove: 'معاينة الحركة', previewTitle: 'معاينة الحركة',
    previewHint: 'اختر حركة من القائمة عشان تفعّل المعاينة قبل الحفظ.',
    previewReady: (name) => `الحركة المختارة: ${name} — عاينها قبل ما تحفظ.`,
    cancelExit: 'إلغاء والخروج', backToAdd: 'رجوع للإضافة',
    noMatch: 'ما لقينا حركة مطابقة. جرّب كلمة ثانية أو احفظه بدون حركة.',
    catalogFail: 'ما قدرنا نحمّل كتالوج الحركات. تأكد من الاتصال، أو احفظ التمرين بدون حركة وأضفها لاحقًا.',
    loadingMove: 'جارٍ تحميل الحركة…', pause: 'إيقاف', play: 'تشغيل', speed: 'السرعة',
    goodForm: 'الأداء الصحيح', mistake: 'خطأ', dragHint: 'اسحب على المجسّم عشان تدوّره.',
    exNoMove: 'هذا التمرين بدون حركة ثلاثية الأبعاد.',
    logSetTitle: 'تسجيل جولة', weight: 'الوزن (كجم)', reps: 'التكرارات',
    logSet: (n) => `سجّل الجولة ${n}`, todaySets: 'جولات اليوم',
    set: (n) => `جولة ${n}`, delSet: 'حذف الجولة', noSetsToday: 'ما سجّلت جولات اليوم بعد.',
    lastTimeOn: (d) => `آخر مرة (${d})`, history: 'السجل',
    delEx: 'حذف هذا التمرين من الجدول',
    delExConfirm: (name) => `حذف «${name}» من الجدول؟ سجلّه بيبقى محفوظ على جهازك.`,
    moveFail: 'ما قدرت الحركة تتحمّل. تأكد من الاتصال وحاول مرة ثانية.', retry: 'إعادة المحاولة',
    dateLocale: 'ar-SA',
  },
  en: {
    appTitle: 'My Workouts', docTitle: 'My 3D Workouts', back: 'Back', close: 'Close',
    male: 'Male', female: 'Female', bodyLabel: 'Movement body',
    footer: '3D movements from the <a href="https://github.com/cihataykas/talktofit-3d-exercises" target="_blank" rel="noopener">TalktoFit 3D Exercises</a> project (MIT) · Your data is stored only on your device',
    days: { sat: 'Saturday', sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday' },
    dayShort: { sat: 'Sat', sun: 'Sun', mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri' },
    weekTitle: 'Weekly schedule', weekSub: 'Your days and exercises in one place, with 3D movement for every exercise.',
    statWorkoutDays: 'Workout days', statExercises: 'Exercises planned', statRestDays: 'Rest days',
    today: 'Today', rest: 'Rest', restDay: 'Rest day',
    exCount: (n) => `${n} exercise${n === 1 ? '' : 's'}`, noExYet: 'No exercises yet',
    weekHint: 'Tap any day to name it and add its exercises.',
    dayTitleLabel: 'Day name (e.g. Chest & Triceps)', dayTitlePh: 'No name',
    exercises: 'Exercises', withMove: 'With 3D movement', noMove: 'No movement',
    lastTime: 'Last time', kg: 'kg',
    noExDay: 'You have not added exercises to this day yet.', addEx: 'Add exercise',
    addExTitle: 'Add exercise', exNameLabel: 'Your name for the exercise', exNamePh: 'e.g. Bench press',
    searchLabel: 'Search for its 3D movement',
    muscleFilter: 'Filter by muscle', allMuscles: 'All muscles',
    loadingCatalog: 'Loading the movement catalog…',
    saveEx: 'Save exercise', saveNoMove: 'Save without movement',
    previewMove: 'Preview movement', previewTitle: 'Movement preview',
    previewHint: 'Choose a movement from the list to enable the preview before saving.',
    previewReady: (name) => `Selected: ${name} — preview it before you save.`,
    cancelExit: 'Cancel & exit', backToAdd: 'Back to adding',
    noMatch: 'No matching movement found. Try another word, or save it without a movement.',
    catalogFail: 'Could not load the movement catalog. Check your connection, or save the exercise without a movement and add it later.',
    loadingMove: 'Loading the movement…', pause: 'Pause', play: 'Play', speed: 'Speed',
    goodForm: 'Correct form', mistake: 'Mistake', dragHint: 'Drag on the figure to rotate it.',
    exNoMove: 'This exercise has no 3D movement.',
    logSetTitle: 'Log a set', weight: 'Weight (kg)', reps: 'Reps',
    logSet: (n) => `Log set ${n}`, todaySets: "Today's sets",
    set: (n) => `Set ${n}`, delSet: 'Delete set', noSetsToday: 'No sets logged today yet.',
    lastTimeOn: (d) => `Last time (${d})`, history: 'History',
    delEx: 'Delete this exercise from the schedule',
    delExConfirm: (name) => `Delete “${name}” from the schedule? Its log stays saved on your device.`,
    moveFail: 'The movement could not load. Check your connection and try again.', retry: 'Retry',
    dateLocale: 'en-US',
  },
}

const MUSCLES_AR = {
  Chest: 'صدر', Lats: 'ظهر عريض', 'Upper Back': 'ظهر علوي', 'Lower Back': 'أسفل الظهر',
  Traps: 'ترابيس', 'Front Delts': 'أكتاف أمامية', 'Side Delts': 'أكتاف جانبية',
  'Rear Delts': 'أكتاف خلفية', Biceps: 'بايسبس', Triceps: 'ترايسبس', Forearms: 'سواعد',
  Core: 'بطن وجذع', Quads: 'أفخاذ أمامية', Hamstrings: 'أفخاذ خلفية', Glutes: 'مؤخرة',
  Calves: 'بطات', Adductors: 'ضامة', Abductors: 'مبعدة', 'Hip Flexors': 'ثنيات الورك',
  Neck: 'رقبة', Obliques: 'خواصر', Tibialis: 'ساق أمامية',
}

const blankState = () => ({
  days: Object.fromEntries(DAY_IDS.map((id) => [id, { title: '', rest: false, exercises: [] }])),
  logs: {}, // exerciseId -> [{at: ISO, weight, reps}]
  lang: null, // null = لم يختر اللغة بعد (تظهر شاشة الاختيار أول مرة)
  sex: 'male', // جسم الحركة ثلاثية الأبعاد: 'male' | 'female'
})
let state = blankState()
try {
  const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
  if (saved && saved.days) state = { ...blankState(), ...saved }
} catch { /* بداية نظيفة */ }
if (!['ar', 'en'].includes(state.lang)) state.lang = null
if (!['male', 'female'].includes(state.sex)) state.sex = 'male'
const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(state))

// قبل اختيار اللغة نعرض العربية خلف شاشة الاختيار.
const lang = () => state.lang || 'ar'
const t = (key, ...args) => {
  const v = STR[lang()][key]
  return typeof v === 'function' ? v(...args) : v
}
const muscleName = (name) => (lang() === 'ar' ? MUSCLES_AR[name] || name : name)
const dayName = (id) => STR[lang()].days[id]

const app = document.getElementById('app')
const titleEl = document.getElementById('pageTitle')
const backBtn = document.getElementById('backBtn')
const langBtn = document.getElementById('langBtn')
const sexBtns = document.querySelectorAll('[data-sex]')
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const uid = () => Math.random().toString(36).slice(2, 10)
const CHEV = '<span class="chev" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 5.5-6.5 6.5 6.5 6.5"/></svg></span>'
const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'

let view = { name: 'week' }
let player = null
let catalog = null
let previewCleanup = null // يوقف مشغّل المعاينة عند إغلاق المودال بأي طريقة

function go(next) { view = next; render(); window.scrollTo(0, 0) }
backBtn.onclick = () => go(view.name === 'exercise' ? { name: 'day', day: view.day } : { name: 'week' })

/* ---------- اللغة والجسم (الهيدر + أول فتح) ---------- */
function applyChrome() {
  const l = lang()
  document.documentElement.lang = l
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'
  document.title = t('docTitle')
  backBtn.setAttribute('aria-label', t('back'))
  backBtn.textContent = l === 'ar' ? '→' : '←'
  document.getElementById('modalClose').setAttribute('aria-label', t('close'))
  document.getElementById('foot').innerHTML = t('footer')
  document.getElementById('langBtnText').textContent = l === 'ar' ? 'English' : 'العربية'
  langBtn.setAttribute('aria-label', l === 'ar' ? 'Switch to English' : 'التبديل إلى العربية')
  document.getElementById('sexToggle').setAttribute('aria-label', t('bodyLabel'))
  sexBtns.forEach((b) => {
    b.textContent = t(b.dataset.sex)
    b.classList.toggle('on', state.sex === b.dataset.sex)
    b.setAttribute('aria-pressed', String(state.sex === b.dataset.sex))
  })
}

function setLang(l) {
  state.lang = l
  save()
  document.getElementById('langGate').classList.add('hidden')
  closeModal()
  applyChrome()
  render()
}
langBtn.onclick = () => setLang(lang() === 'ar' ? 'en' : 'ar')
document.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => setLang(b.dataset.lang)))

sexBtns.forEach((b) => (b.onclick = () => {
  if (state.sex === b.dataset.sex) return
  state.sex = b.dataset.sex
  save()
  applyChrome()
  // إن كان تمرين بحركة مفتوحًا، أعد تحميل حركته بالجسم الجديد.
  if (view.name === 'exercise') {
    const ex = state.days[view.day].exercises.find((e) => e.id === view.exId)
    if (ex?.catalogId) startPlayer(ex)
  }
}))

function render() {
  backBtn.classList.toggle('hidden', view.name === 'week')
  document.body.classList.toggle('subview', view.name !== 'week')
  if (view.name === 'week') renderWeek()
  else if (view.name === 'day') renderDay(view.day)
  else renderExercise(view.day, view.exId)
}

/* ---------- الأسبوع ---------- */
function renderWeek() {
  titleEl.textContent = t('appTitle')
  const workoutDays = DAY_IDS.filter((id) => !state.days[id].rest && state.days[id].exercises.length).length
  const totalEx = DAY_IDS.reduce((n, id) => n + state.days[id].exercises.length, 0)
  const restDays = DAY_IDS.filter((id) => state.days[id].rest).length
  app.innerHTML = `
    <section class="hero">
      <h2>${t('weekTitle')}</h2>
      <p>${t('weekSub')}</p>
      <div class="hero-stats">
        <div class="hero-stat"><b>${workoutDays}</b><span>${t('statWorkoutDays')}</span></div>
        <div class="hero-stat"><b>${totalEx}</b><span>${t('statExercises')}</span></div>
        <div class="hero-stat"><b>${restDays}</b><span>${t('statRestDays')}</span></div>
      </div>
    </section>
    <div class="list">` + DAY_IDS.map((id) => {
    const d = state.days[id]
    const sub = d.rest ? t('restDay') : d.exercises.length ? t('exCount', d.exercises.length) : t('noExYet')
    return `<button class="day-card ${id === TODAY ? 'today' : ''}" data-day="${id}">
      <span class="tile">${STR[lang()].dayShort[id]}</span>
      <span class="row-main">
        <span class="row-title"><span class="name">${dayName(id)}</span>${id === TODAY ? `<span class="badge">${t('today')}</span>` : ''}${d.rest ? `<span class="badge rest">${t('rest')}</span>` : ''}</span>
        <span class="row-sub">${esc(d.title) || sub}${d.title ? ` · ${sub}` : ''}</span>
      </span>
      ${CHEV}
    </button>`
  }).join('') + `</div><p class="muted week-hint">${t('weekHint')}</p>`
  app.querySelectorAll('[data-day]').forEach((el) => (el.onclick = () => go({ name: 'day', day: el.dataset.day })))
}

/* ---------- اليوم ---------- */
function renderDay(dayId) {
  const d = state.days[dayId]
  titleEl.textContent = dayName(dayId) + (d.title ? ` · ${d.title}` : '')
  app.innerHTML = `
    <section class="panel">
      <div class="field">
        <label for="dayTitle">${t('dayTitleLabel')}</label>
        <input id="dayTitle" value="${esc(d.title)}" placeholder="${esc(t('dayTitlePh'))}">
      </div>
      <div class="switch-row">
        <span class="sw-text">${t('restDay')}</span>
        <span class="switch"><input type="checkbox" id="dayRest" ${d.rest ? 'checked' : ''} aria-label="${esc(t('restDay'))}"><span class="track"></span></span>
      </div>
    </section>
    <h2 class="section">${t('exercises')}</h2>
    ${d.exercises.length ? `<div class="list">${d.exercises.map((ex, i) => `
      <button class="ex-card" data-ex="${ex.id}">
        <span class="tile num">${i + 1}</span>
        <span class="row-main">
          <span class="row-title"><span class="name">${esc(ex.name)}</span></span>
          <span class="row-sub">${ex.catalogId ? t('withMove') : t('noMove')}${lastLogText(ex.id) ? ` · ${t('lastTime')}: ${lastLogText(ex.id)}` : ''}</span>
        </span>
        ${CHEV}
      </button>`).join('')}</div>` : `<div class="empty">${t('noExDay')}</div>`}
    <button class="btn block mt" id="addEx">${PLUS}${t('addEx')}</button>`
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
const closeModal = () => {
  previewCleanup?.()
  previewCleanup = null
  document.getElementById('modal').classList.add('hidden')
}
document.getElementById('modalClose').onclick = closeModal
document.getElementById('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal() })

async function openAddExercise(dayId) {
  const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.2"/></svg>'
  openModal(t('addExTitle'), `
    <div id="addFormPane">
      <div class="field">
        <label for="exName">${t('exNameLabel')}</label>
        <input id="exName" placeholder="${esc(t('exNamePh'))}">
      </div>
      <div class="field">
        <label for="exSearch">${t('searchLabel')}</label>
        <input id="exSearch" type="search" placeholder="bench press" dir="ltr" style="text-align:left">
      </div>
      <div class="field">
        <label for="exMuscle">${t('muscleFilter')}</label>
        <select id="exMuscle"><option value="">${t('allMuscles')}</option></select>
      </div>
      <div id="exResults" class="results"><p class="muted">${t('loadingCatalog')}</p></div>
      <div class="sheet-actions">
        <p class="action-hint" id="previewHint">${t('previewHint')}</p>
        <button class="btn preview block" id="exPreview" disabled>${EYE}${t('previewMove')}</button>
        <div class="action-row">
          <button class="btn block" id="exSave">${t('saveNoMove')}</button>
          <button class="btn ghost block" id="exCancel">${t('cancelExit')}</button>
        </div>
      </div>
    </div>
    <div id="previewPane" class="hidden">
      <div class="preview-head">
        <div class="en" dir="ltr" id="previewName"></div>
        <div class="mus" id="previewMuscles"></div>
      </div>
      <div class="player-wrap preview-wrap">
        <canvas id="previewCanvas"></canvas>
        <div class="player-msg" id="previewMsg"><span class="spinner" aria-hidden="true"></span><span>${t('loadingMove')}</span></div>
      </div>
      <div class="controls">
        <button class="btn secondary" id="previewPlayBtn">${t('pause')}</button>
        <select id="previewSpeedSel" aria-label="${esc(t('speed'))}">
          <option value="0.5">${t('speed')} 0.5×</option><option value="1" selected>${t('speed')} 1×</option>
          <option value="1.5">${t('speed')} 1.5×</option><option value="2">${t('speed')} 2×</option>
        </select>
      </div>
      <p class="muted drag-hint">${t('dragHint')}</p>
      <div class="action-row preview-actions">
        <button class="btn block" id="previewSave">${t('saveEx')}</button>
        <button class="btn secondary block" id="previewBack">${t('backToAdd')}</button>
      </div>
    </div>`)
  let picked = null
  let previewPlayer = null
  let previewToken = 0
  const nameInput = document.getElementById('exName')
  const saveBtn = document.getElementById('exSave')
  const previewBtn = document.getElementById('exPreview')
  const previewHint = document.getElementById('previewHint')
  const formPane = document.getElementById('addFormPane')
  const previewPane = document.getElementById('previewPane')
  const sheet = document.querySelector('#modal .sheet')

  const stopPreview = () => {
    previewToken++
    previewPlayer?.dispose()
    previewPlayer = null
  }
  previewCleanup = stopPreview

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
  saveBtn.onclick = () => doSave(picked)
  document.getElementById('exCancel').onclick = closeModal
  document.getElementById('previewSave').onclick = () => doSave(picked)

  const backToForm = () => {
    stopPreview()
    previewPane.classList.add('hidden')
    formPane.classList.remove('hidden')
    document.getElementById('modalTitle').textContent = t('addExTitle')
    sheet.scrollTop = 0
  }
  document.getElementById('previewBack').onclick = backToForm

  const startPreview = async () => {
    if (!picked) return
    const token = ++previewToken
    const canvas = document.getElementById('previewCanvas')
    const msg = document.getElementById('previewMsg')
    const playBtn = document.getElementById('previewPlayBtn')
    const speedSel = document.getElementById('previewSpeedSel')
    msg.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>${t('loadingMove')}</span>`
    msg.classList.remove('hidden')
    playBtn.textContent = t('pause')
    try {
      previewPlayer?.dispose()
      previewPlayer = new ExercisePlayer(canvas, { data: DATA_BASE, accent: 0x03d173 })
      const ok = await previewPlayer.load(picked.id, state.sex, picked.muscles.map((m) => m.share))
      if (token !== previewToken) return // رجع/أغلق أثناء التحميل
      if (!ok) throw new Error('preview load failed')
      msg.classList.add('hidden')
      playBtn.onclick = () => {
        if (!previewPlayer) return
        if (previewPlayer.playing) { previewPlayer.pause(); playBtn.textContent = t('play') }
        else { previewPlayer.play(); playBtn.textContent = t('pause') }
      }
      previewPlayer.speed = parseFloat(speedSel.value)
      speedSel.onchange = (e) => { if (previewPlayer) previewPlayer.speed = parseFloat(e.target.value) }
    } catch (err) {
      if (token !== previewToken) return
      console.error(err)
      msg.innerHTML = `<span>${t('moveFail')}</span>
        <button class="btn small" id="previewRetryBtn">${t('retry')}</button>`
      msg.classList.remove('hidden')
      document.getElementById('previewRetryBtn').onclick = startPreview
    }
  }

  previewBtn.onclick = () => {
    if (!picked) return
    document.getElementById('previewName').textContent = picked.name
    document.getElementById('previewMuscles').textContent =
      picked.muscles.map((m) => muscleName(m.name)).join(' · ')
    formPane.classList.add('hidden')
    previewPane.classList.remove('hidden')
    document.getElementById('modalTitle').textContent = t('previewTitle')
    sheet.scrollTop = 0
    startPreview()
  }

  try {
    const items = await loadCatalog()
    // قد يكون المودال أُغلق أثناء تحميل الكتالوج.
    if (!document.getElementById('exResults')) return
    const muscleSel = document.getElementById('exMuscle')
    ;[...new Set(items.flatMap((e) => e.muscles.map((m) => m.name)))].sort()
      .forEach((m) => muscleSel.insertAdjacentHTML('beforeend', `<option value="${esc(m)}">${esc(muscleName(m))}</option>`))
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
          <div class="mus">${e.muscles.map((m) => esc(muscleName(m.name))).join(' · ')}</div>
        </button>`).join('') : `<p class="muted">${t('noMatch')}</p>`
      results.querySelectorAll('[data-id]').forEach((el) => (el.onclick = () => {
        picked = items.find((e) => e.id === el.dataset.id)
        if (!nameInput.value.trim()) nameInput.value = picked.name
        previewBtn.disabled = false
        previewHint.textContent = t('previewReady', picked.name)
        previewHint.classList.add('ready')
        saveBtn.textContent = t('saveEx')
        draw()
      }))
    }
    document.getElementById('exSearch').oninput = draw
    muscleSel.onchange = draw
    draw()
  } catch {
    const results = document.getElementById('exResults')
    if (results) results.innerHTML = `<p class="muted">${t('catalogFail')}</p>`
    previewHint.textContent = t('catalogFail')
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
  return prev[1].map((s) => `${s.weight}${t('kg')}×${s.reps}`).join(lang() === 'ar' ? '، ' : ', ')
}
const fmtDate = (k) => new Date(k + 'T12:00:00').toLocaleDateString(t('dateLocale'), { weekday: 'long', day: 'numeric', month: 'long' })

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
      <div class="player-msg" id="playerMsg"><span class="spinner" aria-hidden="true"></span><span>${t('loadingMove')}</span></div>
    </div>
    <div class="controls">
      <button class="btn secondary" id="playBtn">${t('pause')}</button>
      <select id="speedSel" aria-label="${esc(t('speed'))}">
        <option value="0.5">${t('speed')} 0.5×</option><option value="1" selected>${t('speed')} 1×</option>
        <option value="1.5">${t('speed')} 1.5×</option><option value="2">${t('speed')} 2×</option>
      </select>
    </div>
    ${ex.mistakes?.length ? `<div class="chips" id="mistakeChips">
      <button class="chip on" data-mode="good">${t('goodForm')}</button>
      ${ex.mistakes.map((m, i) => `<button class="chip bad" data-mode="${i}">${t('mistake')}: ${esc(m.label)}</button>`).join('')}
    </div>` : ''}
    <p class="muted drag-hint">${t('dragHint')}</p>`
    : `<div class="empty">${t('exNoMove')}</div>`}

    <h2 class="section">${t('logSetTitle')}</h2>
    <section class="panel">
      <div class="row">
        <div class="field"><label for="wInput">${t('weight')}</label><input id="wInput" type="number" inputmode="decimal" min="0" step="0.5" placeholder="60"></div>
        <div class="field"><label for="rInput">${t('reps')}</label><input id="rInput" type="number" inputmode="numeric" min="1" step="1" placeholder="10"></div>
      </div>
      <button class="btn block mt" id="logBtn">${t('logSet', todaySets.length + 1)}</button>
    </section>

    <h2 class="section">${t('todaySets')}</h2>
    ${todaySets.length ? `<div class="set-list">${todaySets.map((s, i) => `
      <div class="set-row"><span class="set-no">${i + 1}</span><span class="set-val">${t('set', i + 1)} · <b>${s.weight} ${t('kg')} × ${s.reps}</b></span>
      <button class="del" data-del="${s.at}" aria-label="${esc(t('delSet'))}">✕</button></div>`).join('')}</div>`
      : `<p class="muted">${t('noSetsToday')}</p>`}

    ${prev ? `<h2 class="section">${t('lastTimeOn', fmtDate(prev[0]))}</h2>
      <div class="set-list">${prev[1].map((s, i) => `<div class="set-row"><span class="set-no">${i + 1}</span><span class="set-val">${t('set', i + 1)} · <b>${s.weight} ${t('kg')} × ${s.reps}</b></span></div>`).join('')}</div>` : ''}

    ${history.length > 1 ? `<h2 class="section">${t('history')}</h2><div class="set-list">${history.slice(1).map(([k, sets]) => `
      <div class="set-row"><span class="set-val">${fmtDate(k)}</span><span class="muted">${sets.map((s) => `${s.weight}×${s.reps}`).join(lang() === 'ar' ? '، ' : ', ')}</span></div>`).join('')}</div>` : ''}

    <button class="btn danger block" id="delEx" style="margin-top:32px">${t('delEx')}</button>`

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
    if (!confirm(t('delExConfirm', ex.name))) return
    state.days[dayId].exercises = state.days[dayId].exercises.filter((e) => e.id !== exId)
    save(); go({ name: 'day', day: dayId })
  }

  if (ex.catalogId) startPlayer(ex)
}

async function startPlayer(ex) {
  const canvas = document.getElementById('player')
  const msg = document.getElementById('playerMsg')
  if (!canvas || !msg) return
  msg.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>${t('loadingMove')}</span>`
  msg.classList.remove('hidden')
  document.querySelectorAll('#mistakeChips .chip').forEach((c) => c.classList.toggle('on', c.dataset.mode === 'good'))
  try {
    player?.dispose()
    player = new ExercisePlayer(canvas, { data: DATA_BASE, accent: 0x03d173 })
    const ok = await player.load(ex.catalogId, state.sex, ex.shares || [])
    if (!ok) return
    msg.classList.add('hidden')
    const playBtn = document.getElementById('playBtn')
    playBtn.textContent = t('pause')
    playBtn.onclick = () => {
      if (player.playing) { player.pause(); playBtn.textContent = t('play') }
      else { player.play(); playBtn.textContent = t('pause') }
    }
    const speedSel = document.getElementById('speedSel')
    player.speed = parseFloat(speedSel.value)
    speedSel.onchange = (e) => { player.speed = parseFloat(e.target.value) }
    document.querySelectorAll('#mistakeChips .chip').forEach((chip) => (chip.onclick = () => {
      document.querySelectorAll('#mistakeChips .chip').forEach((c) => c.classList.remove('on'))
      chip.classList.add('on')
      if (chip.dataset.mode === 'good') player.compare(null)
      else player.compare(ex.mistakes[Number(chip.dataset.mode)], true)
    }))
  } catch (err) {
    console.error(err)
    msg.innerHTML = `<span>${t('moveFail')}</span>
      <button class="btn small" id="retryBtn">${t('retry')}</button>`
    msg.classList.remove('hidden')
    document.getElementById('retryBtn').onclick = () => startPlayer(ex)
  }
}

applyChrome()
if (!state.lang) document.getElementById('langGate').classList.remove('hidden')
render()
