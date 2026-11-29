// Sticker-based 3x3 model. Each sticker has a position p and outward normal n.
const FACES = { U:[0,1,0], D:[0,-1,0], R:[1,0,0], L:[-1,0,0], F:[0,0,1], B:[0,0,-1] };
const COLORS = { U:'#fff', D:'#ee0', R:'#d22', L:'#f80', F:'#2a2', B:'#26c' };
// net layout: [right vector, down vector, column offset, row offset]
const NET = {
  U:[[1,0,0],[0,0,1],3,0], L:[[0,0,1],[0,-1,0],0,3], F:[[1,0,0],[0,-1,0],3,3],
  R:[[0,0,-1],[0,-1,0],6,3], B:[[-1,0,0],[0,-1,0],9,3], D:[[1,0,0],[0,0,-1],3,6]
};
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
// 90 degrees clockwise (seen from outside the face) about outward axis a
const rot = (v, a) => { const c = cross(a, v), d = dot(a, v); return [-c[0]+a[0]*d, -c[1]+a[1]*d, -c[2]+a[2]*d]; };

function solvedCube() {
  const s = [];
  for (const f in FACES)
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++)
      if (dot([x,y,z], FACES[f]) === 1) s.push({ p:[x,y,z], n:FACES[f], c:f });
  return s;
}

function applyMoves(s, str) {
  for (const m of str.split(' ')) {
    const a = FACES[m[0]], times = m.endsWith('2') ? 2 : m.endsWith("'") ? 3 : 1;
    for (let k = 0; k < times; k++)
      for (const t of s) if (dot(t.p, a) === 1) { t.p = rot(t.p, a); t.n = rot(t.n, a); }
  }
}

function netSVG(s) {
  const m = {};
  for (const t of s) m[t.p + '|' + t.n] = t.c;
  let out = '<svg viewBox="0 0 216 162" width="270">';
  for (const f in NET) {
    const [r, d, ox, oy] = NET[f], a = FACES[f];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const p = [0,1,2].map(k => a[k] + (j-1)*r[k] + (i-1)*d[k]);
      out += `<rect x="${(ox+j)*18}" y="${(oy+i)*18}" width="18" height="18" fill="${COLORS[m[p + '|' + a]]}" stroke="#000"/>`;
    }
  }
  return out + '</svg>';
}
