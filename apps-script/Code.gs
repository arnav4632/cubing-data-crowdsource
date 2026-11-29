// Bound to a Google Sheet with two tabs: "participants" and "trials" (headers in README).
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents), ss = SpreadsheetApp.getActive();
    if (!/^[a-z0-9]{8}$/.test(d.id)) return ContentService.createTextOutput('bad id');
    const clean = v => String(v || '').slice(0, 40).replace(/^[=+\-@]/, "'$&");
    if (d.profile) {
      const p = d.profile;
      ss.getSheetByName('participants').appendRow([new Date(), d.id, clean(p.name), clean(p.hand),
        clean(p.avg), clean(p.method), clean(p.cube), clean(p.input), clean(p.limited)]);
    }
    const t = ss.getSheetByName('trials');
    (d.trials || []).slice(0, 100).forEach(r => {
      if (/^[UDRLFB][2']?( [UDRLFB][2']?)*$/.test(r.seq) && r.exec_ms > 100 && r.exec_ms < 120000)
        t.appendRow([new Date(), d.id, r.i, r.seq, r.anchor, r.study_ms, r.exec_ms, r.mistake, r.warmup, clean(r.seq_type)]);
    });
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
