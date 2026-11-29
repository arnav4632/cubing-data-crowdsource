//const ANCHOR_SEEDS = [1101, 2202, 3303, 4404, 5505, 6606, 7707, 8808];
const ANCHORS = ["F2 B2 R' F2 L B' R2 L2 F' R' D L2 U2 R D2 L' F2 B' L2", "B U' B2 U D2 F2 D' R' U2 R L D' R L D B D' L' U' B' D2", "U L U2 L' F2 R' D' R L' B L' D2 L B R F U L'", "R' U B U2 R' L2 F D2 R2 D' F D' B2 D' R B' R D R'", "D' B D' R U2 D' F B U' B' L2 D' B L2 U' D F D", "R D' L2 D' F' L2 B' R' F' U' F2 B' U2 B2 U B' U F' R' B2", "D2 L' F2 R' L2 D L F' B' U' F' R B2 U' L U' D2 L U' F", "L B2 D2 L U' B U2 F' D2 R2 U' B R D' B U2 R2 B"]
const ORD = "UDRLFB", AX = { U: 0, D: 0, R: 1, L: 1, F: 2, B: 2 };
// [name, faces allowed, weight]. Anchors stay type random
const SEQ_TYPES = [["random", ORD, 0.4], ["ru", "RU", 0.15], ["ruf", "RUF", 0.15],
["rul", "RUL", 0.15], ["bdl", "BDL", 0.15]];
function pickType() {
    let r = Math.random();
    for (const t of SEQ_TYPES) { if ((r -= t[2]) < 0) return t; }
    return SEQ_TYPES[0];
}
function mulberry32(a) {
    return function () {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        let t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

function randomSeq(rand = Math.random, faces = ORD) {
    const n = 4 + Math.floor(rand() * 18), out = [];
    let last = null;
    while (out.length < n) {
        const f = faces[Math.floor(rand() * faces.length)];
        //no repeated face, no redundant opposite-face order (R L ok, L R not)
        if (last && AX[f] === AX[last] && (f === last || ORD.indexOf(f) < ORD.indexOf(last))) continue;
        out.push(f + ["", "'", "2"][Math.floor(rand() * 3)]);
        last = f;
    }
    return out.join(' ');
}

//const ANCHORS = ANCHOR_SEEDS.map(s => randomSeq(mulberry32(s)));

//every participant gets the same anchor sequences at random positions (after the first 3).
function makeSchedule() {
    const pos = new Set();
    while (pos.size < ANCHORS.length) pos.add(3 + Math.floor(Math.random() * (CONFIG.TARGET - 3)));
    const anchors = ANCHORS.slice().sort(() => Math.random() - 0.5), sched = {};
    [...pos].forEach((p, k) => sched[p] = anchors[k]);
    return sched;
}