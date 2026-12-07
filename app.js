/* منصة التمريض — نسخة تجريبية
   المحتوى الأساسي في content.json، وأي إضافة من الواجهة بتتحفظ في المتصفح (localStorage)
   لحد ما نربطها بقاعدة بيانات. كل حاجة هنا تجريبية. */

const LS = {
  added: 'pfx.added.v1',
  progress: 'pfx.progress.v1',
  plan: 'pfx.plan.v1',
  profile: 'pfx.profile.v1',
  pts: 'pfx.pts.v1',
  theme: 'pfx.theme.v1',
  bebo: 'pfx.bebo.v1'
};

const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

let BASE = null;      // content.json
let added = store.get(LS.added, {});
const progress = store.get(LS.progress, { pod: {}, cards: {}, quiz: {} });
const planDone = store.get(LS.plan, {});
const profile = store.get(LS.profile, { name: 'محمد الشاذلي', year: 'السنة الرابعة' });
let beboMsgs = store.get(LS.bebo, null);
let points = store.get(LS.pts, 0);

/* ---------------- helpers ---------------- */
const AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
const ar = n => String(n).replace(/\d/g, d => AR[+d]);
const mmss = s => { s = Math.max(0, Math.round(s || 0)); return ar(Math.floor(s / 60)) + ':' + ar(String(s % 60).padStart(2, '0')); };
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = p => p + '-' + Math.random().toString(36).slice(2, 7);
const ICONS = {
  home: '<path d="M3 10.6 12 3l9 7.6V21H3z"/><path d="M9.5 21v-6h5v6"/>',
  book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v18H6.5A1.5 1.5 0 0 0 5 22z"/><path d="M9 7.5h6M9 11h6"/>',
  head: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2.5" y="14" width="4.5" height="7" rx="2"/><rect x="17" y="14" width="4.5" height="7" rx="2"/>',
  doc: '<path d="M6.5 3H14l4.5 4.5V21h-12z"/><path d="M14 3v5h4.5"/><path d="M9 13h6M9 16.5h6"/>',
  cards: '<rect x="3" y="6" width="12" height="15" rx="2"/><path d="M7.5 3h9A2.5 2.5 0 0 1 19 5.5V17"/>',
  layers: '<path d="M12 3 3 8l9 5 9-5z"/><path d="M3 13.5 12 18.5l9-5"/>',
  flame: '<path d="M12 3c3.2 4 5.2 5.2 5.2 9a5.2 5.2 0 0 1-10.4 0c0-2 1-3.2 2.2-4.2 0 2 .8 3.2 2 3.2 1-2-.2-5 1-8z"/>',
  swords: '<path d="M4 4l9 9M20 4l-9 9"/><path d="M4 4h3.5v3.5M20 4h-3.5v3.5"/><path d="M8.5 15.5 5 19M15.5 15.5 19 19"/>',
  trophy: '<path d="M8 4h8v4.5a4 4 0 0 1-8 0z"/><path d="M8 5H5v1.5A3.5 3.5 0 0 0 8 10M16 5h3v1.5A3.5 3.5 0 0 1 16 10"/><path d="M12 12.5V16M8.5 20h7M10 20l.5-4h3l.5 4"/>',
  cal: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  chart: '<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>',
  medal: '<circle cx="12" cy="14.5" r="5"/><path d="M8.5 10 6 3h12l-2.5 7"/><path d="M10 14.5l1.5 1.5 2.5-2.5"/>',
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13v2M15 13v2M2 12v4M22 12v4"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/>',
  file: '<path d="M6.5 3H14l4.5 4.5V21h-12z"/><path d="M14 3v5h4.5"/>',
  user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v2.6M12 18.9v2.6M4.2 4.2l1.9 1.9M17.9 17.9l1.9 1.9M2.5 12h2.6M18.9 12h2.6M4.2 19.8l1.9-1.9M17.9 6.1l1.9-1.9"/>',
  play: '<path d="M8 5.2 19 12 8 18.8z"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  check: '<path d="M4.5 12.5 9.5 17.5 20 6.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="M5 5l14 14M19 5 5 19"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.doc}</svg>`;
function addPoints(n) { points = Math.max(0, points + n); store.set(LS.pts, points); paintPts(); }
function paintPts() { const el = document.getElementById('ptsPill'); if (el) el.textContent = ar(points) + ' نقطة'; }
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(t._h); t._h = setTimeout(() => t.hidden = true, 2600);
}
function items(sec) { return (BASE && BASE[sec] ? BASE[sec] : []).concat(added[sec] || []); }
function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

/* ---------------- sections ---------------- */
const SECTIONS = [
  { id: 'home',        icon: 'home',   ar: 'الرئيسية',            sub: 'نظرة سريعة على يومك', tab: true },
  { id: 'study',       icon: 'book',   ar: 'المذاكرة والتدريب',    sub: 'بنوك أسئلة وامتحانات', tab: true },
  { id: 'podcast',     icon: 'head',   ar: 'البودكاست',            sub: 'كل شابتر متشرح صوت', tab: true },
  { id: 'summaries',   icon: 'doc',    ar: 'الملخصات',             sub: 'ملخصات سريعة للمواد', tab: true },
  { id: 'flashcards',  icon: 'cards',  ar: 'البطاقات',             sub: 'كروت مراجعة سريعة' },
  { id: 'subjects',    icon: 'layers', ar: 'المواد والمواضيع',     sub: 'المواد والشباترات' },
  { id: 'daily',       icon: 'flame',  ar: 'التحدي اليومي',        sub: 'سؤال واحد كل يوم' },
  { id: 'arena',       icon: 'swords', ar: 'ساحة الأصدقاء',        sub: 'تحديات مع أصحابك' },
  { id: 'leaderboard', icon: 'trophy', ar: 'المتصدرون',            sub: 'ترتيب النقاط' },
  { id: 'plan',        icon: 'cal',    ar: 'خطتي',                 sub: 'مهامك الأسبوعية' },
  { id: 'progress',    icon: 'chart',  ar: 'تقدمي',                sub: 'مذاكرة وسماع' },
  { id: 'badges',      icon: 'medal',  ar: 'الشارات',              sub: 'اللي كسبته' },
  { id: 'bebo',        icon: 'bot',    ar: 'بيبو',                 sub: 'مساعد المذاكرة' },
  { id: 'saved',       icon: 'star',   ar: 'أسئلتي المحفوظة',      sub: 'كل اللي حفظته' },
  { id: 'results',     icon: 'file',   ar: 'سجل النتائج',          sub: 'جلساتك السابقة' },
  { id: 'profile',     icon: 'user',   ar: 'الملف الشخصي',         sub: 'اسمك وسنتك' },
  { id: 'settings',    icon: 'gear',   ar: 'الإعدادات',            sub: 'الوضع والبيانات' }
];
const byId = id => SECTIONS.find(s => s.id === id) || SECTIONS[0];

/* ---------------- nav ---------------- */
function paintNav() {
  const cur = route();
  document.getElementById('sideNav').innerHTML = SECTIONS.map(s =>
    `<a class="navlink ${s.id === cur ? 'on' : ''}" href="#/${s.id}">${ic(s.icon)}<span>${s.ar}</span></a>`).join('');
  document.getElementById('tabbar').innerHTML = SECTIONS.filter(s => s.tab).map(s =>
    `<a class="${s.id === cur ? 'on' : ''}" href="#/${s.id}">${ic(s.icon)}<span>${s.ar.split(' ')[0]}</span></a>`).join('')
    + `<a data-act="openSheet">${ic('menu')}<span>المزيد</span></a>`;
  document.getElementById('sheetGrid').innerHTML = SECTIONS.map(s =>
    `<a href="#/${s.id}" data-act="closeSheet">${ic(s.icon)}<span>${s.ar}</span></a>`).join('');
}

function route() {
  const h = (location.hash || '#/home').replace('#/', '').split('?')[0];
  return byId(h).id;
}

/* ---------------- generic add form ---------------- */
const FIELDS = {
  summaries: [
    { k: 'title', l: 'عنوان الملخص', ph: 'مثال: ملخص النفاس' },
    { k: 'subject', l: 'المادة', ph: 'النساء والتوليد' },
    { k: 'body', l: 'نص الملخص', t: 'ta', ph: 'اكتب أهم النقط…' },
    { k: 'link', l: 'لينك ملف (اختياري)', ph: 'https://…' }
  ],
  questions: [
    { k: 'title', l: 'اسم بنك الأسئلة', ph: 'مثال: بنك شابتر ١' },
    { k: 'subject', l: 'المادة', ph: 'النساء والتوليد' },
    { k: 'q', l: 'السؤال', ph: 'اكتب السؤال…' },
    { k: 'options', l: 'الاختيارات (كل اختيار في سطر)', t: 'ta', ph: 'اختيار ١\nاختيار ٢\nاختيار ٣\nاختيار ٤' },
    { k: 'answer', l: 'رقم الإجابة الصح (١ للأول)', ph: '1' }
  ],
  flashcards: [
    { k: 'title', l: 'اسم المجموعة', ph: 'مثال: مصطلحات' },
    { k: 'front', l: 'الوجه الأول', ph: 'Lochia rubra' },
    { k: 'back', l: 'الوجه الثاني', t: 'ta', ph: 'الشرح…' }
  ],
  podcast: [
    { k: 'title', l: 'عنوان الحلقة', ph: 'مثال: الشابتر الأول' },
    { k: 'subject', l: 'المادة', ph: 'النساء والتوليد' },
    { k: 'src', l: 'لينك ملف الصوت (mp3)', ph: 'sample.mp3 أو رابط مباشر' },
    { k: 'dur', l: 'المدة بالثواني (اختياري)', ph: '724' }
  ],
  subjects: [
    { k: 'name', l: 'اسم المادة', ph: 'مثال: الباطنة' },
    { k: 'icon', l: 'إيموجي', ph: '🩺' },
    { k: 'chapters', l: 'الشباترات (كل واحد في سطر)', t: 'ta', ph: 'الشابتر الأول\nالشابتر الثاني' }
  ],
  daily: [
    { k: 'q', l: 'السؤال', ph: 'اكتب السؤال…' },
    { k: 'options', l: 'الاختيارات (كل اختيار في سطر)', t: 'ta', ph: 'أ\nب\nج\nد' },
    { k: 'answer', l: 'رقم الإجابة الصح (١ للأول)', ph: '1' }
  ],
  arena: [{ k: 'name', l: 'اسم الصاحب', ph: 'اسم' }, { k: 'pts', l: 'نقاطه', ph: '0' }],
  leaderboard: [{ k: 'name', l: 'الاسم', ph: 'اسم' }, { k: 'pts', l: 'النقاط', ph: '0' }],
  plan: [{ k: 'title', l: 'المهمة', ph: 'مثال: راجع شابتر النفاس' }],
  badges: [{ k: 'title', l: 'اسم الشارة', ph: 'أول خطوة' }, { k: 'desc', l: 'الوصف', t: 'ta', ph: 'بتتفتح لما…' }],
  results: [{ k: 'title', l: 'اسم الجلسة', ph: 'جلسة تدريب' }, { k: 'score', l: 'النتيجة', ph: '٨ / ١٠' }],
  saved: [{ k: 'q', l: 'السؤال', t: 'ta', ph: 'السؤال اللي عايز تحفظه' }, { k: 'note', l: 'ملاحظة (اختياري)', ph: '' }]
};

function openAdd(sec) {
  const fields = FIELDS[sec];
  if (!fields) { toast('القسم ده بيتعدل من ملف المحتوى'); return; }
  const box = document.getElementById('modalIn');
  box.innerHTML = `
    <h3>إضافة عنصر — ${esc(byId(sec).ar)}</h3>
    <p class="hint">العنصر بيتحفظ على جهازك فورًا ويظهر في القسم. للحفظ الدائم على الموقع انسخه في <code>content.json</code>.</p>
    <form id="addForm">
      ${fields.map(f => `<div class="field"><label>${esc(f.l)}</label>${f.t === 'ta'
        ? `<textarea name="${f.k}" placeholder="${esc(f.ph || '')}"></textarea>`
        : `<input name="${f.k}" placeholder="${esc(f.ph || '')}" ${f.k === 'dur' || f.k === 'answer' || f.k === 'pts' ? 'inputmode="numeric"' : ''} />`}</div>`).join('')}
      <div class="modal-actions">
        <button type="button" class="btn ghost" data-act="closeModal">إلغاء</button>
        <button type="submit" class="btn gold">إضافة</button>
      </div>
    </form>`;
  document.getElementById('modal').hidden = false;
  box.querySelector('input,textarea').focus();
  box.querySelector('#addForm').onsubmit = e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const obj = { id: uid(sec) };
    fields.forEach(f => {
      let v = (fd.get(f.k) || '').toString().trim();
      if (f.k === 'options') v = v.split('\n').map(s => s.trim()).filter(Boolean);
      if (f.k === 'chapters') v = v.split('\n').map(s => s.trim()).filter(Boolean);
      if (f.k === 'answer') v = Math.max(0, (parseInt(v, 10) || 1) - 1);
      if (f.k === 'pts' || f.k === 'dur') v = parseInt(v, 10) || 0;
      obj[f.k] = v;
    });
    if (sec === 'questions') { obj.items = [{ q: obj.q, options: obj.options, answer: obj.answer, explain: '' }]; delete obj.q; delete obj.options; delete obj.answer; }
    if (sec === 'flashcards') { obj.cards = [{ front: obj.front, back: obj.back }]; delete obj.front; delete obj.back; }
    added[sec] = (added[sec] || []).concat([obj]);
    store.set(LS.added, added);
    closeModal(); render(); toast('اتضاف ✓');
  };
}
function closeModal() { document.getElementById('modal').hidden = true; }

/* ---------------- renderers ---------------- */
const R = {};

R.home = () => {
  const eps = items('podcast').length, bks = items('questions').length, sums = items('summaries').length;
  return `
  <div class="hero">
    <h2>أهلًا ${esc(profile.name)}</h2>
    <p>دي نسخة تجريبية من المنصة: كل الأقسام موجودة وشغالة، وكل قسم فيه عنصر تجريبي واحد عشان تشوف شكله. تقدر تضيف عنصر جديد من أي قسم، وتعدّل المحتوى الأساسي من ملف <code>content.json</code>.</p>
    <div class="row">
      <a class="btn gold" href="#/podcast">افتح البودكاست</a>
      <a class="btn" href="#/study">ابدأ مذاكرة</a>
      <a class="btn ghost" href="#/settings">طريقة إضافة المحتوى</a>
    </div>
  </div>
  <div class="stats">
    <div class="stat"><b>${ar(eps)}</b><span>حلقات</span></div>
    <div class="stat"><b>${ar(sums)}</b><span>ملخصات</span></div>
    <div class="stat"><b>${ar(bks)}</b><span>بنوك أسئلة</span></div>
    <div class="stat"><b>${ar(points)}</b><span>نقطتك</span></div>
  </div>
  <div class="card">
    <h2>أقسام المنصة</h2>
    <p class="sub">${ar(SECTIONS.length)} قسم — كلهم شغالين</p>
    <div class="sheet-grid">${SECTIONS.filter(s => s.id !== 'home').map(s =>
      `<a href="#/${s.id}">${ic(s.icon)}<span>${s.ar}</span></a>`).join('')}</div>
  </div>`;
};

R.subjects = () => {
  const list = items('subjects');
  return card('المواد والمواضيع', 'المواد اللي بتذاكرها وشباتراتها', 'subjects',
    list.length ? `<ul class="list">${list.map(s => `
      <li class="item"><span class="ico">${ic('book')}</span>
        <span class="txt"><b>${esc(s.name)}</b><small>${ar((s.chapters || []).length)} شابتر</small></span>
      </li>`).join('')}</ul>` : emptyBox('لسه مفيش مواد'));
};

R.summaries = () => {
  const list = items('summaries');
  return card('الملخصات', 'ملخصات سريعة — دوس على أي ملخص يفتح', 'summaries',
    list.length ? `<ul class="list">${list.map(s => `
      <li class="item" data-act="openSummary" data-id="${esc(s.id)}" role="button" tabindex="0">
        <span class="ico">${ic('doc')}</span>
        <span class="txt"><b>${esc(s.title)}</b><small>${esc(s.subject || 'بدون مادة')}</small></span>
        <span class="tag">افتح</span>
      </li>`).join('')}</ul>` : emptyBox('لسه مفيش ملخصات'));
};

R.study = () => {
  const list = items('questions');
  return card('المذاكرة والتدريب', 'بنوك أسئلة — كل بنك فيه أسئلة اختيار من متعدد', 'questions',
    list.length ? list.map(b => `
      <div class="card" style="margin-bottom:10px">
        <div class="section-head"><h2>${esc(b.title)}</h2><span class="tag">${esc(b.subject || '')}</span></div>
        ${(b.items || []).map((q, qi) => questionBlock(b.id, qi, q)).join('')}
      </div>`).join('') : emptyBox('لسه مفيش بنوك أسئلة'));
};

function questionBlock(bid, qi, q) {
  const key = bid + ':' + qi;
  const picked = progress.quiz[key];
  return `<div class="qblock">
    <p style="font-size:13.5px;line-height:1.8;margin:0 0 10px">${esc(q.q)}</p>
    ${(q.options || []).map((o, i) => {
      let cls = 'qopt';
      if (picked != null) { if (i === q.answer) cls += ' ok'; else if (i === picked) cls += ' no'; }
      return `<button class="${cls}" data-act="answer" data-key="${esc(key)}" data-i="${i}" data-a="${q.answer}">${esc(o)}</button>`;
    }).join('')}
    ${picked != null ? `<div class="demo-note">✓ الإجابة الصح: ${esc((q.options || [])[q.answer] || '')}${q.explain ? ' — ' + esc(q.explain) : ''}</div>` : ''}
  </div>`;
}

R.flashcards = () => {
  const decks = items('flashcards');
  return card('البطاقات', 'دوس على الكارت يقلب', 'flashcards',
    decks.length ? decks.map((d, di) => `
      <div class="card" style="margin-bottom:10px">
        <div class="section-head"><h2>${esc(d.title)}</h2><span class="tag">${ar((d.cards || []).length)} كارت</span></div>
        <div class="list">${(d.cards || []).map((c, ci) => `
          <div class="flip" data-act="flip" data-k="${esc(d.id)}:${ci}">
            <div class="flip-in">
              <div class="face">${esc(c.front)}</div>
              <div class="face back">${esc(c.back)}</div>
            </div>
          </div>`).join('')}</div>
      </div>`).join('') : emptyBox('لسه مفيش بطاقات'));
};

R.podcast = () => {
  const list = items('podcast');
  const subs = [...new Set(list.map(e => e.subject || 'عام'))];
  const cur = sessionStorage.getItem('pfx.podsub') || subs[0];
  const shown = list.filter(e => (e.subject || 'عام') === cur);
  return `
  <div class="card">
    <h2>البودكاست</h2>
    <p class="sub">كل شابتر متشرح صوت — اختار المادة وسمّع</p>
    <div class="row" style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px">
      ${subs.map(s => `<button class="btn ${s === cur ? 'gold' : ''}" data-act="podsub" data-s="${esc(s)}">${esc(s)}</button>`).join('')}
    </div>
    ${shown.length ? `<ul class="list">${shown.map(e => {
      const p = progress.pod[e.id] || {};
      return `<li class="item">
        <button class="play-btn" data-act="podplay" data-id="${esc(e.id)}" aria-label="تشغيل">${ic('play')}</button>
        <span class="txt"><b>${esc(e.title)}</b><small>${p.done ? '✓ اتسمع' : p.pos ? 'كمّل من ' + mmss(p.pos) : 'لسه مسمعتوش'}</small></span>
        <span class="tag">${e.dur ? mmss(e.dur) : '—'}</span>
      </li>`;
    }).join('')}</ul>` : emptyBox('لسه مفيش حلقات في المادة دي')}
    <div class="hr"></div>
    <div class="player">
      <div class="bar">
        <button class="play-btn" id="bigPlay" data-act="podtoggle">${ic('play')}</button>
        <input class="seek" id="seek" type="range" min="0" max="1000" value="0" />
        <span class="time" id="tnow">٠:٠٠</span>
      </div>
      <div style="font-size:12px;color:var(--muted)" id="nowPlaying">مفيش حاجة شغالة</div>
    </div>
    <div class="demo-note">أي إضافة من هنا بتظهر فورًا على جهازك وتتحفظ في المتصفح.</div>
  </div>
  ${card('إدارة الحلقات', 'ضيف حلقة جديدة بالصوت بتاعها', 'podcast',
    `<p style="font-size:12.5px;line-height:1.9;color:var(--muted);margin:0">كل حلقة عبارة عن عنوان + مادة + ملف mp3. الملفات نفسها بتترفع مع الموقع، وأسماؤها بتتكتب في <code>content.json</code>.</p>`)}`;
};

R.daily = () => {
  const list = items('daily');
  if (!list.length) return card('التحدي اليومي', '', 'daily', emptyBox('لسه مفيش تحدي'));
  const q = list[0];
  return card('التحدي اليومي', 'سؤال واحد كل يوم — جاوب وخذ نقاط', 'daily', questionBlock('daily', 0, q));
};

R.arena = () => card('ساحة الأصدقاء', 'تحديات مع أصحابك', 'arena',
  items('arena').length ? `<ul class="list">${items('arena').map(a => `
    <li class="item"><span class="ico">${ic('swords')}</span>
      <span class="txt"><b>${esc(a.name)}</b><small>${ar(a.pts || 0)} نقطة</small></span>
      <span class="tag w">${esc(a.status || 'متاح')}</span></li>`).join('')}</ul>` : emptyBox('لسه مفيش أصحاب'));

R.leaderboard = () => {
  const list = items('leaderboard').slice().sort((a, b) => (b.pts || 0) - (a.pts || 0));
  return card('المتصدرون', 'ترتيب النقاط', 'leaderboard',
    list.length ? `<ul class="list">${list.map((l, i) => `
      <li class="item"><span class="ico">${ic('trophy')}</span><span class="tag">${ar(i + 1)}</span>
        <span class="txt"><b>${esc(l.name)}${l.me ? ' (أنت)' : ''}</b><small>${ar(l.pts || 0)} نقطة</small></span></li>`).join('')}</ul>`
      : emptyBox('لسه مفيش لاعبين'));
};

R.plan = () => {
  const list = items('plan');
  return card('خطتي', 'علّم على اللي خلصته', 'plan',
    list.length ? `<ul class="list">${list.map(t => `
      <li class="item"><button class="play-btn" style="width:34px;height:34px;flex:0 0 34px;font-size:13px"
        data-act="plantoggle" data-id="${esc(t.id)}">${planDone[t.id] ? ic('check') : ''}</button>
        <span class="txt"><b style="${planDone[t.id] ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(t.title)}</b>
        <small>${planDone[t.id] ? 'خلصت' : 'لسه'}</small></span></li>`).join('')}</ul>` : emptyBox('لسه مفيش مهام'));
};

R.progress = () => {
  const pods = items('podcast');
  const heard = pods.filter(e => (progress.pod[e.id] || {}).done).length;
  const cards = Object.keys(progress.cards || {}).length;
  const answered = Object.keys(progress.quiz || {}).length;
  const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
  const bar = (label, a, b) => `
    <div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:5px">
        <span>${label}</span><span>${ar(a)} / ${ar(b)}</span></div>
      <div style="height:9px;border-radius:99px;background:var(--card2);border:1px solid var(--line);overflow:hidden">
        <div style="height:100%;width:${pct(a, b)}%;background:linear-gradient(90deg,var(--gold),var(--gold2))"></div></div>
    </div>`;
  return `<div class="card"><h2>تقدمي</h2><p class="sub">محسوب من اللي عملته في النسخة دي</p>
    ${bar('حلقات سمعتها', heard, pods.length)}
    ${bar('بطاقات اتقلبت', cards, items('flashcards').reduce((n, d) => n + (d.cards || []).length, 0))}
    ${bar('أسئلة جاوبتها', answered, items('questions').reduce((n, b) => n + (b.items || []).length, 0))}
    <div class="demo-note">النقاط والتقدم محفوظين على جهازك. لما نربط قاعدة بيانات هيتزامنوا بين الأجهزة.</div></div>`;
};

R.badges = () => card('الشارات', 'الشارات اللي كسبتها', 'badges',
  items('badges').length ? `<div class="sheet-grid">${items('badges').map(b => `
    <a style="opacity:${b.unlocked ? 1 : .55}">${ic('medal')}<span>${esc(b.title)}</span></a>`).join('')}</div>`
    : emptyBox('لسه مفيش شارات'));

R.bebo = () => {
  const msgs = beboMsgs || [];
  return `<div class="card">
    <h2>بيبو</h2><p class="sub">مساعد المذاكرة — ردود تجريبية</p>
    <div id="beboBox" style="display:flex;flex-direction:column;gap:8px;min-height:120px;margin-bottom:12px">
      ${msgs.length ? msgs.map(m => `<div style="align-self:${m.from === 'me' ? 'flex-start' : 'flex-end'};
        background:${m.from === 'me' ? 'var(--card2)' : 'var(--gold-soft)'};border:1px solid var(--line);
        padding:9px 12px;border-radius:14px;max-width:85%;font-size:13px;line-height:1.7">${esc(m.text)}</div>`).join('')
        : '<div class="empty">ابعت أول سؤال</div>'}
    </div>
    <form id="beboForm" style="display:flex;gap:8px">
      <input name="t" placeholder="اكتب سؤالك…" style="flex:1;padding:11px 13px;border-radius:12px;border:1px solid var(--line2);background:var(--card);color:var(--ink);font-family:inherit" />
      <button class="btn gold" type="submit">ابعت</button>
    </form>
    <div class="demo-note">ده شكل المحادثة بس. الذكاء الاصطناعي الحقيقي بيتوصل بعدين.</div>
  </div>`;
};

R.saved = () => card('أسئلتي المحفوظة', 'كل سؤال حفظته', 'saved',
  items('saved').length ? `<ul class="list">${items('saved').map(s => `
    <li class="item"><span class="ico">${ic('star')}</span><span class="txt"><b>${esc(s.q)}</b><small>${esc(s.note || '')}</small></span></li>`).join('')}</ul>`
    : emptyBox('لسه محفظتش حاجة'));

R.results = () => card('سجل النتائج', 'جلساتك السابقة', 'results',
  items('results').length ? `<ul class="list">${items('results').map(r => `
    <li class="item"><span class="ico">${ic('file')}</span><span class="txt"><b>${esc(r.title)}</b>
      <small>${esc(r.date || '—')}</small></span><span class="tag g">${esc(r.score || '')}</span></li>`).join('')}</ul>`
    : emptyBox('لسه مفيش جلسات'));

R.profile = () => `
  <div class="card">
    <h2>الملف الشخصي</h2><p class="sub">اسمك وسنتك — بيتحفظوا على جهازك</p>
    <form id="profForm">
      <div class="field"><label>الاسم</label><input name="name" value="${esc(profile.name)}" /></div>
      <div class="field"><label>السنة الدراسية</label>
        <select name="year">${['السنة الأولى','السنة الثانية','السنة الثالثة','السنة الرابعة','السنة الخامسة'].map(y =>
          `<option ${y === profile.year ? 'selected' : ''}>${y}</option>`).join('')}</select></div>
      <div class="modal-actions"><button class="btn gold" type="submit">حفظ</button></div>
    </form>
  </div>`;

R.settings = () => `
  <div class="card">
    <h2>طريقة إضافة المحتوى</h2>
    <p class="sub">المحتوى في ملف واحد منفصل عن التصميم</p>
    <p style="font-size:13px;line-height:1.9;color:var(--muted);margin:0 0 10px">
      كل حلقات البودكاست، الملخصات، بنوك الأسئلة، البطاقات… في ملف <code>content.json</code>.
      تضيف عنصر جوه القسم بتاعه وترفع الملف تاني، ويظهر على الموقع لكل الناس.
      وأي إضافة من الواجهة بتتحفظ على جهازك بس (للتجربة).
    </p>
    <div class="row" style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn" data-act="exportAdded">نسخ إضافاتي كـ JSON</button>
      <button class="btn ghost" data-act="resetLocal">مسح بياناتي التجريبية</button>
    </div>
    <div class="demo-note">لما نربط Supabase، الإضافة من الواجهة هتتحفظ في قاعدة البيانات بدل ملف الـ JSON — من غير ما نغيّر الواجهة.</div>
  </div>
  <div class="card">
    <h2>الوضع</h2>
    <div class="row" style="display:flex;gap:8px"><button class="btn" data-act="theme">تبديل الوضع الليلي/النهاري</button></div>
  </div>`;

/* ---------------- small builders ---------------- */
function card(title, sub, sec, body) {
  return `<div class="card">
    <div class="section-head"><div><h2>${esc(title)}</h2>${sub ? `<p class="sub" style="margin:2px 0 0">${esc(sub)}</p>` : ''}</div>
      ${FIELDS[sec] ? `<button class="add-btn" data-act="add" data-sec="${sec}">${ic('plus')} إضافة</button>` : ''}</div>
    ${body || ''}</div>`;
}
const emptyBox = t => `<div class="empty">${esc(t)}</div>`;

/* ---------------- audio player ---------------- */
let audioEl = null, curEp = null;
function ensureAudio() {
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.preload = 'auto';
    audioEl.addEventListener('timeupdate', () => {
      const s = document.getElementById('seek');
      if (s && audioEl.duration) { s.value = Math.round(1000 * audioEl.currentTime / audioEl.duration); }
      const t = document.getElementById('tnow'); if (t) t.textContent = mmss(audioEl.currentTime);
      savePodPos();
    });
    audioEl.addEventListener('ended', () => {
      if (curEp) { progress.pod[curEp.id] = { pos: 0, dur: Math.round(audioEl.duration || 0), done: true }; store.set(LS.progress, progress); }
      paintPlay(); render();
    });
    audioEl.addEventListener('play', paintPlay);
    audioEl.addEventListener('pause', paintPlay);
  }
  return audioEl;
}
function savePodPos() {
  if (!curEp) return;
  progress.pod[curEp.id] = { pos: Math.floor(audioEl.currentTime || 0), dur: Math.round(audioEl.duration || 0), done: !!(audioEl.duration && audioEl.currentTime > .92 * audioEl.duration) };
  store.set(LS.progress, progress);
}
function paintPlay() {
  const b = document.getElementById('bigPlay');
  if (b) b.innerHTML = audioEl && !audioEl.paused ? ic('pause') : ic('play');
}
function playEpisode(id) {
  const ep = items('podcast').find(e => e.id === id);
  if (!ep) return;
  const a = ensureAudio();
  if (curEp && curEp.id === ep.id) { a.paused ? a.play() : a.pause(); return; }
  curEp = ep;
  a.src = ep.src;
  const np = document.getElementById('nowPlaying'); if (np) np.textContent = 'شغال: ' + ep.title;
  a.play().then(() => {
    const p = progress.pod[ep.id];
    if (p && p.pos && !p.done) { try { a.currentTime = p.pos; } catch (e) {} }
    paintPlay();
    if (ep.dur) addPoints(1);
  }).catch(() => toast('مش قادر يشغل الصوت — اتأكد من لينك الملف'));
}

/* ---------------- events ---------------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  const act = el && el.dataset.act;
  if (act === 'theme') { const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; document.documentElement.dataset.theme = t; store.set(LS.theme, t); }
  else if (act === 'openSheet') document.getElementById('sheet').hidden = false;
  else if (act === 'closeSheet') document.getElementById('sheet').hidden = true;
  else if (act === 'closeModal') closeModal();
  else if (act === 'add') openAdd(el.dataset.sec);
  else if (act === 'answer') {
    const k = el.dataset.key, i = +el.dataset.i, a = +el.dataset.a;
    if (progress.quiz[k] != null) return;
    progress.quiz[k] = i; store.set(LS.progress, progress);
    if (i === a) addPoints(2); render();
  }
  else if (act === 'flip') {
    el.classList.toggle('on');
    const k = el.dataset.k;
    if (!progress.cards[k]) { progress.cards[k] = 1; store.set(LS.progress, progress); addPoints(1); }
  }
  else if (act === 'plantoggle') {
    const id = el.dataset.id; planDone[id] = !planDone[id]; store.set(LS.plan, planDone); render();
  }
  else if (act === 'podsub') { sessionStorage.setItem('pfx.podsub', el.dataset.s); render(); }
  else if (act === 'podplay') playEpisode(el.dataset.id);
  else if (act === 'podtoggle') {
    if (!curEp) { const first = items('podcast')[0]; if (first) playEpisode(first.id); return; }
    audioEl.paused ? audioEl.play() : audioEl.pause();
  }
  else if (act === 'openSummary') {
    const s = items('summaries').find(x => x.id === el.dataset.id);
    if (!s) return;
    document.getElementById('modalIn').innerHTML = `
      <h3>${esc(s.title)}</h3><p class="hint">${esc(s.subject || '')}</p>
      <p style="font-size:13.5px;line-height:1.9;white-space:pre-wrap">${esc(s.body)}</p>
      ${s.link ? `<p><a class="btn" href="${esc(s.link)}" target="_blank" rel="noopener">افتح الملف</a></p>` : ''}
      <div class="modal-actions"><button class="btn gold" data-act="closeModal">تمام</button></div>`;
    document.getElementById('modal').hidden = false;
  }
  else if (act === 'exportAdded') {
    const txt = JSON.stringify(added, null, 2);
    navigator.clipboard.writeText(txt).then(() => toast('اتنسخ — الزقه في content.json'))
      .catch(() => toast('مش قادر ينسخ'));
  }
  else if (act === 'resetLocal') {
    [LS.added, LS.progress, LS.plan, LS.bebo, LS.pts].forEach(k => localStorage.removeItem(k));
    toast('اتمسح — أعد تحميل الصفحة'); setTimeout(() => location.reload(), 900);
  }
});

document.addEventListener('submit', e => {
  if (e.target.id === 'profForm') {
    e.preventDefault();
    profile.name = e.target.name.value.trim() || profile.name;
    profile.year = e.target.year.value;
    store.set(LS.profile, profile); render(); toast('اتحفظ ✓');
  }
  if (e.target.id === 'beboForm') {
    e.preventDefault();
    const v = e.target.t.value.trim(); if (!v) return;
    beboMsgs = (beboMsgs || []).concat([{ from: 'me', text: v }, { from: 'bebo', text: 'وصلني سؤالك: «' + v.slice(0, 60) + '». ده رد تجريبي — الذكاء الاصطناعي هيتوصل بعدين.' }]);
    store.set(LS.bebo, beboMsgs); render();
  }
});

document.addEventListener('input', e => {
  if (e.target.id === 'seek' && audioEl && audioEl.duration) {
    audioEl.currentTime = e.target.value / 1000 * audioEl.duration;
  }
});

document.getElementById('menuBtn').addEventListener('click', () => {
  document.getElementById('side').classList.toggle('open');
});

/* ---------------- render ---------------- */
function render() {
  const id = route();
  const sec = byId(id);
  document.getElementById('pageTitle').textContent = sec.ar;
  document.getElementById('pageSub').textContent = sec.sub;
  document.title = sec.ar + ' — ' + (BASE ? BASE.site.name : 'منصة التمريض');
  const app = document.getElementById('app');
  app.innerHTML = (R[id] || (() => emptyBox('قسم تحت الإنشاء')))();
  paintNav(); paintPts(); paintPlay();
  if (id === 'bebo') { const b = document.getElementById('beboBox'); if (b) b.scrollIntoView({ block: 'end' }); }
  window.scrollTo({ top: 0 });
}

function boot() {
  const t = store.get(LS.theme, 'dark');
  document.documentElement.dataset.theme = t;
  fetch('content.json', { cache: 'no-cache' })
    .then(r => r.ok ? r.json() : Promise.reject(new Error('content.json')))
    .then(json => { BASE = json; if (!beboMsgs) { beboMsgs = (json.bebo || []).slice(); store.set(LS.bebo, beboMsgs); } })
    .catch(() => { BASE = (typeof window !== 'undefined' && window.__CONTENT__) ? window.__CONTENT__ : { site: { name: 'منصة التمريض' } }; })
    .then(() => {
      if (BASE.site) {
        document.getElementById('brandName').textContent = BASE.site.name || 'منصة التمريض';
        document.getElementById('brandTag').textContent = BASE.site.tag || '';
      }
      if (!beboMsgs) beboMsgs = [];
      render();
    });
}

window.addEventListener('hashchange', render);
boot();
