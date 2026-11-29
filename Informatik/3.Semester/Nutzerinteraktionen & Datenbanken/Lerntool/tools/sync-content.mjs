#!/usr/bin/env node
/*
 * Übernimmt die Inhalte des Swing-Klausurtrainers (github.com/MrTeaMusic/UI-App)
 * in die Web-Version und baut daraus ../index.html.
 *
 *   node tools/sync-content.mjs <pfad-zum-ui-app-repo>
 *
 * Liest src/main/resources/content/** genauso wie trainer/content/Content.java,
 * prüft wie trainer/SelfTest.java, dass jede Musterlösung ihre eigenen Checks besteht
 * (hier mit JavaScript-Regex statt java.util.regex), und setzt das Ergebnis als JSON
 * in tools/template.html ein.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = process.argv[2];
if (!repo) {
  console.error('Aufruf: node tools/sync-content.mjs <pfad-zum-ui-app-repo>');
  process.exit(2);
}
const base = join(repo, 'src/main/resources/content');
const read = (name) => readFileSync(join(base, name), 'utf8').replace(/\r\n/g, '\n');

/* ---------- Parser (1:1 nach Content.java) ---------- */

function sections(text) {
  const out = [];
  let key = null, value = null, body = [];
  for (const line of text.split('\n')) {
    if (line.startsWith('@@')) {
      if (key !== null) out.push([key, value, body.join('')]);
      const head = line.slice(2);
      const sp = head.indexOf(' ');
      key = sp < 0 ? head : head.slice(0, sp);
      value = sp < 0 ? '' : head.slice(sp + 1);
      body = [];
    } else if (key !== null) {
      body.push(line + '\n');
    }
  }
  if (key !== null) out.push([key, value, body.join('')]);
  for (const s of out) {
    s[2] = s[2].replace(/\s+$/, '');
    if (s[2]) s[2] += '\n';
  }
  return out;
}

const files = (m) => Object.entries(m).map(([name, text]) => ({ name, text }));

function parseModule(secs) {
  const mod = { id: null, title: null, lesson: '', tasks: [] };
  let t = null;
  const flush = () => {
    if (!t) return;
    mod.tasks.push({ ...t, starter: files(t.starter), given: files(t.given), solution: files(t.solution) });
  };
  for (const [k, v, body] of secs) {
    if (k === 'task') {
      flush();
      t = { id: v, title: '', text: '', args: '', checks: [], starter: {}, given: {}, solution: {} };
    } else if (!t) {
      if (k === 'module') mod.id = v;
      else if (k === 'title') mod.title = v;
      else if (k === 'lesson') mod.lesson = body;
    } else {
      if (k === 'title') t.title = v;
      else if (k === 'text') t.text = body;
      else if (k === 'args') t.args = v;
      else if (k === 'check') t.checks.push({ label: v, regex: body.trim() });
      else if (k === 'starter' || k === 'given' || k === 'solution') t[k][v] = body;
    }
  }
  flush();
  return mod;
}

function parseExam(secs) {
  const ex = { id: null, title: null, intro: '', starter: {}, solution: {}, steps: [] };
  let st = null;
  for (const [k, v, body] of secs) {
    if (k === 'step') {
      if (st) ex.steps.push(st);
      st = { points: parseInt(v.trim(), 10), title: '', text: '', scope: null, checks: [], hint: '' };
    } else if (!st) {
      if (k === 'exam') ex.id = v;
      else if (k === 'title') ex.title = v;
      else if (k === 'intro') ex.intro = body;
      else if (k === 'starter' || k === 'solution') ex[k][v] = body;
    } else {
      if (k === 'title') st.title = v;
      else if (k === 'text') st.text = body;
      else if (k === 'scope') st.scope = v;
      else if (k === 'check') st.checks.push({ label: v, regex: body.trim() });
      else if (k === 'hint') st.hint = body;
    }
  }
  if (st) ex.steps.push(st);
  ex.starter = files(ex.starter);
  ex.solution = files(ex.solution);
  return ex;
}

/* ---------- Checker (1:1 nach Checker.java) ---------- */

export function stripComments(s) {
  let out = '', i = 0;
  const n = s.length;
  while (i < n) {
    const c = s[i], next = i + 1 < n ? s[i + 1] : '';
    if (c === '/' && next === '/') {
      while (i < n && s[i] !== '\n') i++;
    } else if (c === '/' && next === '*') {
      i += 2;
      while (i < n && !(s[i] === '*' && i + 1 < n && s[i + 1] === '/')) {
        if (s[i] === '\n') out += '\n';
        i++;
      }
      i += 2;
      out += ' ';
    } else if (c === '"' || c === "'") {
      const q = c;
      out += c; i++;
      while (i < n && s[i] !== q && s[i] !== '\n') {
        if (s[i] === '\\' && i + 1 < n) out += s[i++];
        out += s[i++];
      }
      if (i < n && s[i] === q) { out += q; i++; }
    } else {
      out += c; i++;
    }
  }
  return out;
}

/** Java-Regex → JS-RegExp. Nur ein führendes (?i) braucht eine Übersetzung. */
export function toRegExp(src) {
  let flags = '';
  const m = /^\(\?([a-z]+)\)/.exec(src);
  if (m) {
    for (const f of m[1]) {
      if (f === 'i') flags += 'i';
      else if (f === 's') flags += 's';
      else if (f === 'm') flags += 'm';
      else throw new Error('Unbekanntes Regex-Flag ' + f + ' in ' + src);
    }
    src = src.slice(m[0].length);
  }
  return new RegExp(src, flags);
}

function runChecks(checks, srcFiles) {
  const text = srcFiles.map((f) => (f.name.endsWith('.java') ? stripComments(f.text) : f.text) + '\n').join('');
  return checks.map((c) => toRegExp(c.regex).test(text));
}

/* ---------- Laden + Selbsttest ---------- */

const modules = [], exams = [];
for (let line of read('index.txt').split('\n')) {
  line = line.trim();
  if (!line) continue;
  const secs = sections(read(line));
  if (line.startsWith('modules/')) modules.push(parseModule(secs));
  else exams.push(parseExam(secs));
}

let fails = 0, count = 0;
for (const m of modules) {
  for (const t of m.tasks) {
    count++;
    let res;
    try {
      res = runChecks(t.checks, t.solution);
    } catch (e) {
      fails++; console.log('FEHLER ' + t.id + ': ' + e.message); continue;
    }
    res.forEach((ok, i) => { if (!ok) { fails++; console.log('FEHLER ' + t.id + ' Check fehlt: ' + t.checks[i].label); } });
    if (t.checks.length && runChecks(t.checks, t.starter).every(Boolean)) {
      console.log('Hinweis ' + t.id + ': Ausgangscode besteht schon alle Checks');
    }
  }
}
for (const e of exams) {
  count++;
  e.steps.forEach((st) => {
    const scope = st.scope ? e.solution.filter((f) => f.name === st.scope) : e.solution;
    runChecks(st.checks, scope).forEach((ok, i) => {
      if (!ok) { fails++; console.log('FEHLER ' + e.id + ' / ' + st.title + ': Check fehlt: ' + st.checks[i].label); }
    });
  });
}
console.log(count + ' Aufgaben/Klausuren geprüft, ' + fails + ' Fehler.');
if (fails) process.exit(1);

/* ---------- index.html schreiben ---------- */

const data = JSON.stringify({ modules, exams })
  .replace(/</g, '\\u003c'); // kein </script> im JSON
const tpl = readFileSync(join(here, 'template.html'), 'utf8');
if (!tpl.includes('/*__CONTENT__*/null')) throw new Error('Platzhalter fehlt in template.html');
writeFileSync(join(here, '..', 'index.html'), tpl.replace('/*__CONTENT__*/null', () => data));
console.log('index.html geschrieben (' + Math.round(data.length / 1024) + ' KB Inhalte).');
