/* مذكرة التفوق — app logic */
'use strict';

const SITE = 'https://akhbaronasayed.blogspot.com/';
const CHANNEL = 'https://www.youtube.com/@mathematicsexplanation';
const TIKTOK = 'https://www.tiktok.com/@sayed11yasser';
const WA = 'https://wa.me/201140166196?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85+%D8%B9%D9%84%D9%8A%D9%83%D9%85+%D8%A3%D8%B3%D8%AA%D8%A7%D8%B0+%D8%A7%D9%84%D8%B3%D9%8A%D8%AF%D8%8C+%D8%AC%D8%A7%D9%8A+%D9%85%D9%86+%D8%AA%D8%B7%D8%A8%D9%8A%D9%82+%C2%AB%D9%85%D8%B0%D9%83%D8%B1%D8%A9+%D8%A7%D9%84%D8%AA%D9%81%D9%88%D9%82%C2%BB+%D9%88%D8%B9%D8%A7%D9%8A%D8%B2+%D8%A3%D8%B3%D8%AA%D9%81%D8%B3%D8%B1+%D8%B9%D9%86+%D8%A7%D9%84%D9%85%D8%B0%D9%83%D8%B1%D8%A7%D8%AA+%D9%88%D8%A7%D9%84%D9%86%D9%85%D8%A7%D8%B0%D8%AC.';
const VERSION = '1.7';
const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const GRADE_ORDER = ['أولى ابتدائي','تانية ابتدائي','تالتة ابتدائي','رابعة ابتدائي','خامسة ابتدائي','سادسة ابتدائي',
  'أولى إعدادي','تانية إعدادي','تالتة إعدادي','أولى ثانوي','تانية ثانوي','تالتة ثانوي'];
const KIND_ORDER = ['كتب الوزارة','مذكرات وملازم','نماذج امتحانات','تقييمات وزارية','حل الكتب'];

let DATA = { items: [], articles: [], videos: [], tiktok: [], tg: [], built: '' };
let GROUPS = [];
let state = { tab: 'home', q: '', grade: '', kind: '', vid: 'yt', rev: false, term: '', gterm: '' };
let deferredPrompt = null;
let SEEN_D = '';            /* آخر تاريخ محتوى رآه المستخدم — للشارة والإشعارات */
const NOTIF_KEY = 'mt_seen';
const NOTIF_ON = 'mt_notif';

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

/* ---------- text helpers ---------- */
function norm(s) {
  return (s || '')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}
function fmtDate(d) {
  if (!d) return '';
  const p = d.split('-');
  const m = parseInt(p[1], 10);
  if (!m) return d;
  return parseInt(p[2], 10) + ' ' + MONTHS[m - 1];
}
function esc(s) {
  return (s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const AR_NUM = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

/* ---------- icons ---------- */
const ICO = {
  pdf: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>',
  post: '<svg viewBox="0 0 24 24"><path d="M4 5h16M4 10h16M4 15h10M4 20h7"/></svg>',
  open: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></svg>',
  dl: '<svg viewBox="0 0 24 24"><path d="M12 4v11m0 0 4-4m-4 4-4-4"/><path d="M5 19h14"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="m9 6 9 6-9 6Z"/></svg>',
  tt: '<svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor" stroke="none"><path d="M16.5 3h-2.4v10.9a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9a5.2 5.2 0 1 0 4.2 5.1V7.4a5 5 0 0 0 3 1V6a3 3 0 0 1-3-3Z"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 16V4"/><path d="m8 8 4-4 4 4"/><path d="M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/></svg>',
};

/* ---------- data ---------- */
function toGroups(items) {
  const map = new Map();
  for (const it of items) {
    const key = it.p || it.t;
    let g = map.get(key);
    if (!g) {
      g = { key, t: it.t, p: it.p || '', g: it.g || '', term: it.term || '', k: it.k || '', d: it.d || '', img: it.img || '', ex: it.ex || '', rev: !!it.rev, files: [], post: true };
      map.set(key, g);
    }
    if (!g.g && it.g) g.g = it.g;
    if (!g.k && it.k) g.k = it.k;
    if (!g.term && it.term) g.term = it.term;
    if (!g.ex && it.ex) g.ex = it.ex;
    if (it.rev) g.rev = true;
    if (it.fid) { g.files.push({ fid: it.fid, lab: it.lab || 'ملف PDF', pages: it.pages || 0 }); g.post = false; }
    if (it.url) { g.files.push({ url: it.url, lab: it.lab || 'ملف PDF', pages: it.pages || 0 }); g.post = false; }
  }
  const arr = Array.from(map.values());
  arr.sort((a, b) => (b.d || '').localeCompare(a.d || ''));
  return arr;
}

const REFRESH_MS = 60 * 1000;          /* الفيد المباشر كل دقيقة */
const VERSION_MS = 5000;               /* فحص البصمة كل ٥ ثواني */
const YT_MS = 5 * 60 * 1000;           /* يوتيوب عبر proxy كل 5 دقايق */
const YT_BACKOFF = 30 * 60 * 1000;     /* لو الـproxy فشل منحاولش تاني بسرعة */
const CHANNEL_ID = 'UC1Zn4Q2_3b_af_LYBshjEQg';
let lastSig = '';
let currentVer = '';
let lastYt = 0, ytFailUntil = 0;

const byDate = (a, b) => (b.d || '').localeCompare(a.d || '');
const itemKey = i => (i.p || '') + '|' + (i.fid || '') + '|' + (i.t || '');
const artKey = a => a.u || a.t || '';

function sigOf(d) {
  try { return JSON.stringify([d.items || [], d.articles || [], d.videos || [], d.tiktok || [], d.tg || []]); }
  catch (e) { return ''; }
}

/* ---------- 1) data.json (الأكشن) ---------- */
async function fetchData() {
  try {
    const r = await fetch('data.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return false;
    const d = await r.json();
    if (!d || !Array.isArray(d.items)) return false;
    const sig = sigOf(d);
    if (sig && sig === lastSig) return false;
    lastSig = sig;
    applyData(d);
    try { localStorage.setItem('mt_data', JSON.stringify(d)); } catch (e) { }
    return true;
  } catch (e) { return false; }
}

/* ---------- 2) فيد المدونة مباشرة من المتصفح (JSONP، آخر 8 بوستات) ---------- */
function pollBlog() {
  return new Promise(resolve => {
    const cb = 'mtPoll' + Date.now();
    const s = document.createElement('script');
    let done = false;
    const fin = ok => {
      if (done) return; done = true;
      try { delete window[cb]; } catch (e) { window[cb] = undefined; }
      s.remove(); resolve(ok);
    };
    window[cb] = feed => {
      let changed = false;
      try {
        const entries = (feed && feed.feed && feed.feed.entry) || [];
        if (entries.length) {
          const parsed = parseEntries(entries);
          const seenI = new Set(DATA.items.map(itemKey));
          const seenA = new Set(DATA.articles.map(artKey));
          const newI = parsed.items.filter(i => !seenI.has(itemKey(i)));
          const newA = parsed.articles.filter(a => !seenA.has(artKey(a)));
          if (newI.length || newA.length) {
            DATA.items = newI.concat(DATA.items).sort(byDate);
            DATA.articles = newA.concat(DATA.articles).sort(byDate).slice(0, 60);
            DATA.built = new Date().toISOString().slice(0, 10);
            GROUPS = toGroups(DATA.items);
            try { localStorage.setItem('mt_data', JSON.stringify(DATA)); } catch (e) { }
            changed = true;
          }
        }
      } catch (e) { }
      fin(changed);
    };
    s.src = SITE + 'feeds/posts/default?alt=json-in-script&max-results=8&callback=' + cb;
    s.onerror = () => fin(false);
    setTimeout(() => fin(false), 10000);
    document.head.appendChild(s);
  });
}

/* ---------- 3) يوتيوب: RSS عبر proxy عام، ولو فشل نعتمد على data.json ---------- */
function parseYT(xml) {
  try {
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    return Array.from(doc.getElementsByTagName('entry')).map(e => {
      const id = (e.getElementsByTagName('yt:videoId')[0] || {}).textContent || '';
      const t = (e.getElementsByTagName('title')[0] || {}).textContent || '';
      const d = ((e.getElementsByTagName('published')[0] || {}).textContent || '').slice(0, 10);
      return id && t ? { id, t, d } : null;
    }).filter(Boolean);
  } catch (e) { return []; }
}

async function pollYouTube() {
  const now = Date.now();
  if (now - lastYt < YT_MS || now < ytFailUntil) return false;
  lastYt = now;
  const feed = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + CHANNEL_ID;
  const proxies = [
    'https://api.allorigins.win/raw?url=' + encodeURIComponent(feed),
    'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(feed)
  ];
  for (const url of proxies) {
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 9000);
      const r = await fetch(url, { cache: 'no-store', signal: ctl.signal });
      clearTimeout(t);
      if (!r.ok) continue;
      const vids = parseYT(await r.text());
      if (vids.length) {
        const sig = JSON.stringify(vids.slice(0, 15));
        if (sig !== JSON.stringify(DATA.videos || [])) {
          DATA.videos = vids.slice(0, 15);
          try { localStorage.setItem('mt_data', JSON.stringify(DATA)); } catch (e) { }
          return true;
        }
        return false;
      }
    } catch (e) { }
  }
  ytFailUntil = now + YT_BACKOFF;   /* الـproxy مش شغال: نرجع لـdata.json */
  return false;
}

/* ---------- فحص سريع: بصمة صغيرة كل ٥ ثواني ---------- */
async function checkVersion() {
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return false;
    const j = await r.json();
    const v = j && j.v ? String(j.v) : '';
    if (!v) return false;
    if (!currentVer) { currentVer = v; return false; }
    if (v === currentVer) return false;
    currentVer = v;
    return await fetchData();     /* البصمة اتغيرت: هات البيانات */
  } catch (e) { return false; }
}

function startVersionWatch() {
  const tick = async () => {
    if (document.hidden) return;
    if (await checkVersion()) renderAll();
  };
  setInterval(tick, VERSION_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  window.addEventListener('online', () => { tick(); });
}

/* ---------- التحديث الدوري ---------- */
async function refreshAll() {
  if (document.hidden) return false;
  let changed = false;
  if (await fetchData()) changed = true;
  if (await pollBlog()) changed = true;
  if (await pollYouTube()) changed = true;
  if (changed) renderAll();   /* نحدّث القوائم بس، من غير reload */
  return changed;
}

async function loadData() {
  let cached = null;
  try {
    const c = localStorage.getItem('mt_data');
    if (c) cached = JSON.parse(c);
  } catch (e) { }
  if (cached) { lastSig = sigOf(cached); applyData(cached); }
  renderAll();
  try { openFromUrl(); } catch (e) { }   /* لينك مذكرة اتبعت: يفتح فورًا */
  await refreshAll();          /* فورًا عند الفتح */
}

function startAutoRefresh() {
  setInterval(() => { if (!document.hidden) refreshAll(); }, REFRESH_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshAll(); });
  window.addEventListener('online', () => refreshAll());
}

function applyData(d) {
  DATA = {
    items: Array.isArray(d.items) ? d.items : [],
    articles: Array.isArray(d.articles) ? d.articles : [],
    videos: Array.isArray(d.videos) ? d.videos : [],
    tiktok: Array.isArray(d.tiktok) ? d.tiktok : [],
    tg: Array.isArray(d.tg) ? d.tg : [],
    built: d.built || '',
  };
  DATA.items = DATA.items.slice().sort(byDate);
  DATA.articles = DATA.articles.slice().sort(byDate);
  GROUPS = toGroups(DATA.items);
  try { openFromUrl(); } catch (e) { }   /* لينك مذكرة اتبعت: يفتح أول ما البيانات توصل */
}

/* live refresh from the blog feed (JSONP — works without CORS) */
function refreshFromBlog() {
  return new Promise(resolve => {
    const cb = 'mtFeed' + Date.now();
    const s = document.createElement('script');
    let done = false;
    const finish = ok => {
      if (done) return; done = true;
      try { delete window[cb]; } catch (e) { window[cb] = undefined; }
      s.remove();
      resolve(ok);
    };
    window[cb] = feed => {
      try {
        const entries = (feed && feed.feed && feed.feed.entry) || [];
        if (entries.length > 15) {
          const parsed = parseEntries(entries);
          const floor = Math.max(15, Math.floor((DATA.items.length || 0) * 0.6));
          if (parsed.items.length >= floor) {
            const keyOf = i => (i.p || i.t) + '|' + (i.fid || '');
            const seen = new Set(parsed.items.map(keyOf));
            DATA.items = parsed.items.concat(DATA.items.filter(i => !seen.has(keyOf(i))));
            const seenA = new Set(parsed.articles.map(a => a.u || a.t));
            DATA.articles = parsed.articles.concat(DATA.articles.filter(a => !seenA.has(a.u || a.t)))
              .sort((a, b) => (b.d || '').localeCompare(a.d || '')).slice(0, 60);
            DATA.built = new Date().toISOString().slice(0, 10);
            GROUPS = toGroups(DATA.items);
            try { localStorage.setItem('mt_data', JSON.stringify(DATA)); } catch (e) { }
            renderAll();
          }
        }
      } catch (e) { }
      finish(true);
    };
    s.src = SITE + 'feeds/posts/default?alt=json-in-script&max-results=150&callback=' + cb;
    s.onerror = () => finish(false);
    setTimeout(() => finish(false), 9000);
    document.head.appendChild(s);
  });
}

/* parse Blogger feed entries into items + articles (same rules as the build) */
function parseEntries(entries) {
  const items = [], articles = [];
  const G = [
    ['أولى ابتدائي', ['اول[يى]\\s*ابتدائي', 'الاول الابتدائي']],
    ['تانية ابتدائي', ['تاني[هة]\\s*ابتدائي', 'الثاني الابتدائي']],
    ['تالتة ابتدائي', ['تالت[هة]\\s*ابتدائي', 'ثالث[هة]\\s*ابتدائي']],
    ['رابعة ابتدائي', ['رابع[هة]\\s*ابتدائي']],
    ['خامسة ابتدائي', ['خامس[هة]\\s*ابتدائي']],
    ['سادسة ابتدائي', ['سادس[هة]\\s*ابتدائي', 'السادس الابتدائي']],
    ['أولى إعدادي', ['اول[يى]\\s*اعدادي', 'الاول الاعدادي']],
    ['تانية إعدادي', ['تاني[هة]\\s*اعدادي', 'الثاني الاعدادي']],
    ['تالتة إعدادي', ['تالت[هة]\\s*اعدادي', 'ثالث[هة]\\s*اعدادي', 'الثالث الاعدادي']],
    ['أولى ثانوي', ['اول[يى]\\s*ثانوي']],
    ['تانية ثانوي', ['تاني[هة]\\s*ثانوي']],
    ['تالتة ثانوي', ['تالت[هة]\\s*ثانوي', 'ثالث[هة]\\s*ثانوي']],
  ];
  const clean = h => (h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
  const kindOf = t => {
    const n = norm(t);
    if (n.indexOf('تقييم') > -1) return 'تقييمات وزارية';
    if (n.indexOf('نموذج') > -1 || n.indexOf('امتحان') > -1) return 'نماذج امتحانات';
    if (n.indexOf('حل كتاب') > -1) return 'حل الكتب';
    if (n.indexOf('مذكره') > -1 || n.indexOf('ملزمه') > -1 || n.indexOf('مراجعه') > -1 || n.indexOf('تدريبات') > -1) return 'مذكرات وملازم';
    return '';
  };
  for (const x of entries) {
    const title = clean(x.title && x.title.$t);
    const html = (x.content && x.content.$t) || (x.summary && x.summary.$t) || '';
    let url = '';
    (x.link || []).forEach(l => { if (l.rel === 'alternate') url = l.href; });
    const date = (x.published && x.published.$t || '').slice(0, 10);
    const cats = (x.category || []).map(c => c.term).join(' ');
    const body = clean(html);
    let grade = '', kind = kindOf(title), term = '';
    const blob = norm(title + ' ' + cats + ' ' + body.slice(0, 400));
    for (const [g, pats] of G) { if (pats.some(p => new RegExp(p).test(blob))) { grade = g; break; } }
    if (/الترم الثاني|الفصل الدراسي الثاني|ترم تاني/.test(blob)) term = 'الترم الثاني';
    else if (/الترم الاول|الفصل الدراسي الاول|ترم اول/.test(blob)) term = 'الترم الأول';
    let thumb = (x.media$thumbnail && x.media$thumbnail.url) || '';
    thumb = thumb.replace(/\/s\d+(-c)?\//, '/w480-h320-p-k-no-nu/');
    const seen = new Set();
    const files = [];
    const re = /<a[^>]+href="([^"]*drive\.google\.com[^"]*)"[^>]*>([\s\S]*?)<\/a>/g;
    let m;
    while ((m = re.exec(html))) {
      const fm = /(?:file\/d\/|id=)([A-Za-z0-9_-]{20,})/.exec(m[1]);
      if (!fm || seen.has(fm[1])) continue;
      seen.add(fm[1]);
      let lab = clean(m[2]).replace(/[٠-٩0-9]+\s*صفح[^\s)]*\s*\)?/g, '').replace(/\(/g, ' ').replace(/[—\-|]/g, ' ').replace(/\s+/g, ' ').trim();
      files.push({ fid: fm[1], lab: lab || 'ملف PDF', pages: 0 });
    }
    if (kind || grade) articles.push({ t: title, u: url, d: date, img: thumb, k: kind, g: grade, term });
    if (files.length) files.forEach(f => items.push({ t: title, p: url, g: grade, term, k: kind || 'ملازم', fid: f.fid, lab: f.lab, pages: 0, d: date, img: thumb }));
    else if (kind || grade) items.push({ t: title, p: url, g: grade, term, k: kind || 'مقالات تعليمية', fid: '', lab: '', pages: 0, d: date, img: thumb, type: 'post' });
  }
  return { items, articles };
}

/* ---------- rendering ---------- */
function renderAll() {
  const safe = fn => { try { fn(); } catch (e) { console.warn('render failed:', e && e.message); } };
  safe(renderGradesHome);
  safe(renderVideos);
  safe(renderTikTok);
  safe(renderHomeSections);
  safe(renderFilters);
  safe(renderLib);
  const ver = $('#verNum'); if (ver) ver.textContent = VERSION;
  const b = DATA.built ? fmtDate(DATA.built) + ' ' + (DATA.built.slice(0, 4)) : '';
  const bo = $('#builtOn'); if (bo) bo.textContent = b ? 'آخر تحديث ' + b : '';
  try { openFromUrl(); } catch (e) { }   /* لينك مذكرة اتبعت: يفتح أول ما البيانات توصل */
}

function renderGradesHome() {
  const counts = {};
  GROUPS.forEach(g => { if (g.g) counts[g.g] = (counts[g.g] || 0) + 1; });
  const el = $('#homeGrades');
  el.innerHTML = GRADE_ORDER.filter(g => counts[g]).map(g =>
    `<button class="chip grade" data-grade="${esc(g)}">${esc(g)} <span style="opacity:.6">${AR_NUM(counts[g])}</span></button>`
  ).join('');
  $$('.chip', el).forEach(b => b.addEventListener('click', () => openGrade(b.dataset.grade)));
}

function renderVideos() {
  const v = DATA.videos || [];
  const hv = $('#homeVideos');
  if (hv) hv.innerHTML = v.slice(0, 6).map(x => `
    <a class="vcard" href="https://www.youtube.com/watch?v=${esc(x.id)}" target="_blank" rel="noopener">
      <div class="vthumb"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(x.id)}/hqdefault.jpg" alt="">
        <span class="play">${ICO.play}</span></div>
      <h3>${esc(x.t)}</h3>
      <p class="vdate">${esc(fmtDate(x.d))}<span class="share-chip" data-share-vid="${esc(x.id)}" role="button" tabindex="0">${ICO.link} نسخ اللينك</span></p>
    </a>`).join('');
  const vlist = $('#vidList');
  if (vlist) vlist.innerHTML = v.map(x => `
    <a class="card" href="https://www.youtube.com/watch?v=${esc(x.id)}" target="_blank" rel="noopener">
      <div class="vthumb"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(x.id)}/hqdefault.jpg" alt="">
        <span class="play">${ICO.play}</span></div>
      <div class="card-body">
        <p class="card-title">${esc(x.t)}</p>
        <div class="card-meta"><span class="tag">${esc(fmtDate(x.d))}</span><span class="share-chip" data-share-vid="${esc(x.id)}" role="button" tabindex="0">${ICO.link} نسخ اللينك</span></div>
      </div>
    </a>`).join('');
  if (hv) bindShareChips(hv);
  if (vlist) bindShareChips(vlist);
  renderTg();
  setVidSource(state.vid);
}

function ttCard(x) {
  const url = TIKTOK + '/video/' + x.id;
  return `<a class="ttcard" href="${url}" data-ttid="${esc(x.id)}" target="_blank" rel="noopener">
      <div class="ttthumb"><img loading="lazy" src="${esc(x.c)}" alt="">
        <span class="ttbadge">${ICO.tt || ''}تيك توك</span>
        <span class="ttplay"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span></span></div>
      <h3>${esc(x.t)}</h3>
      <div class="tt-foot"><span class="share-chip" data-share-tt="${esc(x.id)}" role="button" tabindex="0">${ICO.link} نسخ اللينك</span></div>
    </a>`;
}

function renderTikTok() {
  const t = DATA.tiktok || [];
  if (!t.length) return;
  const home = $('#homeTikTok'), all = $('#ttList');
  if (home) home.innerHTML = t.slice(0, 6).map(ttCard).join('');
  if (all) all.innerHTML = t.map(ttCard).join('');
  if (home) bindShareChips(home);
  if (all) bindShareChips(all);
}

function renderTg() {
  const list = DATA.tg || [];
  const gl = $('#tgList');
  if (!gl) return;
  gl.innerHTML = list.slice().reverse().map(p => {
    const line = (p.x || '').split('\n')[0].slice(0, 120);
    return `<button class="card" data-tgid="${esc(p.id)}">
      ${p.img ? `<span class="tgthumb"><img loading="lazy" src="${esc(p.img)}" alt=""></span>` : ''}
      <span class="card-body">
        <span class="card-title">${esc(line || 'منشور على تليجرام')}</span>
        <span class="card-meta"><span class="tag kind">تليجرام</span>${p.d ? `<span class="tag">${esc(fmtDate(p.d))}</span>` : ''}</span>
      </span>
    </button>`;
  }).join('');
  $$('[data-tgid]', gl).forEach(el => el.addEventListener('click', () => {
    const p = list.find(x => x.id === el.dataset.tgid);
    if (p) openTg(p);
  }));
}

function openTg(p) {
  state.prevTab = (state.tab === 'item' ? 'vid' : state.tab) || 'vid';
  const g = {
    key: 'tg' + p.id,
    t: (p.x || '').split('\n')[0].slice(0, 160) || 'منشور على تليجرام',
    p: 'https://t.me/akhbarona_sayed/' + p.id,
    ex: p.x || '',
    d: p.d || '',
    k: 'تليجرام', g: '', term: '',
    files: [], tg: true,
  };
  renderItem(g);
  go('item');
}

function setVidSource(src) {
  state.vid = src;
  $$('#srcChips .chip').forEach(b => b.classList.toggle('on', b.dataset.src === src));
  const isYt = src === 'yt', isTg = src === 'tg';
  const vl = $('#vidList'), tl = $('#ttList'), gl = $('#tgList'), cnt = $('#vidCount'), lead = $('#vidLead');
  if (vl) vl.hidden = !isYt;
  if (tl) tl.hidden = src !== 'tt';
  if (gl) gl.hidden = !isTg;
  const n = isYt ? (DATA.videos || []).length : (isTg ? (DATA.tg || []).length : (DATA.tiktok || []).length);
  if (cnt) cnt.textContent = n ? AR_NUM(n) + (isTg ? ' منشور' : ' فيديو') : '';
  if (lead) lead.textContent = isYt
    ? 'شرح وحلول على قناة الأستاذ السيد الأعرج على يوتيوب.'
    : (isTg ? 'آخر منشورات قناة أخبارنا على تليجرام.' : 'مقاطع قصيرة من حساب الأستاذ السيد الأعرج على تيك توك.');
  const a = $('#vidAll');
  if (a) {
    a.href = isYt ? CHANNEL : TIKTOK;
    a.textContent = isYt ? 'افتح القناة على يوتيوب' : 'افتح الحساب على تيك توك';
  }
}

function renderFeed() {
  const list = (DATA.articles || []).slice(0, 8);
  $('#homeFeed').innerHTML = list.length ? list.map(a => cardHTML({
    t: a.t, g: a.g, k: a.k, d: a.d, post: true, files: [], p: a.u, key: a.u
  }, true)).join('') : '<div class="empty">لسه مفيش محتوى محمّل. اتصل بالإنترنت مرة واحدة.</div>';
  bindCards($('#homeFeed'));
}

/* العرض في الرئيسية بالترتيب المطلوب، والقيمة هي تصنيف المادة الحقيقي */
const HOME_SECTIONS = [
  ['المذكرات والملازم', 'مذكرات وملازم'],
  ['نماذج امتحانات', 'نماذج امتحانات'],
  ['حل الكتب', 'حل الكتب'],
  ['تقييمات وزارية', 'تقييمات وزارية'],
  ['ملازم', 'ملازم'],
  ['كتب الوزارة', 'كتب الوزارة'],
  ['مقالات تعليمية', 'مقالات تعليمية'],
];

function renderHomeSections() {
  const box = $('#homeSections');
  if (!box) return;
  const blocks = [];

  const sectionHTML = (title, cards, allAttr, n) => `
    <div class="section-head">
      <h2>${esc(title)}</h2>
      <button class="link-btn" ${allAttr}>شوف الكل (${AR_NUM(n)})</button>
    </div>
    <div class="list">${cards}</div>`;

  const latest = GROUPS.slice(0, 5);
  if (latest.length) {
    blocks.push(`
      <div class="section-head"><h2>أحدث الملفات</h2><button class="link-btn" data-home-latest="1">شوف الكل</button></div>
      <div class="list">${latest.map(latestCard).join('')}</div>`);
  }

  for (const [label, kind] of HOME_SECTIONS) {
    const gs = GROUPS.filter(g => g.k === kind);
    if (!gs.length) continue;
    const cards = gs.slice(0, 4).map(g => cardHTML(g, false)).join('');
    blocks.push(sectionHTML(label, cards, `data-home-kind="${esc(kind)}"`, gs.length));
  }

  const rev = GROUPS.filter(g => g.rev);
  if (rev.length) {
    blocks.push(sectionHTML('مراجعات', rev.slice(0, 4).map(g => cardHTML(g, false)).join(''), 'data-home-rev="1"', rev.length));
  }

  const vids = DATA.videos || [];
  if (vids.length) {
    const cards = vids.slice(0, 4).map(x => `
      <a class="card" href="https://www.youtube.com/watch?v=${esc(x.id)}" target="_blank" rel="noopener">
        <div class="vthumb"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(x.id)}/hqdefault.jpg" alt="">
          <span class="play">${ICO.play}</span></div>
        <div class="card-body"><p class="card-title">${esc(x.t)}</p>
        <div class="card-meta"><span class="tag">${esc(fmtDate(x.d))}</span></div></div>
      </a>`).join('');
    blocks.push(sectionHTML('الفيديوهات', cards, 'data-home-vid="1"', vids.length));
  }

  const tts = DATA.tiktok || [];
  if (tts.length) {
    const cards = tts.slice(0, 4).map(x => `
      <a class="card" href="${TIKTOK}/video/${esc(x.id)}" target="_blank" rel="noopener">
        <span class="tgthumb"><img loading="lazy" src="${esc(x.c)}" alt=""></span>
        <span class="card-body"><span class="card-title">${esc(x.t)}</span>
        <span class="card-meta"><span class="tag kind">تيك توك</span></span></span>
      </a>`).join('');
    blocks.push(sectionHTML('تيك توك', cards, 'data-home-tt="1"', tts.length));
  }

  const tgs = DATA.tg || [];
  if (tgs.length) {
    const cards = tgs.slice().reverse().slice(0, 4).map(p => `
      <button class="card" data-tgid="${esc(p.id)}">
        ${p.img ? `<span class="tgthumb"><img loading="lazy" src="${esc(p.img)}" alt=""></span>` : ''}
        <span class="card-body"><span class="card-title">${esc((p.x || '').split('\n')[0].slice(0, 110) || 'منشور على تليجرام')}</span>
        <span class="card-meta"><span class="tag kind">تليجرام</span>${p.d ? `<span class="tag">${esc(fmtDate(p.d))}</span>` : ''}</span></span>
      </button>`).join('');
    blocks.push(sectionHTML('تليجرام', cards, 'data-home-tg="1"', tgs.length));
  }

  box.innerHTML = blocks.join('');
  bindCards(box);
  $$('[data-tgid]', box).forEach(el => el.addEventListener('click', () => {
    const p = (DATA.tg || []).find(x => x.id === el.dataset.tgid);
    if (p) openTg(p);
  }));
  $$('[data-home-kind]', box).forEach(b => b.addEventListener('click', () => {
    state.kind = b.dataset.homeKind; state.rev = false; state.grade = ''; state.term = ''; state.q = '';
    const ls = $('#libSearch'); if (ls) ls.value = '';
    renderFilters(); go('lib');
  }));
  const rv = $('[data-home-rev]', box);
  if (rv) rv.addEventListener('click', () => {
    state.rev = true; state.kind = ''; state.grade = ''; state.term = ''; state.q = '';
    const ls = $('#libSearch'); if (ls) ls.value = '';
    renderFilters(); go('lib');
  });
  const vd = $('[data-home-vid]', box);
  if (vd) vd.addEventListener('click', () => { setVidSource('yt'); go('vid'); });
  const lt = $('[data-home-latest]', box);
  if (lt) lt.addEventListener('click', () => {
    state.kind = ''; state.rev = false; state.grade = ''; state.term = ''; state.q = '';
    const ls = $('#libSearch'); if (ls) ls.value = '';
    const hs = $('#homeSearch'); if (hs) hs.value = '';
    renderFilters(); go('lib');
  });
  const tth = $('[data-home-tt]', box);
  if (tth) tth.addEventListener('click', () => { setVidSource('tt'); go('vid'); });
  const tg = $('[data-home-tg]', box);
  if (tg) tg.addEventListener('click', () => { setVidSource('tg'); go('vid'); });
}

function renderFilters() {
  const kinds = {};
  GROUPS.forEach(g => { if (g.k) kinds[g.k] = (kinds[g.k] || 0) + 1; });
  const order = KIND_ORDER.filter(k => kinds[k]).concat(Object.keys(kinds).filter(k => KIND_ORDER.indexOf(k) < 0));
  const revCount = GROUPS.filter(g => g.rev).length;
  $('#kindChips').innerHTML =
    `<button class="chip${state.kind ? '' : ' on'}" data-kind="">الكل</button>` +
    (revCount ? `<button class="chip rev${state.rev ? ' on' : ''}" data-rev="1">مراجعات ${AR_NUM(revCount)}</button>` : '') +
    order.map(k => `<button class="chip${state.kind === k ? ' on' : ''}" data-kind="${esc(k)}">${esc(k)}</button>`).join('');
  $$('.chip', $('#kindChips')).forEach(b => b.addEventListener('click', () => {
    if (b.dataset.rev) { state.rev = !state.rev; }
    else { state.kind = b.dataset.kind; state.rev = false; }
    renderFilters(); renderLib();
  }));

  const grades = {};
  GROUPS.forEach(g => { if (g.g) grades[g.g] = (grades[g.g] || 0) + 1; });
  const gOrder = GRADE_ORDER.filter(g => grades[g]).concat(Object.keys(grades).filter(g => GRADE_ORDER.indexOf(g) < 0));
  $('#gradeChips').innerHTML =
    `<button class="chip grade${state.grade ? '' : ' on'}" data-grade="">كل الصفوف</button>` +
    gOrder.map(g => `<button class="chip grade${state.grade === g ? ' on' : ''}" data-grade="${esc(g)}">${esc(g)}</button>`).join('');
  $$('.chip', $('#gradeChips')).forEach(b => b.addEventListener('click', () => {
    state.grade = b.dataset.grade; renderFilters(); renderLib();
  }));

  /* فلتر الترم — بيشتغل مع الصف والقسم */
  const terms = { first: 0, second: 0, review: 0 };
  GROUPS.forEach(g => {
    if (g.term === 'الترم الأول') terms.first++;
    else if (g.term === 'الترم الثاني') terms.second++;
    else terms.review++;
  });
  const tc = $('#termChips');
  if (tc) {
    const tchips = [`<button class="chip term${state.term ? '' : ' on'}" data-term="">الكل</button>`];
    if (terms.first) tchips.push(`<button class="chip term${state.term === 'الترم الأول' ? ' on' : ''}" data-term="الترم الأول">الترم الأول ${AR_NUM(terms.first)}</button>`);
    if (terms.second) tchips.push(`<button class="chip term${state.term === 'الترم الثاني' ? ' on' : ''}" data-term="الترم الثاني">الترم الثاني ${AR_NUM(terms.second)}</button>`);
    if (terms.review) tchips.push(`<button class="chip term${state.term === 'review' ? ' on' : ''}" data-term="review">مراجعة ${AR_NUM(terms.review)}</button>`);
    tc.innerHTML = tchips.join('');
    $$('.chip', tc).forEach(b => b.addEventListener('click', () => {
      state.term = b.dataset.term; renderFilters(); renderLib();
    }));
  }
}

function filtered() {
  const q = norm(state.q);
  return GROUPS.filter(g => {
    if (state.grade && g.g !== state.grade) return false;
    if (state.kind && g.k !== state.kind) return false;
    if (state.term === 'review') { if (g.term) return false; }
    else if (state.term && g.term !== state.term) return false;
    if (state.rev && !g.rev) return false;
    if (!q) return true;
    const hay = norm(g.t + ' ' + g.g + ' ' + g.k + ' ' + g.term + ' ' + g.files.map(f => f.lab).join(' '));
    return q.split(' ').every(w => hay.indexOf(w) > -1);
  });
}

/* كارت «أحدث الملفات»: صورة الملف لو موجودة، وإلا أيقونة الملف */
function latestCard(g) {
  const thumb = g.img
    ? `<span class="lf-thumb"><img loading="lazy" src="${esc(g.img)}" alt=""></span>`
    : `<span class="lf-thumb ph">${g.files.length ? ICO.pdf : ICO.post}</span>`;
  const meta = [];
  if (g.g) meta.push(`<span class="tag grade">${esc(g.g)}</span>`);
  if (g.k) meta.push(`<span class="tag kind">${esc(g.k)}</span>`);
  if (g.d) meta.push(`<span class="tag">${esc(fmtDate(g.d))}</span>`);
  if (SEEN_D && g.d && g.d > SEEN_D) meta.push('<span class="tag new">جديد</span>');
  return `<button class="card lf-card" data-key="${esc(g.key)}">
    ${thumb}
    <span class="card-body">
      <span class="card-title">${esc(g.t)}</span>
      <span class="card-meta">${meta.join('')}</span>
    </span>
  </button>`;
}

function cardHTML(g, feed) {
  const isPdf = !g.post && g.files.length;
  const n = g.files.length;
  const meta = [];
  if (g.g) meta.push(`<span class="tag grade">${esc(g.g)}</span>`);
  if (g.k) meta.push(`<span class="tag kind">${esc(g.k)}</span>`);
  if (isPdf) meta.push(`<span class="tag">${n > 1 ? AR_NUM(n) + ' ملفات PDF' : 'PDF'}</span>`);
  else meta.push(`<span class="tag">مقال على الموقع</span>`);
  if (SEEN_D && g.d && g.d > SEEN_D) meta.push('<span class="tag new">جديد</span>');
  return `<button class="card" data-key="${esc(g.key)}">
    <span class="card-ico ${isPdf ? '' : 'post'}">${isPdf ? ICO.pdf : ICO.post}</span>
    <span class="card-body">
      <span class="card-title">${esc(g.t)}</span>
      <span class="card-meta">${meta.join('')}</span>
      ${feed && g.d ? `<span class="card-ex">${esc(fmtDate(g.d))}</span>` : ''}
    </span>
  </button>`;
}

function fileUrl(f) {
  return f.url ? f.url : 'https://drive.google.com/file/d/' + f.fid + '/view';
}

/* الضغط على المادة بيفتح صفحة تفاصيل كاملة جوه التطبيق */
function openItem(g) {
  if (!g) return;
  state.prevTab = (state.tab === 'item' ? 'lib' : state.tab) || 'home';
  renderItem(g);
  go('item');
}

/* صور المقال: بنطلب مقاس مناسب للموبايل (أخف وأسرع، نفس الشكل) */
function mobileImg(u) {
  const s = String(u || '');
  if (/googleusercontent\.com/.test(s)) {
    if (/=w\d+(-h\d+)?(-[a-z-]+)*$/.test(s)) return s.replace(/=w\d+(-h\d+)?(-[a-z-]+)*$/, '=w800');
    if (/\/s\d+(-c)?\//.test(s)) return s.replace(/\/s\d+(-c)?\//, '/s800/');
    if (/\/w\d+-h\d+-[a-z-]+\//.test(s)) return s.replace(/\/w\d+-h\d+-[a-z-]+\//, '/s800/');
  }
  return s;
}

function renderItem(g) {
  const bits = [];

  const tags = [
    g.g ? `<span class="tag grade">${esc(g.g)}</span>` : '',
    g.k ? `<span class="tag kind">${esc(g.k)}</span>` : '',
    g.term ? `<span class="tag">${esc(g.term)}</span>` : '',
    g.d ? `<span class="tag">${esc(fmtDate(g.d))}</span>` : '',
  ].join('');

  /* نص المقال كامل + كل صوره من posts.json */
  const post = (POSTS && g.p && POSTS[g.p]) || null;
  const fullText = (post && post.f) ? post.f : (g.ex || '');
  const normImg = u => String(u || '').split('=')[0];
  const imgs = [], seenImg = new Set();
  if (post && post.i) post.i.forEach(u => {
    if (!u || seenImg.has(normImg(u))) return;
    if (g.img && normImg(u) === normImg(g.img)) return;
    seenImg.add(normImg(u));
    imgs.push(u);
  });
  if (g.img && !seenImg.has(normImg(g.img))) imgs.push(g.img);

  const bodyParas = String(fullText || '').split('\n').map(x => x.trim()).filter(Boolean)
    .map(x => `<p>${esc(x)}</p>`).join('');
  const imgsHTML = imgs.length
    ? `<div class="item-imgs">${imgs.map(u => `<img src="${esc(mobileImg(u))}" alt="" loading="lazy" referrerpolicy="no-referrer">`).join('')}</div>`
    : '';
  const cta = g.tg
    ? `<a class="btn btn-gold" href="${esc(g.p)}" target="_blank" rel="noopener">افتح على تليجرام</a>`
    : (g.p
      ? `<a class="btn btn-gold" href="${esc(g.p)}" target="_blank" rel="noopener">استكمال القراءة والتحميل — اقرأ الباقي على الموقع</a>`
      : `<p class="lead">مفيش صفحة على الموقع للمذكرة دي.</p>`);

  $('#itemBody').innerHTML = `
    <h1 class="item-title">${esc(g.t)}</h1>
    <div class="tags">${tags}</div>
    <div class="item-share">
      <button class="share-pill" id="itemShare" type="button">${ICO.share}<span>نسخ لينك المنشور / مشاركة</span></button>
    </div>
    ${bits.length ? `<p class="lead">${esc(bits.join(' · '))}</p>` : ''}
    ${imgsHTML}
    ${bodyParas ? `<div class="item-full">${bodyParas}</div>` : ''}
    <div class="item-cta">${cta}</div>`;
  const back = $('#itemBack');
  if (back) back.onclick = () => go(state.prevTab || 'lib');
  const sh = $('#itemShare');
  if (sh) sh.addEventListener('click', () => shareLink(g.t, g.p || itemLink(g)));
  state.itemKey = g.key;
  if (!postsReady) loadPosts();
}

/* ---------- نص المقال كامل + صوره (posts.json، بيتحمّل مرة ويتخزن) ---------- */
let POSTS = {}, postsReady = false, postsPromise = null;
function rerenderItem() {
  if (state.tab !== 'item' || !state.itemKey) return;
  const g = GROUPS.find(x => x.key === state.itemKey);
  if (!g) return;
  const y = window.scrollY;
  renderItem(g);
  window.scrollTo(0, y);
}
function loadPosts() {
  if (postsPromise) return postsPromise;
  postsPromise = (async () => {
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem('mt_posts') || 'null'); } catch (e) { }
    if (cached && cached.posts && Object.keys(cached.posts).length) {
      POSTS = cached.posts;
      postsReady = true;
      rerenderItem();
    }
    /* لو النسخة المخزنة لسه جديدة (أقل من ٣٠ دقيقة) مش بننزّل تاني */
    if (cached && cached.at && Date.now() - cached.at < 30 * 60 * 1000) return POSTS;
    try {
      const r = await fetch('posts.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return POSTS;
      const j = await r.json();
      if (!j || !j.posts || !Object.keys(j.posts).length) return POSTS;
      POSTS = j.posts;
      postsReady = true;
      if (!cached || cached.v !== j.v) {
        try { localStorage.setItem('mt_posts', JSON.stringify({ v: j.v || '', at: Date.now(), posts: POSTS })); } catch (e) { }
      }
      rerenderItem();
    } catch (e) { }
    return POSTS;
  })();
  return postsPromise;
}

function bindCards(root) {
  $$('.card', root).forEach(el => el.addEventListener('click', () => {
    const g = GROUPS.find(x => x.key === el.dataset.key);
    if (g) openItem(g);
  }));
}

function renderLib() {
  const res = filtered();
  $('#libCount').textContent = AR_NUM(res.length) + ' عنصر';
  $('#libList').innerHTML = res.map(g => cardHTML(g, false)).join('');
  $('#libEmpty').hidden = res.length > 0;
  bindCards($('#libList'));
}

/* ---------- sheet ---------- */
let lastFocus = null;
function openSheet(g) {
  lastFocus = document.activeElement;
  const n = g.files ? g.files.length : 0;
  const first = n ? fileUrl(g.files[0]) : '';

  /* ملخص من بيانات المادة نفسها بس — مفيش كلام متولّد */
  const bits = [];
  if (n) bits.push(n === 1 ? 'ملف PDF' : AR_NUM(n) + ' ملفات PDF');
  const pages = n === 1 && g.files[0].pages ? g.files[0].pages : 0;
  if (pages) bits.push(AR_NUM(pages) + ' صفحة');
  if (g.term) bits.push(g.term);
  if (g.d) bits.push(fmtDate(g.d));
  const labs = Array.from(new Set((g.files || []).map(f => (f.lab || '').trim()).filter(Boolean))).slice(0, 3);

  const tags = [
    g.g ? `<span class="tag grade">${esc(g.g)}</span>` : '',
    g.k ? `<span class="tag kind">${esc(g.k)}</span>` : '',
    g.term ? `<span class="tag">${esc(g.term)}</span>` : '',
    g.d ? `<span class="tag">${esc(fmtDate(g.d))}</span>` : '',
  ].join('');

  const files = (g.files || []).map(f => `
    <a class="file-btn" href="${esc(fileUrl(f))}" target="_blank" rel="noopener">
      <span class="fi">${ICO.open}</span>
      <span><strong>${esc(f.lab || 'ملف PDF')}</strong>
      <small>${f.url ? 'تحميل من موقع الوزارة' : 'فتح في جوجل درايف'}${f.pages ? ' · ' + AR_NUM(f.pages) + ' صفحات' : ''}</small></span>
    </a>`).join('');

  const primary = n
    ? `<a class="btn btn-gold" href="${esc(first)}" target="_blank" rel="noopener">افتح الملف</a>`
    : (g.p ? `<a class="btn btn-gold" href="${esc(g.p)}" target="_blank" rel="noopener">افتح المقال</a>` : '');

  $('#sheetBody').innerHTML = `
    <h2 id="sheetTitle">${esc(g.t)}</h2>
    <div class="tags">${tags}</div>
    ${bits.length ? `<p class="sheet-note">${esc(bits.join(' · '))}</p>` : ''}
    ${labs.length ? `<p class="sheet-note">${labs.map(esc).join('<br>')}</p>` : ''}
    ${n > 1 ? `<div class="file-list">${files}</div>` : ''}
    <div class="sheet-actions">
      ${primary}
      ${g.p ? `<a class="btn btn-line" href="${esc(g.p)}" target="_blank" rel="noopener">الصفحة على الموقع</a>` : ''}
      <button class="btn btn-line" id="sheetCopy">نسخ اللينك</button>
      <button class="btn btn-line" id="sheetShare">شارك</button>
    </div>`;
  const sh = $('#sheetShare');
  if (sh) sh.addEventListener('click', () => shareItem(g));
  const sc = $('#sheetCopy');
  if (sc) sc.addEventListener('click', () => copyLink(itemLink(g)));
  $('#sheet').hidden = false;
  $('#sheetBackdrop').hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeSheet() {
  $('#sheet').hidden = true;
  $('#sheetBackdrop').hidden = true;
  document.body.style.overflow = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

/* ---------- نسخ اللينك والمشاركة ---------- */
const APP_BASE = location.origin + location.pathname.replace(/index\.html$/, '');
function slugOf(s) {
  let h = 5381; s = String(s || '');
  for (let i = 0; i < s.length; i++) h = (((h << 5) + h) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
/* لينك مباشر يفتح المادة نفسها جوه التطبيق */
function itemLink(g) {
  if (g && g.tg && g.p) return g.p;
  return APP_BASE + '?i=' + slugOf(g && g.key);
}
function copyTextSync(t) {
  try {
    const ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    try { ta.setSelectionRange(0, t.length); } catch (e) { }
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return !!ok;
  } catch (e) { return false; }
}
async function copyText(t) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(t); return true; }
  } catch (e) { }
  return copyTextSync(t);
}
/* لو النسخ مش متاح (زي جوه نسخة الأندرويد) بنعرض اللينك في صندوق يتنسخ منه */
function linkBox(url) {
  let b = $('#linkBox');
  if (!b) {
    b = document.createElement('div');
    b.id = 'linkBox';
    b.className = 'link-box';
    b.innerHTML = '<p>انسخ اللينك من هنا وابعته:</p><input id="linkBoxInput" readonly dir="ltr"><button class="btn btn-line" id="linkBoxClose" type="button">تمام</button>';
    document.body.appendChild(b);
    b.querySelector('#linkBoxClose').addEventListener('click', () => { b.hidden = true; });
  }
  const inp = b.querySelector('#linkBoxInput');
  inp.value = url;
  b.hidden = false;
  try { inp.focus(); inp.select(); } catch (e) { }
}
async function copyLink(url) {
  if (await copyText(url)) { toast('اتنسخ اللينك ✓'); return true; }
  linkBox(url);
  return false;
}
async function shareLink(title, url) {
  if (navigator.share) {
    try {
      await navigator.share({ title: 'مذكرة التفوق', text: title || 'مذكرة التفوق — رياضيات السيد الأعرج', url });
      return;
    } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  if (await copyText((title ? title + '\n' : '') + url)) { toast('اتنسخ اللينك ✓'); return; }
  linkBox(url);
}
function shareItem(g) { return shareLink(g && g.t, itemLink(g)); }
/* فتح لينك مادة اتبعت من بره: ?i=... */
let deepLinkDone = false;
function openFromUrl() {
  if (deepLinkDone) return false;
  let id = '';
  try { id = new URLSearchParams(location.search).get('i') || ''; } catch (e) { }
  if (!id) { deepLinkDone = true; return false; }
  if (!GROUPS.length) return false;   /* البيانات لسه ما وصلتش — نحاول تاني بعد التحميل */
  deepLinkDone = true;
  const g = GROUPS.find(x => slugOf(x.key) === id);
  if (g) { openItem(g); return true; }
  toast('اللينك ده مش موجود — دي المكتبة');
  go('lib');
  return true;
}
/* أزرار نسخ اللينك على كروت الفيديوهات */
function bindShareChips(root) {
  $$('[data-share-vid],[data-share-tt]', root).forEach(el => {
    const act = e => {
      e.preventDefault(); e.stopPropagation();
      const yid = el.dataset.shareVid;
      if (yid) {
        const v = (DATA.videos || []).find(x => x.id === yid);
        shareLink(v ? v.t : 'فيديو من مذكرة التفوق', 'https://www.youtube.com/watch?v=' + yid);
        return;
      }
      const tid = el.dataset.shareTt;
      if (tid) {
        const t = (DATA.tiktok || []).find(x => x.id === tid);
        shareLink(t ? t.t : 'فيديو من مذكرة التفوق', TIKTOK + '/video/' + tid);
      }
    };
    el.addEventListener('click', act);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') act(e); });
  });
}
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'offline-pill'; document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false;
  clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 2200);
}

/* ---------- صفحة الصف: تابين للترم ---------- */
function openGrade(grade) {
  state.grade = grade;
  state.gterm = '';
  renderGrade();
  go('grade');
}

function renderGrade() {
  const g = state.grade;
  const list = GROUPS.filter(x => x.g === g);
  const first = list.filter(x => x.term === 'الترم الأول');
  const second = list.filter(x => x.term === 'الترم الثاني');
  const none = list.filter(x => !x.term);
  const title = $('#gradeTitle'); if (title) title.textContent = g || 'الصفوف';
  const cnt = $('#gradeCount'); if (cnt) cnt.textContent = AR_NUM(list.length) + ' مادة';

  const tabs = [];
  if (first.length) tabs.push(['first', 'الترم الأول', first.length]);
  if (second.length) tabs.push(['second', 'الترم الثاني', second.length]);
  if (none.length) tabs.push(['none', 'مراجعة', none.length]);
  if (!state.gterm || !tabs.some(t => t[0] === state.gterm)) state.gterm = tabs.length ? tabs[0][0] : 'none';

  const box = $('#gradeTerms');
  if (box) {
    box.innerHTML = tabs.map(([k, label, n]) =>
      `<button class="chip term${state.gterm === k ? ' on' : ''}" data-gterm="${k}">${esc(label)} ${AR_NUM(n)}</button>`
    ).join('');
    $$('.chip', box).forEach(b => b.addEventListener('click', () => {
      state.gterm = b.dataset.gterm; renderGrade();
    }));
  }

  const shown = state.gterm === 'first' ? first : state.gterm === 'second' ? second : none;
  const gl = $('#gradeList');
  if (gl) {
    gl.innerHTML = shown.map(x => cardHTML(x, false)).join('');
    bindCards(gl);
  }
  const ge = $('#gradeEmpty'); if (ge) ge.hidden = shown.length > 0;
  const back = $('#gradeBack');
  if (back) back.onclick = () => go('home');
}

/* ---------- navigation ---------- */
function go(tab) {
  state.tab = tab;
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + tab));
  $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (tab === 'lib') renderLib();
  if (tab === 'grade') renderGrade();
}

/* ---------- init ---------- */
function initNav() {
  $$('.tab').forEach(b => b.addEventListener('click', () => go(b.dataset.tab)));
  $$('[data-goto]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.kind) { state.kind = b.dataset.kind; state.grade = ''; state.term = ''; state.q = ''; $('#libSearch').value = ''; renderFilters(); }
    if (b.dataset.tt) setVidSource('tt');
    go(b.dataset.goto);
  }));
  const secbar = $('#secbar');
  if (secbar) secbar.addEventListener('click', e => {
    const b = e.target.closest('.secbar-item');
    if (!b) return;
    $$('.secbar-item').forEach(x => x.classList.toggle('on', x === b));
    const s = b.dataset.sec;
    if (s === 'grades') {
      const g = $('#homeGrades');
      if (g) g.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (s === 'notes' || s === 'exams') {
      state.kind = s === 'notes' ? 'مذكرات وملازم' : 'نماذج امتحانات';
      state.grade = ''; state.term = ''; state.q = '';
      const ls = $('#libSearch'); if (ls) ls.value = '';
      renderFilters(); go('lib'); return;
    }
    if (s === 'rev') { state.rev = true; state.kind = ''; state.grade = ''; state.term = ''; state.q = ''; const ls = $('#libSearch'); if (ls) ls.value = ''; renderFilters(); go('lib'); return; }
    if (s === 'tt') { setVidSource('tt'); go('vid'); return; }
    go(s);
  });
  const homeGo = e => {
    state.q = e.target.value.trim();
    $('#libSearch').value = state.q;
    renderLib();
    if (state.q) go('lib');
  };
  $('#homeSearch').addEventListener('change', homeGo);
  $('#homeSearch').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); homeGo(e); e.target.blur(); } });
  $('#homeSearch').addEventListener('search', e => { if (!e.target.value) { state.q = ''; $('#libSearch').value = ''; renderLib(); } });
  $('#libSearch').addEventListener('input', e => { state.q = e.target.value; renderLib(); });
  $('#clearFilters').addEventListener('click', () => {
    state.q = ''; state.grade = ''; state.kind = ''; state.rev = false; state.term = '';
    $('#libSearch').value = ''; $('#homeSearch').value = '';
    renderFilters(); renderLib();
  });
  $('#sheetClose').addEventListener('click', closeSheet);
  $('#sheetBackdrop').addEventListener('click', closeSheet);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  $('#waBtn').href = WA;
  const allBtn = $('#vidAll'); if (allBtn) allBtn.href = CHANNEL;
  $('#shareBtn').addEventListener('click', () => shareLink('تطبيق مذكرة التفوق — ملازم ونماذج رياضيات', APP_BASE));
}


/* ---------- welcome message + voice ---------- */
const WELCOME_KEY = 'mt_welcome_seen';
const PLAYED_KEY = 'mt_welcome_played';
const WELCOME_TEXT = 'أهلاً بكم في تطبيق مذكرة التفوق، مع الأستاذ السيد الأعرج.';
const WELCOME_AUDIO = 'welcome.mp3';

function showWelcome() {
  const w = $('#welcome');
  if (!w) return;
  w.hidden = false;
  document.body.style.overflow = 'hidden';
}
function hideWelcome(mark) {
  const w = $('#welcome');
  if (!w) return;
  w.hidden = true;
  document.body.style.overflow = '';
  if (mark) { try { localStorage.setItem(WELCOME_KEY, '1'); } catch (e) { } }
}
function playedThisSession() {
  try { return sessionStorage.getItem(PLAYED_KEY) === '1'; } catch (e) { return false; }
}
function markPlayed() {
  try { sessionStorage.setItem(PLAYED_KEY, '1'); } catch (e) { }
}
function arabicVoice() {
  if (!('speechSynthesis' in window)) return null;
  let vs = [];
  try { vs = window.speechSynthesis.getVoices() || []; } catch (e) { return null; }
  const ar = vs.filter(v => /^ar/i.test(v.lang || ''));
  return ar.find(v => /ar[-_]EG/i.test(v.lang)) || ar.find(v => /ar[-_]SA/i.test(v.lang)) || ar[0] || null;
}
let welcomeAudioFailed = false;
function welcomeAudioEl() {
  let au = $('#welcomeAudio');
  if (!au) {
    au = document.createElement('audio');
    au.id = 'welcomeAudio';
    au.preload = 'none';
    au.src = WELCOME_AUDIO;
    au.hidden = true;
    document.body.appendChild(au);
  }
  if (!au.dataset.bound) {
    au.dataset.bound = '1';
    au.addEventListener('error', () => { welcomeAudioFailed = true; });
  }
  return au;
}
function speakWithDevice() {
  if (!('speechSynthesis' in window)) return false;
  try {
    const u = new SpeechSynthesisUtterance(WELCOME_TEXT);
    u.lang = 'ar-EG';
    u.rate = 0.94;
    u.pitch = 1;
    const v = arabicVoice();
    if (v) { u.voice = v; u.lang = v.lang || 'ar-EG'; }
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    markPlayed();
    return true;
  } catch (e) { return false; }
}
/* تشغيل فوري عند فتح التطبيق؛ لو المتصفح رفض، بنجرب تاني عند أول تفاعل */
function tryWelcomeAudio(force) {
  if (!force && playedThisSession()) return false;
  if (WELCOME_AUDIO && !welcomeAudioFailed) {
    try {
      const au = welcomeAudioEl();
      if (!au.paused && !au.ended) return true;
      if (au.ended || au.currentTime > 0) au.currentTime = 0;
      const p = au.play();
      if (p && p.then) {
        p.then(() => { markPlayed(); }).catch(err => {
          if (err && err.name === 'NotAllowedError') { armFirstGesture(); return; }
          welcomeAudioFailed = true;
          speakWithDevice();
        });
      }
      return true;
    } catch (e) { welcomeAudioFailed = true; }
  }
  return speakWithDevice();
}
let firstGestureArmed = false;
function armFirstGesture() {
  if (firstGestureArmed) return;
  firstGestureArmed = true;
  const evs = ['touchstart', 'pointerdown', 'click', 'scroll', 'keydown'];
  const fire = () => {
    evs.forEach(ev => document.removeEventListener(ev, fire));
    firstGestureArmed = false;
    tryWelcomeAudio(false);
  };
  evs.forEach(ev => document.addEventListener(ev, fire, { passive: true, once: true }));
}
function toggleWelcomeAudio() {
  const au = WELCOME_AUDIO ? welcomeAudioEl() : null;
  if (au && !au.paused) { try { au.pause(); au.currentTime = 0; } catch (e) { } return; }
  if ('speechSynthesis' in window && window.speechSynthesis.speaking) { window.speechSynthesis.cancel(); return; }
  tryWelcomeAudio(true);
}
function initWelcome() {
  $('#welcomeStart').addEventListener('click', () => hideWelcome(true));
  $('#welcomeSearch').addEventListener('click', () => {
    hideWelcome(true);
    go('home');
    setTimeout(() => {
      const s = $('#homeSearch');
      if (s) { s.scrollIntoView({ block: 'center', behavior: 'smooth' }); s.focus(); }
    }, 80);
  });
  const listen = $('#welcomeListen');
  if (listen) listen.addEventListener('click', e => { e.preventDefault(); toggleWelcomeAudio(); });
  const barListen = $('#welcomeBarListen');
  if (barListen) barListen.addEventListener('click', () => toggleWelcomeAudio());
  const again = $('#welcomeAgain');
  if (again) again.addEventListener('click', () => showWelcome());
  const listenAgain = $('#listenAgain');
  if (listenAgain) listenAgain.addEventListener('click', () => toggleWelcomeAudio());
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.getVoices(); } catch (e) { }
    window.speechSynthesis.onvoiceschanged = () => { try { window.speechSynthesis.getVoices(); } catch (e) { } };
  }
  /* محاولة تشغيل فورية + محاولات تانية لما الصفحة ترجع تبان */
  tryWelcomeAudio(false);
  window.addEventListener('pageshow', () => tryWelcomeAudio(false));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') tryWelcomeAudio(false);
  });
  let seen = false;
  try { seen = localStorage.getItem(WELCOME_KEY) === '1'; } catch (e) { }
  if (!seen) setTimeout(showWelcome, 700);
}


/* ---------- المساعد (بحث محلي) ---------- */
const ASSIST_GREETING = 'أهلاً بيك في موقع الأستاذ السيد. أقدر أساعدك إزاي؟';
const ASSIST_CHIPS = ['مذكرة أولى إعدادي', 'نماذج تالتة إعدادي', 'تقييمات وزارية', 'فيديوهات الشرح', 'حل الكتب'];
const ASSIST_KIND = [
  { re: /(مذكر|ملزم|ملازم|ملزمه|مذكره)/, kind: 'مذكرات وملازم' },
  { re: /(نموذج|نماذج|امتحان|امتحانات|استرشادي|استرشاديه)/, kind: 'نماذج امتحانات' },
  { re: /(تقييم|تقييمات)/, kind: 'تقييمات وزارية' },
  { re: /(حل|حلول|اجاب|اجابه|اجابات)/, kind: 'حل الكتب' },
  { re: /(فيديو|فيديوهات|شرح|يوتيوب)/, kind: '__video' },
  { re: /(كتاب|كتب|الوزاره|الوزارة)/, kind: 'كتب الوزارة' }
];

function assistIntent(q) {
  const n = norm(q);
  let kind = '';
  for (const k of ASSIST_KIND) { if (k.re.test(n)) { kind = k.kind; break; } }
  let grade = '';
  for (const g of GRADE_ORDER) {
    const gn = norm(g);
    const parts = gn.split(' ').filter(p => p.length > 2);
    if (n.includes(gn) || (parts.length && parts.every(p => n.includes(p)))) { grade = g; break; }
  }
  const words = n.split(' ').filter(w => w.length > 2 && !/^(في|من|على|عن|لو|مع|هو|هي|ايه|إيه|عايز|عاوز|محتاج)$/.test(w));
  return { kind, grade, words };
}

function assistSearch(q) {
  const { kind, grade, words } = assistIntent(q);
  const videoMode = kind === '__video';
  if (videoMode) {
    return DATA.videos.map(v => {
      let s = 1;
      const tn = norm(v.t);
      if (grade && tn.includes(norm(grade))) s += 6;
      for (const w of words) if (tn.includes(w)) s += 2;
      return { it: v, s, video: true };
    }).sort((x, y) => y.s - x.s || (y.it.d || '').localeCompare(x.it.d || '')).slice(0, 5);
  }
  const pool = GROUPS.map(g => ({ group: g }));
  const out = [];
  for (const entry of pool) {
    const it = entry.group || entry.video;
    const hay = norm([it.t, it.g, it.k, it.term].join(' '));
    let s = 0;
    const tn = norm(it.t);
    if (grade) {
      const gn = norm(grade);
      if (tn.includes(gn)) s += 7;
      else {
        const other = GRADE_ORDER.find(g => norm(g) !== gn && tn.includes(norm(g)));
        if (other) s -= 4;
        else if (it.g && norm(it.g) === gn) s += 3;
      }
    }
    if (kind && !videoMode && it.k === kind) s += 4;
    for (const w of words) {
      if (hay.includes(w)) s += 2;
      if (tn.startsWith(w)) s += 2;
    }
    if (s > 0) out.push({ it, s, video: videoMode });
  }
  out.sort((x, y) => y.s - x.s || (y.it.d || '').localeCompare(x.it.d || ''));
  return out.slice(0, 5);
}

function assistBot(text) {
  const log = $('#assistLog');
  const d = document.createElement('div');
  d.className = 'amsg bot';
  d.textContent = text;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}
function assistUser(text) {
  const log = $('#assistLog');
  const d = document.createElement('div');
  d.className = 'amsg user';
  d.textContent = text;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}
function assistResults(list) {
  const log = $('#assistLog');
  list.forEach(r => {
    const it = r.it;
    const b = document.createElement('button');
    b.className = 'acard';
    const meta = r.video ? 'فيديو شرح' : [it.k, it.g].filter(Boolean).join(' · ');
    b.innerHTML = '<img src="' + esc(it.img || 'icon-192.png') + '" alt="" loading="lazy"><div><strong>' +
      esc(it.t) + '</strong><small>' + esc(meta) + '</small></div>';
    b.addEventListener('click', () => {
      if (r.video) { window.open('https://www.youtube.com/watch?v=' + encodeURIComponent(it.id), '_blank', 'noopener'); return; }
      closeAssist();
      openSheet(it);
    });
    log.appendChild(b);
  });
  log.scrollTop = log.scrollHeight;
}
function assistAsk(q) {
  const text = (q || '').trim();
  if (!text) return;
  assistUser(text);
  const res = assistSearch(text);
  if (res.length) {
    assistBot(res.length === 1 ? 'لقيت ده:' : 'أقرب ' + AR_NUM(res.length) + ' نتائج:');
    assistResults(res);
  } else {
    assistBot('مفيش حاجة بالاسم ده، جرّب كلمة تانية أو اختار صف:');
    const log = $('#assistLog');
    const wrap = document.createElement('div');
    wrap.className = 'assist-chips';
    wrap.style.padding = '0';
    GRADE_ORDER.forEach(g => {
      const b = document.createElement('button');
      b.textContent = g;
      b.addEventListener('click', () => assistAsk(g));
      wrap.appendChild(b);
    });
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
  }
}
function openAssist() {
  const p = $('#assist');
  if (!p) return;
  p.hidden = false;
  if (!p.dataset.greet) {
    p.dataset.greet = '1';
    assistBot(ASSIST_GREETING);
    const chips = $('#assistChips');
    chips.innerHTML = '';
    ASSIST_CHIPS.forEach(t => {
      const b = document.createElement('button');
      b.textContent = t;
      b.addEventListener('click', () => assistAsk(t));
      chips.appendChild(b);
    });
    tryWelcomeAudio(false);
  }
  setTimeout(() => { const i = $('#assistInput'); if (i) i.focus(); }, 120);
}
function closeAssist() {
  const p = $('#assist');
  if (p) p.hidden = true;
}
function initAssist() {
  const fab = $('#assistFab');
  if (!fab) return;
  fab.addEventListener('click', () => { $('#assist').hidden ? openAssist() : closeAssist(); });
  $('#assistClose').addEventListener('click', closeAssist);
  $('#assistForm').addEventListener('submit', e => {
    e.preventDefault();
    const i = $('#assistInput');
    assistAsk(i.value);
    i.value = '';
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAssist(); });
}

function initInstall() {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); deferredPrompt = e;
    $('#installCard').hidden = false; $('#installTop').hidden = false;
  });
  const doInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch (e) { }
    deferredPrompt = null;
    $('#installCard').hidden = true; $('#installTop').hidden = true;
  };
  $('#installBtn').addEventListener('click', doInstall);
  $('#installTop').addEventListener('click', doInstall);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  if (isIOS && !standalone) {
    $('#installCard').hidden = false;
    $('#installCard').querySelector('strong').textContent = 'ثبّت التطبيق على شاشتك';
    $('#installCard').querySelector('span').textContent = 'من سفاري: زر المشاركة ← إضافة إلى الشاشة الرئيسية';
    $('#installBtn').textContent = 'تمام';
    $('#installBtn').onclick = () => { $('#installCard').hidden = true; };
  }
}

function initOnline() {
  const pill = $('#offlinePill');
  const upd = () => { pill.hidden = navigator.onLine; };
  window.addEventListener('online', upd);
  window.addEventListener('offline', upd);
  upd();
}

function initPhoto() {
  ['#heroPhoto', '#heroPhoto2'].forEach(sel => {
    const img = $(sel);
    if (!img) return;
    img.addEventListener('load', () => {
      img.hidden = false;
      const ini = img.parentElement.querySelector('.hero-initial');
      if (ini) ini.style.display = 'none';
    });
    img.addEventListener('error', () => { img.hidden = true; });
  });
}

function initTikTok() {
  const chips = $('#srcChips');
  if (chips) chips.addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (b) setVidSource(b.dataset.src);
  });
}

/* ---------- إشعارات المحتوى الجديد (بدون سيرفر: فحص + إشعار محلي) ---------- */
function seenLoad() {
  try { return JSON.parse(localStorage.getItem(NOTIF_KEY) || 'null') || null; } catch (e) { return null; }
}
function seenSave(o) { try { localStorage.setItem(NOTIF_KEY, JSON.stringify(o)); } catch (e) { } }
function notifEnabled() { try { return localStorage.getItem(NOTIF_ON) === '1'; } catch (e) { return false; } }
function notifSet(on) { try { localStorage.setItem(NOTIF_ON, on ? '1' : '0'); } catch (e) { } }

function latestOf() {
  const items = DATA.items || [], vids = DATA.videos || [], tgs = DATA.tg || [];
  return {
    item: items.reduce((m, x) => (x.d && x.d > m ? x.d : m), ''),
    video: vids.reduce((m, x) => (x.id && Number(x.id) > Number(m || 0) ? String(x.id) : m), ''),
    tg: tgs.reduce((m, x) => (x.id && Number(x.id) > Number(m || 0) ? String(x.id) : m), ''),
    at: Date.now()
  };
}

async function showLocalNotif(title, body) {
  try {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification(title, { body, icon: 'icon-192.png', badge: 'icon-192.png', lang: 'ar', dir: 'rtl', data: { url: './' } });
    return true;
  } catch (e) {
    try { new Notification(title, { body, icon: 'icon-192.png' }); return true; } catch (e2) { return false; }
  }
}

function updateNotifUI() {
  const b = $('#notifBtn'), st = $('#notifState');
  if (!b) return;
  if (nativeApp()) {
    let nOn = false;
    try { nOn = !!window.MozkratNative.notifOn(); } catch (e) { }
    b.classList.toggle('on', nOn);
    const bn = $('#notifBanner');
    if (bn) {
      let hd = false;
      try { hd = localStorage.getItem('mt_notif_hide') === '1'; } catch (e) { }
      bn.hidden = nOn || hd;
    }
    const cb2 = $('#openChromeBtn'); if (cb2) cb2.hidden = true;
    if (st) st.textContent = nOn
      ? 'مفعّلة — هيوصلك تنبيه بأي جديد'
      : 'مقفلة — دوس «تفعيل» واقبل الإذن عشان توصلك التنبيهات';
    return;
  }
  const osOk = osReady();
  const osOn = osOk && !!(window.__OS.User.PushSubscription.optedIn && window.__OS.User.PushSubscription.id);
  const hasNotif = ('Notification' in window) || osOk;
  const permOk = (typeof Notification === 'undefined') || Notification.permission === 'granted';
  /* لو OneSignal شغال، الحالة الحقيقية هي وجود اشتراك فعلي — مش الإذن بس */
  const on = (osOk ? osOn : notifEnabled()) && hasNotif && permOk;
  b.classList.toggle('on', !!on);
  const banner = $('#notifBanner');
  if (banner) {
    let hide = false;
    try { hide = localStorage.getItem('mt_notif_hide') === '1'; } catch (e) { }
    banner.hidden = !!on || hide;
  }
  const chromeBtn = $('#openChromeBtn');
  if (chromeBtn) chromeBtn.hidden = true;
  if (st) {
    if (inAppBrowser() && !on) {
      st.textContent = 'التطبيق مفتوح جوه متصفح تطبيق تاني — افتحه في كروم عشان تشغّل الإشعارات';
      if (chromeBtn) chromeBtn.hidden = false;
      return;
    }
    if (!hasNotif) {
      st.textContent = inAppBrowser()
        ? 'التطبيق مفتوح جوه متصفح تطبيق تاني — افتحه في كروم عشان تشغّل الإشعارات'
        : 'المتصفح ده مش بيدعم الإشعارات (كود A) — افتح اللينك في كروم';
      if (chromeBtn) chromeBtn.hidden = false;
    }
    else if (typeof Notification !== 'undefined' && Notification.permission === 'denied') st.textContent = 'الإشعارات مرفوضة من إعدادات المتصفح';
    else if (permOk && osOk && !osOn) st.textContent = 'الإذن موجود بس الاشتراك مش مكتمل — اضغط لتجديد الاشتراك';
    else st.textContent = on ? 'مفعّلة — هيوصلك تنبيه بأي جديد' : 'اضغط للتفعيل — خبر أو فيديو أو منشور جديد';
  }
}

/* بيقارن اللي وصل جديد بآخر مرة فتح، وبيبعت إشعار لو فيه جديد */
function checkNewContent() {
  const cur = latestOf();
  const prev = seenLoad();
  if (!prev) { seenSave(cur); SEEN_D = ''; return; }
  SEEN_D = prev.item || '';
  const items = (DATA.items || []).filter(x => x.d && prev.item && x.d > prev.item).length;
  const vids = (DATA.videos || []).filter(x => x.id && Number(x.id) > Number(prev.video || 0)).length;
  const tgs = (DATA.tg || []).filter(x => x.id && Number(x.id) > Number(prev.tg || 0)).length;
  const bits = [];
  if (items) bits.push(AR_NUM(items) + ' ملف جديد');
  if (vids) bits.push(AR_NUM(vids) + ' فيديو جديد');
  if (tgs) bits.push(AR_NUM(tgs) + ' منشور جديد');
  if (bits.length && notifEnabled() && Notification.permission === 'granted') {
    showLocalNotif('مذكرة التفوق — جديد', bits.join(' · '));
  }
  seenSave(cur);
}

function gaEvent(name, params) {
  try { if (typeof gtag === 'function') gtag('event', name, params || {}); } catch (e) { }
}

function inAppBrowser() {
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|FB_IAB|Instagram|Line\/|WhatsApp|TikTok|Twitter|Snapchat|; wv\)/i.test(ua);
}

/* التطبيق الأندرويد (مذكرة التفوق) بيحط MozkratNative جوه الصفحة */
function nativeApp() {
  return !!(window.MozkratNative && typeof window.MozkratNative.notifOn === 'function');
}

function waitForOS(ms) {
  return new Promise(resolve => {
    const t0 = Date.now();
    (function tick() {
      if (window.__OS) return resolve(window.__OS);
      if (Date.now() - t0 > (ms || 6000)) return resolve(null);
      setTimeout(tick, 250);
    })();
  });
}

function osReady() {
  const o = window.__OS;
  return !!(o && o.User && o.User.PushSubscription);
}

function initNotif() {
  const b = $('#notifBtn');
  if (b) b.addEventListener('click', async () => {
    if (nativeApp()) {
      let nOn = false;
      try { nOn = !!window.MozkratNative.notifOn(); } catch (e) { }
      if (nOn) { try { window.MozkratNative.testNotif(); } catch (e) { } toast('الإشعارات شغالة — بعتنالك تجربة'); }
      else { try { window.MozkratNative.requestNotif(); } catch (e) { } setTimeout(updateNotifUI, 1200); }
      return;
    }
    /* لو OneSignal جاهز: اشتراك push حقيقي بيوصل والتطبيق مقفول */
    const os = await waitForOS(8000);
    if (!('Notification' in window) && !os) {
      const inApp = inAppBrowser();
      gaEvent('notif_unsupported', { reason: inApp ? 'inapp' : 'unsupported', ua: navigator.userAgent.slice(0, 90) });
      updateNotifUI();
      if (!inApp) toast('المتصفح ده مش بيدعم الإشعارات — جرّب كروم');
      return;
    }
    if (os) {
      try {
        await os.Notifications.requestPermission();
        await os.User.PushSubscription.optIn();
        let subId = '';
        for (let i = 0; i < 12; i++) {
          subId = (os.User && os.User.PushSubscription && os.User.PushSubscription.id) || '';
          if (subId) break;
          await new Promise(r => setTimeout(r, 700));
        }
        if (!subId) throw new Error('no subscription id');
        notifSet(true);
        updateNotifUI();
        gaEvent('notif_subscribe', { method: 'onesignal' });
        toast('تم تفعيل الإشعارات');
        return;
      } catch (e) {
        console.warn('onesignal subscribe failed', e);
        gaEvent('notif_error', { reason: String((e && e.message) || e).slice(0, 90), perm: (typeof Notification !== 'undefined' ? Notification.permission : 'n/a') });
        const st = $('#notifState');
        if (st) st.textContent = 'الإشعارات مش راضية تتفعّل هنا — افتح اللينك في كروم وجرّب تاني';
        const cb = $('#openChromeBtn'); if (cb) cb.hidden = false;
        toast('مش قدرنا نفعّل الإشعارات — جرّب من كروم');
        return;
      }
    }
    if (Notification.permission === 'denied') { toast('الإشعارات مرفوضة — فعّلها من إعدادات المتصفح'); return; }
    if (notifEnabled()) { notifSet(false); updateNotifUI(); toast('الإشعارات اتقفلت'); return; }
    const p = await Notification.requestPermission();
    if (p === 'granted') {
      notifSet(true);
      updateNotifUI();
      showLocalNotif('تم تفعيل الإشعارات', 'هيوصلك تنبيه أول ما ينزل خبر أو فيديو أو منشور جديد.');
    } else { updateNotifUI(); }
  });
  const bb = $('#notifBannerBtn');
  if (bb) bb.addEventListener('click', () => { const btn = $('#notifBtn'); if (btn) btn.click(); });
  const bx = $('#notifBannerClose');
  if (bx) bx.addEventListener('click', () => {
    try { localStorage.setItem('mt_notif_hide', '1'); } catch (e) { }
    const banner = $('#notifBanner'); if (banner) banner.hidden = true;
    gaEvent('notif_banner_dismiss');
  });
  gaEvent('app_open');
  waitForOS(8000).then(os => { if (os) updateNotifUI(); });
  updateNotifUI();
}

function initTheme() {
  const KEY = 'mt_theme';
  const apply = t => {
    if (t === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
  };
  let saved = '';
  try { saved = localStorage.getItem(KEY) || ''; } catch (e) { }
  if (!saved) { try { saved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { saved = 'light'; } }
  const meta = document.querySelector('meta[name="theme-color"]');
  const paint = t => {
    apply(t);
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0d1a14' : '#0B3D2E');
    const b = $('#themeBtn');
    if (b) {
      const dark = t === 'dark';
      b.setAttribute('aria-label', dark ? 'الوضع النهاري' : 'الوضع الليلي');
      b.setAttribute('title', dark ? 'الوضع النهاري' : 'الوضع الليلي');
      b.classList.toggle('on', dark);
    }
  };
  paint(saved);
  /* لو المستخدم مختارش بنفسه، بنتبع إعداد النظام لحظة بلحظة */
  try {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSys = e => { let s2 = ''; try { s2 = localStorage.getItem(KEY) || ''; } catch (er) { } if (!s2) paint(e.matches ? 'dark' : 'light'); };
    if (mq.addEventListener) mq.addEventListener('change', onSys);
    else if (mq.addListener) mq.addListener(onSys);
  } catch (e) { }
  const btn = $('#themeBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = dark ? 'light' : 'dark';
    paint(next);
    try { localStorage.setItem(KEY, next); } catch (e) { }
  });
}

/* ---------- شريط «فيه تحديث» ---------- */
function showUpdateBar() {
  let bar = document.getElementById('updateBar');
  if (bar) return bar;
  bar = document.createElement('button');
  bar.id = 'updateBar';
  bar.type = 'button';
  bar.textContent = 'فيه تحديث جديد للتطبيق — اضغط للتحديث';
  bar.setAttribute('style', [
    'position:fixed', 'left:50%', 'transform:translateX(-50%)',
    'bottom:calc(env(safe-area-inset-bottom, 0px) + 78px)',
    'z-index:9999', 'display:flex', 'align-items:center', 'justify-content:center',
    'max-width:min(92vw,430px)', 'padding:12px 18px',
    'border:0', 'border-radius:999px', 'cursor:pointer',
    'background:#1b7f4b', 'color:#fff',
    'font:600 14px/1.4 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif',
    'box-shadow:0 8px 24px rgba(0,0,0,.28)', 'direction:rtl', 'text-align:center'
  ].join(';'));
  bar.addEventListener('click', () => {
    bar.textContent = 'بنحدّث…';
    try { location.reload(); } catch (e) { location.href = './'; }
  });
  (document.body || document.documentElement).appendChild(bar);
  return bar;
}

/* ---------- Service Worker + التحديث التلقائي ---------- */
const SW_CHECK_MS = 5 * 60 * 1000;   /* فحص إصدار جديد كل ٥ دقايق + كل مرة التطبيق يتفتح */

function initSW() {
  if (!('serviceWorker' in navigator)) return;

  let reloading = false;
  let swVerSeen = '';
  const hadController = !!navigator.serviceWorker.controller;

  /* نسأل الـSW الشغال عن إصداره (مضمون أكتر من الرسالة اللي ممكن تتوه) */
  const askSwVersion = () => new Promise(resolve => {
    const sw = navigator.serviceWorker.controller;
    if (!sw) return resolve('');
    try {
      const ch = new MessageChannel();
      const t = setTimeout(() => resolve(''), 1500);
      ch.port1.onmessage = ev => {
        clearTimeout(t);
        const d = ev.data;
        resolve(d && d.version ? String(d.version) : '');
      };
      sw.postMessage({ type: 'GET_VERSION' }, [ch.port2]);
    } catch (e) { resolve(''); }
  });

  /* الـSW بيقول إصداره لما يتفعّل */
  navigator.serviceWorker.addEventListener('message', ev => {
    const d = ev.data;
    if (d && d.type === 'SW_UPDATED' && d.version) swVerSeen = String(d.version);
  });

  /* إصدار جديد خد السيطرة: لو الشاشة مش ظاهرة نعمل تحديث فورًا، غير كده نعرض شريط */
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    setTimeout(async () => {
      /* الصفحة اللي مفتوحة أصلاً على آخر إصدار: مفيش داعي لأي تحديث */
      const swv = (await askSwVersion()) || swVerSeen;
      if (swv && swv === VERSION) { reloading = false; return; }
      if (document.hidden) { try { location.reload(); } catch (e) { } return; }
      showUpdateBar();
    }, 800);
  });

  /* لو المستخدم ساب التطبيق والشريط ظاهر: نحدّث واحنا بعيد */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && document.getElementById('updateBar')) { try { location.reload(); } catch (e) { } }
  });

  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
      if (reg.waiting && navigator.serviceWorker.controller) showUpdateBar();
      const check = () => {
        if (document.hidden) return;
        reg.update().catch(() => { });
        if (reg.waiting && navigator.serviceWorker.controller) showUpdateBar();
      };
      check();                                   /* أول ما التطبيق يفتح */
      setInterval(check, SW_CHECK_MS);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
      window.addEventListener('online', check);
    } catch (e) { }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  ['initNav', 'initWelcome', 'initAssist', 'initInstall', 'initOnline', 'initPhoto', 'initTikTok', 'initTheme', 'initSW', 'initNotif'].forEach(fn => {
    try { if (typeof window[fn] === 'function') window[fn](); } catch (e) { console.warn(fn + ' failed:', e && e.message); }
  });
  loadData().then(() => {
    try { checkNewContent(); renderAll(); } catch (e) { }
    const p = new URLSearchParams(location.search).get('tab');
    if (p && document.getElementById('view-' + p)) go(p);
    try { openFromUrl(); } catch (e) { }
    if (navigator.onLine) refreshFromBlog();
    startAutoRefresh();
    startVersionWatch();
  });
});
