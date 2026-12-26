'use strict';
// The list comes from Complexity Group's "Database of Children Books Advancing Complexity Thinking" Google Sheet, published to the web as a CSV.
// If it can't be read, the saved copy is used.
const LIVE_CSV = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQa4jwN85ZFxUo312YKLjdP7ijcNw96pUTxkiCgNWlrZhAClo6oV7aq5v3XoD4BwH9kJELtM1lslrh5/pub?gid=1676386569&single=true&output=csv';
const SAVED_CSV = 'data/childrens_books.csv';
const SAVED_ON = 'December 26, 2026';
const SOURCES = [[LIVE_CSV, true], [SAVED_CSV, false]];

const $ = (q) => document.querySelector(q);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

// CSV with quoted cells that can hold commas and line breaks
function parse(text) {
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift().map(clean);
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] || ''])));
}
// Columns named "Concept: ...", "Audience: ..." and so on hold TRUE or FALSE
const ticked = (r, group) => Object.keys(r).filter((h) => h.startsWith(group + ':') && /^(true|yes|1)$/i.test(clean(r[h]))).map((h) => clean(h.slice(group.length + 1)));
const sentence = (s) => s[0] + s.slice(1).toLowerCase();
const sortKey = (title) => title.replace(/^(The|A|An) /i, '');
const lastName = (name) => name.split(' ').pop();

function toBook(r) {
  const title = clean(r['Book Title']), by = clean(r.Author), year = clean(r.Year), n = parseInt(year, 10);
  const id = (clean(r['Book Cover Link']).match(/\/file\/d\/([\w-]+)/) || [])[1];
  const b = { title, by, year, publisher: clean(r.Publisher), desc: clean(r.Description),
    cover: id ? `https://drive.google.com/thumbnail?id=${id}&sz=w300` : '',
    authors: by.split(/\s*&\s*/).filter((a) => a && !/^(nursery rhyme|traditional|anonymous|unknown)$/i.test(a)), decade: !n ? '' : n < 2000 ? 'Before 2000' : `${Math.floor(n / 10) * 10}–${Math.floor(n / 10) * 10 + 9}`,
    concepts: ticked(r, 'Concept'), ages: ticked(r, 'Audience'), formats: ticked(r, 'Format').map(sentence), genres: ticked(r, 'Genre') };
  b.text = [title, by, year, b.publisher, b.desc, ...b.concepts, ...b.ages, ...b.formats, ...b.genres].join(' ').toLowerCase().replace(/[’‘]/g, "'");
  return b;
}

// Joins age groups that follow each other: "0-2, 3-5, 6-8" becomes "0–8"
function ageRange(ages) {
  const out = [];
  for (const [from, to] of ages.map((a) => a.match(/\d+/g).map(Number)).sort((a, b) => a[0] - b[0])) {
    const last = out[out.length - 1];
    if (last && from <= last[1] + 1) last[1] = Math.max(last[1], to); else out.push([from, to]);
  }
  return out.map((r) => r.join('–')).join(', ');
}

const FIRST = 8; // books shown before "Show all"
let books = [], hits = [];
const FILTERS = { concept: (b) => b.concepts, age: (b) => b.ages, format: (b) => b.formats, genre: (b) => b.genres, author: (b) => b.authors, year: (b) => [b.decade] };

function item(b) {
  const li = el('li', null, 'book'), txt = el('div', null, 'txt'), blank = () => el('div', 'No cover image', 'cover blank');
  if (b.cover) {
    const img = el('img', null, 'cover'); img.alt = `Cover of ${b.title}`; img.loading = 'lazy'; img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => img.replaceWith(blank())); img.src = b.cover; li.append(img);
  } else li.append(blank());
  txt.append(el('h3', b.title), el('p', b.by, 'doc'), el('p', [b.publisher, b.year].filter(Boolean).join(' · '), 'pl'), el('p', b.desc, 'desc'));
  const dl = el('dl');
  for (const [k, v] of [['Concepts', b.concepts.join(', ')], ['Ages', ageRange(b.ages)], ['Format', b.formats.join(', ')], ['Genre', b.genres.join(', ')]]) if (v) dl.append(el('dt', k), el('dd', v));
  txt.append(dl); li.append(txt);
  return li;
}
function search() {
  const terms = $('#q').value.toLowerCase().replace(/[’‘]/g, "'").split(/\s+/).filter(Boolean);
  const on = Object.entries(FILTERS).filter(([id]) => $('#' + id).value);
  hits = books.filter((b) => terms.every((t) => b.text.includes(t)) && on.every(([id, get]) => get(b).includes($('#' + id).value)));
  // Nothing is listed until the visitor types a word or picks a filter
  $('#results').hidden = !(terms.length || on.length);
  if ($('#results').hidden) return $('#list').replaceChildren();
  $('#count').textContent = hits.length === books.length ? `All ${books.length} books` : hits.length ? `${plural(hits.length, 'book')} found` : 'No books found';
  show(FIRST);
}
function show(n) {
  $('#list').replaceChildren(...(hits.length ? hits.slice(0, n).map(item) : [el('li', 'Try fewer words or clear a filter.', 'none')]));
  $('#more').hidden = hits.length <= n;
  $('#more').textContent = `Show all ${hits.length} books`;
}
function bars(id, rows) {
  const max = Math.max(...rows.map((r) => r[1]));
  $(id).replaceChildren(...rows.map(([t, v]) => {
    const row = el('div', null, 'row'), b = el('div', null, 'b'), bar = el('i'), wrap = el('div', null, 'bars');
    bar.style.cssText = `width:calc((100% - 34px)*${v / max});background:var(--new)`; b.append(bar, el('em', v)); wrap.append(b); row.append(el('div', t, 'name'), wrap); return row;
  }));
}
const tally = (get) => { const n = new Map(); for (const b of books) for (const t of get(b)) n.set(t, (n.get(t) || 0) + 1); return [...n]; };
const byAge = (a, b) => parseInt(a.replace(/\D+/, ''), 10) - parseInt(b.replace(/\D+/, ''), 10);

function start(live) {
  books.sort((a, b) => sortKey(a.title).localeCompare(sortKey(b.title), 'en', { numeric: true }));
  const order = { age: byAge, author: (a, b) => lastName(a).localeCompare(lastName(b)) || a.localeCompare(b), year: (a, b) => (parseInt(b, 10) || 0) - (parseInt(a, 10) || 0) };
  for (const [id, get] of Object.entries(FILTERS)) {
    const v = [...new Set(books.flatMap(get).filter(Boolean))].sort(order[id]);
    $('#' + id).append(...v.map((t) => new Option(id === 'age' ? t.replace('-', '–') : t, t)));
  }
  const concepts = tally((b) => b.concepts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), authors = tally((b) => b.authors).length;
  bars('#b-concepts', concepts);
  bars('#b-ages', tally((b) => b.ages).sort((a, b) => byAge(a[0], b[0])).map(([t, v]) => [t.replace('-', '–'), v]));
  const years = books.map((b) => parseInt(b.year, 10)).filter(Boolean), fiction = books.filter((b) => b.genres.includes('Fiction')).length;
  $('#headline').replaceChildren(el('mark', plural(books.length, 'children’s book')), ` covering ${plural(concepts.length, 'complexity concept')}`);
  $('#lede').textContent = 'Search by title, author, idea or any other word below, or pick a filter.';
  $('#kpis').replaceChildren(...[['Books', books.length, `${fiction} fiction and ${books.length - fiction} nonfiction`], ['Concepts', concepts.length, 'used to tag the books'],
    ['Authors', authors, 'with at least one book'], ['Most common concept', concepts[0][1], `books tagged “${concepts[0][0]}”`]]
    .map(([l, v, n]) => { const k = el('div', null, 'kpi'); k.append(el('div', l, 'l'), el('div', v, 'v'), el('div', n, 'n')); return k; }));
  $('#coverage').textContent = `The database lists ${plural(books.length, 'book')} in editions published between ${Math.min(...years)} and ${Math.max(...years)}.`;
  $('#status').textContent = live ? 'This page shows the live list from Complexity Group’s Google Sheet.' : `This page shows Complexity Group’s list as of ${SAVED_ON}.`;
  search();
}
$('#form').addEventListener('input', search);
$('#form').addEventListener('submit', (e) => { e.preventDefault(); search(); if (!$('#results').hidden) $('#results').scrollIntoView(); });
$('#more').addEventListener('click', () => { show(Infinity); const next = $('#list').children[FIRST]; next.tabIndex = -1; next.focus({ preventScroll: true }); });
$('#clear').addEventListener('click', () => { $('#form').reset(); search(); $('#q').focus(); });

(async () => {
  for (const [url, live] of SOURCES) {
    try {
      const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      if (!res.ok) continue;
      books = parse(await res.text()).filter((r) => clean(r['Book Title'])).map(toBook);
      if (books.length) return start(live);
    } catch (e) { console.warn(e); }
  }
  $('#lede').textContent = 'The books could not be loaded. Please try again later.';
})();
