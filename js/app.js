const $ = id => document.getElementById(id);
const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
             set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
let pid = ls.get('cubeId');
if (!/^[a-z0-9]{8}$/.test(pid || '')) pid = Math.random().toString(36).slice(2, 10).padEnd(8, '0');
ls.set('cubeId', pid);
const HOLD_MS = 300, START_TEXT = 'Hold Space (or hold here), release to start';
let cube = solvedCube(), sched = makeSchedule();
let i = 0, st = 'idle', shownAt, t0, studyMs, readyTimer, cur, trials = [], sent = 0, surveyDone = ls.get('cubeSurveyed') === '1', needSolve = false;

function show(name) { for (const s of ['intro','trial','survey','reset','end']) $(s).hidden = s !== name; }
function setMain(cls, text) { $('main').className = cls; $('main').textContent = text; }

function nextScramble() {
    const a = sched[i], t = a ? SEQ_TYPES[0] : pickType();
    cur = { i: i + 1, seq: a || randomSeq(Math.random, t[1]), anchor: a ? 1 : 0, seq_type: t[0] };
  applyMoves(cube, cur.seq);
  $('count').textContent = `Scramble ${i + 1} of ${CONFIG.TARGET} (more is welcome)`;
  $('seq').textContent = cur.seq;
  $('net').innerHTML = netSVG(cube);
  $('time').textContent = '';
  $('after').hidden = true;
  $('main').hidden = false;
  setMain('', START_TEXT);
  $('finish').hidden = i < CONFIG.SURVEY_AT && !surveyDone;
  st = 'study';
  shownAt = performance.now();
}

// Hold (red) -> ready after HOLD_MS (green) -> release starts the timer -> any press stops it.
function holdStart() {
  if (st !== 'study') return;
  studyMs = performance.now() - shownAt;
  st = 'hold';
  setMain('hold', 'Keep holding...');
  readyTimer = setTimeout(() => { st = 'ready'; setMain('ready', 'Release to start'); }, HOLD_MS);
}

function holdEnd() {
  if (st === 'hold') { clearTimeout(readyTimer); st = 'study'; setMain('', START_TEXT); }
  else if (st === 'ready') {
    t0 = performance.now(); st = 'run';
    setMain('run', 'TIMER RUNNING. Press any key (or tap here) to stop');
    tick();
  }
}

function tick() {
  if (st !== 'run') return;
  $('time').textContent = ((performance.now() - t0) / 1000).toFixed(1);
  requestAnimationFrame(tick);
}

function stop() {
  if (st !== 'run') return;
  const now = performance.now();
  cur.study_ms = Math.round(studyMs); cur.exec_ms = Math.round(now - t0);
  st = 'done';
  $('main').hidden = true;
  $('time').textContent = (cur.exec_ms / 1000).toFixed(2) + ' s';
  $('after').hidden = false;
}

function flush(profile) {
  const batch = trials.slice(sent);
  sent = trials.length;
  fetch(CONFIG.SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: JSON.stringify({ id: pid, profile, trials: batch }) })
    .catch(() => {});
}

function record(bad) {
  cur.mistake = bad ? 1 : 0;
  cur.warmup = cur.i <= 3 ? 1 : 0;
  trials.push(cur);
  i++;
  if (bad) { cube = solvedCube(); needSolve = true; }
  if (i === CONFIG.SURVEY_AT && !surveyDone) { show('survey'); return; }
  if (surveyDone && trials.length - sent >= CONFIG.BATCH) flush();
  proceed();
}

function proceed() {
  if (needSolve) { needSolve = false; show('reset'); return; }
  show('trial');
  nextScramble();
}

$('begin').onclick = () => { show('trial'); nextScramble(); };
$('main').addEventListener('pointerdown', e => { e.preventDefault(); if (st === 'run') stop(); else holdStart(); });
$('main').addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('pointerup', holdEnd);
document.addEventListener('pointercancel', holdEnd);
document.addEventListener('keydown', e => {
  if ($('trial').hidden || e.repeat) return;
  if (st === 'run') { e.preventDefault(); stop(); }
  else if (e.code === 'Space' && (st === 'study' || st === 'hold' || st === 'ready')) { e.preventDefault(); holdStart(); }
});
document.addEventListener('keyup', e => {
  if (e.code === 'Space' && !$('trial').hidden) { e.preventDefault(); holdEnd(); }
});
$('ok').onclick = () => record(false);
$('bad').onclick = () => record(true);
$('form').onsubmit = e => {
  e.preventDefault();
  surveyDone = true;
  ls.set('cubeSurveyed', '1');
  flush(Object.fromEntries(new FormData($('form'))));
  proceed();
};
$('solved').onclick = () => { show('trial'); nextScramble(); };
$('finish').onclick = () => {
  flush();
  $('thanks').textContent = `Thanks! ${trials.length} scrambles submitted.`;
  show('end');
};
