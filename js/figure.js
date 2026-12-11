/* Animated exercise figure.
   A pose is 11 joints in a 200x200 box (ground at y=182):
   head, neck, pelvis, L-elbow, L-hand, R-elbow, R-hand, L-knee, L-foot, R-knee, R-foot.
   "L" limbs are drawn dimmer (far side of the body in side views). */
(function () {
  "use strict";

  const pose = (...pts) => pts.flat();
  const stand = x => pose([x, 40], [x, 58], [x, 110], [x, 84], [x + 2, 108], [x, 84], [x + 2, 108], [x, 146], [x, 182], [x, 146], [x, 182]);
  const front = () => pose([100, 40], [100, 58], [100, 110], [88, 82], [84, 106], [112, 82], [116, 106], [94, 146], [92, 182], [106, 146], [108, 182]);
  const J = { H: 0, N: 1, P: 2, LE: 3, LH: 4, RE: 5, RH: 6, LK: 7, LF: 8, RK: 9, RF: 10 };
  /* copy a pose and override named joints: mod(p,{RH:[150,60]}) */
  const mod = (p, o) => { const q = p.slice(); for (const k in o) { q[J[k] * 2] = o[k][0]; q[J[k] * 2 + 1] = o[k][1]; } return q; };
  const shift = (p, dx, dy) => p.map((v, i) => v + (i % 2 ? dy : dx));
  const g = (p, k) => [p[J[k] * 2], p[J[k] * 2 + 1]];
  /* swap left/right limbs (side views) */
  const swap = p => mod(p, { LE: g(p, "RE"), LH: g(p, "RH"), RE: g(p, "LE"), RH: g(p, "LH"), LK: g(p, "RK"), LF: g(p, "RF"), RK: g(p, "LK"), RF: g(p, "LF") });
  /* mirror a front-view pose about the centre line */
  const mirror = p => swap(p).map((v, i) => (i % 2 ? v : 200 - v));

  const SQ = pose([114, 78], [108, 95], [78, 138], [130, 104], [150, 96], [130, 104], [150, 96], [112, 148], [100, 182], [112, 148], [100, 182]);
  const PL = pose([162, 122], [146, 130], [98, 148], [146, 155], [146, 180], [146, 155], [146, 180], [66, 163], [36, 177], [66, 163], [36, 177]);
  const GUARD = pose([106, 47], [102, 64], [100, 114], [104, 90], [114, 68], [112, 88], [122, 66], [86, 148], [76, 182], [118, 148], [124, 182]);
  const HK = pose([100, 38], [100, 56], [100, 108], [90, 80], [86, 102], [110, 78], [122, 62], [128, 104], [124, 140], [100, 144], [100, 180]);
  const JOG = pose([100, 39], [100, 57], [100, 109], [88, 80], [98, 98], [106, 80], [122, 72], [116, 128], [102, 158], [100, 146], [100, 182]);
  const LUNGE = pose([88, 64], [88, 82], [86, 134], [88, 108], [90, 132], [88, 108], [90, 132], [74, 168], [42, 178], [120, 146], [118, 182]);
  const SK = pose([70, 60], [76, 76], [84, 122], [92, 92], [104, 104], [72, 98], [66, 120], [74, 150], [70, 182], [92, 150], [62, 166]);
  const TW = pose([97, 40], [100, 58], [100, 110], [80, 72], [62, 80], [96, 76], [76, 86], [88, 146], [80, 182], [112, 146], [120, 182]);
  const HINGE = pose([140, 74], [126, 84], [84, 112], [126, 110], [126, 134], [126, 110], [126, 134], [96, 146], [100, 182], [96, 146], [100, 182]);
  const BENCH = pose([52, 128], [68, 134], [118, 136], [66, 150], [68, 126], [66, 150], [68, 126], [150, 140], [154, 180], [150, 140], [154, 180]);
  const UPPER_DIP = pose([106, 56], [102, 73], [100, 122], [104, 98], [114, 78], [110, 100], [118, 96], [84, 154], [76, 182], [120, 154], [124, 182]);
  const JAB = mod(GUARD, { H: [108, 47], N: [104, 64], RE: [128, 64], RH: [154, 62] });
  const CROSS = mod(GUARD, { H: [112, 48], N: [108, 64], P: [102, 114], LE: [130, 66], LH: [156, 64], LK: [92, 148], LF: [78, 180] });
  const TAU = Math.PI * 2;
  /* gym poses */
  const SEAT = pose([93, 64], [92, 82], [90, 134], [90, 108], [108, 124], [90, 108], [108, 124], [126, 136], [128, 180], [126, 136], [128, 180]);
  const ROW = pose([85, 66], [84, 84], [80, 136], [112, 100], [140, 104], [112, 100], [140, 104], [118, 128], [154, 142], [118, 128], [154, 142]);
  const INCL = pose([50, 82], [62, 96], [98, 140], [78, 118], [76, 94], [78, 118], [76, 94], [132, 142], [136, 180], [132, 142], [136, 180]);
  const SPLIT = pose([94, 42], [94, 60], [92, 112], [93, 86], [95, 110], [93, 86], [95, 110], [72, 146], [48, 140], [108, 146], [106, 182]);
  const PRONE = pose([152, 128], [136, 134], [86, 134], [140, 150], [154, 142], [140, 150], [154, 142], [48, 138], [14, 140], [48, 138], [14, 140]);
  const PRESS = pose([30, 96], [40, 112], [70, 150], [56, 134], [70, 152], [56, 134], [70, 152], [88, 118], [122, 108], [88, 118], [122, 108]);
  const THRUST = pose([46, 124], [60, 134], [100, 160], [78, 148], [98, 152], [78, 148], [98, 152], [134, 142], [140, 182], [134, 142], [140, 182]);
  const HANG = pose([105, 36], [100, 52], [100, 104], [100, 28], [100, 6], [100, 28], [100, 6], [100, 140], [100, 174], [100, 140], [100, 174]);
  const GEAR = {
    seat: '<rect x="66" y="142" width="50" height="8" rx="3"/><line x1="78" y1="150" x2="78" y2="184"/><line x1="104" y1="150" x2="104" y2="184"/>',
    rowSeat: '<rect x="58" y="144" width="46" height="8" rx="3"/><line x1="80" y1="152" x2="80" y2="184"/><line x1="160" y1="124" x2="160" y2="160"/>',
    incline: '<line x1="44" y1="92" x2="96" y2="152" style="stroke-width:8px"/><line x1="96" y1="152" x2="124" y2="152" style="stroke-width:8px"/><line x1="62" y1="116" x2="62" y2="184"/><line x1="112" y1="154" x2="112" y2="184"/>',
    box: '<rect x="26" y="146" width="44" height="8" rx="3"/><line x1="36" y1="154" x2="36" y2="184"/><line x1="60" y1="154" x2="60" y2="184"/>',
    sled: '<line x1="24" y1="92" x2="72" y2="162" style="stroke-width:8px"/><line x1="72" y1="162" x2="96" y2="162" style="stroke-width:8px"/><line x1="52" y1="134" x2="52" y2="184"/>',
    thrust: '<rect x="26" y="140" width="40" height="10" rx="3"/><line x1="34" y1="150" x2="34" y2="184"/><line x1="58" y1="150" x2="58" y2="184"/>',
    pullBar: '<line x1="64" y1="4" x2="136" y2="4" style="stroke-width:6px"/><line x1="64" y1="4" x2="64" y2="-10"/><line x1="136" y1="4" x2="136" y2="-10"/>',
    step: '<rect x="82" y="182" width="36" height="6" rx="2"/>'
  };

  const ANIMS = {
    highKnees: { dur: 520, poses: [HK, swap(HK)] },
    jog: { dur: 640, poses: [JOG, swap(JOG)] },
    jumpingJacks: { dur: 760, view: "front", poses: [front(),
      pose([100, 36], [100, 54], [100, 106], [80, 36], [90, 14], [120, 36], [110, 14], [82, 140], [68, 176], [118, 140], [132, 176])] },
    squats: { dur: 2200, poses: [mod(stand(100), { LE: [112, 78], LH: [134, 74], RE: [112, 78], RH: [134, 74] }), SQ] },
    jumpSquats: { dur: 1100, times: [0.6, 0.4], poses: [SQ,
      pose([100, 22], [100, 40], [100, 92], [96, 66], [90, 88], [96, 66], [90, 88], [100, 128], [102, 164], [100, 128], [102, 164])] },
    gobletSquat: { dur: 2400, prop: "db1", poses: [mod(stand(100), { LE: [106, 84], LH: [114, 68], RE: [106, 84], RH: [114, 68] }),
      mod(SQ, { LE: [116, 118], LH: [124, 102], RE: [116, 118], RH: [124, 102] })] },
    burpees: { dur: 2900, poses: [stand(110),
      pose([144, 118], [130, 128], [90, 142], [136, 153], [142, 178], [136, 153], [142, 178], [124, 154], [102, 182], [124, 154], [102, 182]),
      PL,
      pose([144, 118], [130, 128], [90, 142], [136, 153], [142, 178], [136, 153], [142, 178], [124, 154], [102, 182], [124, 154], [102, 182]),
      pose([110, 28], [110, 46], [110, 98], [116, 22], [118, 2], [116, 22], [118, 2], [110, 134], [112, 168], [110, 134], [112, 168])] },
    mountainClimbers: { dur: 540, poses: [
      mod(PL, { P: [98, 144], LK: [126, 158], LF: [104, 176], RK: [66, 161], RF: [36, 177] }),
      mod(PL, { P: [98, 144], RK: [126, 158], RF: [104, 176], LK: [66, 161], LF: [36, 177] })] },
    pushUps: { dur: 1700, poses: [PL,
      pose([166, 156], [150, 160], [98, 167], [128, 156], [142, 180], [128, 156], [142, 180], [66, 173], [36, 178], [66, 173], [36, 178])] },
    plank: { dur: 2800, poses: [
      pose([156, 140], [140, 150], [92, 158], [140, 176], [164, 178], [140, 176], [164, 178], [62, 168], [34, 178], [62, 168], [34, 178]),
      pose([156, 138], [140, 148], [92, 155], [140, 176], [164, 178], [140, 176], [164, 178], [62, 167], [34, 178], [62, 167], [34, 178])] },
    skaters: { dur: 1300, view: "front", poses: [SK, mirror(SK)] },
    lunges: { dur: 3400, poses: [stand(118), LUNGE, stand(118), swap(LUNGE)] },
    lungesDb: { dur: 3600, prop: "db", poses: [stand(118), LUNGE, stand(118), swap(LUNGE)] },
    armCircles: { dur: 2400, linear: true, gen: t => {
      const a = t * TAU, b = a - 0.35, p = stand(100);
      return mod(p, { RE: [100 + 26 * Math.sin(a), 58 - 26 * Math.cos(a)], RH: [100 + 50 * Math.sin(a), 58 - 50 * Math.cos(a)],
        LE: [100 + 26 * Math.sin(b), 58 - 26 * Math.cos(b)], LH: [100 + 50 * Math.sin(b), 58 - 50 * Math.cos(b)] });
    } },
    torsoTwists: { dur: 1600, view: "front", poses: [TW, mirror(TW)] },
    legSwings: { dur: 1600, poses: [
      mod(stand(100), { RE: [88, 82], RH: [76, 102], RK: [128, 133], RF: [155, 156] }),
      mod(stand(100), { RE: [112, 82], RH: [124, 102], RK: [78, 138], RF: [54, 164] })] },
    hipCircles: { dur: 2600, view: "front", linear: true, gen: t => {
      const a = t * TAU, c = Math.cos(a), s = Math.sin(a), px = 100 + 11 * c;
      return pose([100 - 4 * c, 40 + s], [100 - 3 * c, 58 + s], [px, 110 + 2 * s], [px - 30, 84], [px - 9, 106], [px + 30, 84], [px + 9, 106],
        [88 + 5 * c, 146], [84, 182], [112 + 5 * c, 146], [116, 182]);
    } },
    inchworm: { dur: 4400, times: [0.2, 0.25, 0.3, 0.25], poses: [stand(60),
      pose([108, 152], [96, 140], [58, 110], [100, 160], [104, 180], [100, 160], [104, 180], [59, 146], [60, 182], [59, 146], [60, 182]),
      shift(PL, 24, 0),
      pose([108, 152], [96, 140], [58, 110], [100, 160], [104, 180], [100, 160], [104, 180], [59, 146], [60, 182], [59, 146], [60, 182])] },
    boxerBounce: { dur: 440, poses: [GUARD, mod(shift(GUARD, 0, -8), { LF: [78, 176], RF: [122, 176] })] },
    jabCross: { dur: 1500, poses: [GUARD, JAB, GUARD, CROSS] },
    speedPunches: { dur: 460, poses: [JAB, CROSS] },
    hooks: { dur: 1600, poses: [GUARD,
      mod(GUARD, { N: [105, 64], H: [109, 47], RE: [128, 58], RH: [142, 60] }),
      GUARD,
      mod(GUARD, { N: [108, 64], H: [112, 48], P: [102, 114], LE: [126, 60], LH: [144, 62], LK: [92, 148], LF: [78, 180] })] },
    uppercuts: { dur: 1600, poses: [UPPER_DIP,
      mod(GUARD, { H: [107, 45], N: [103, 62], P: [100, 113], RE: [116, 72], RH: [126, 42] }),
      UPPER_DIP,
      mod(GUARD, { H: [109, 45], N: [105, 62], P: [101, 113], LE: [118, 74], LH: [130, 44] })] },
    bobWeave: { dur: 2000, view: "front", linear: true, gen: t => {
      const a = t * TAU, s = Math.sin(a), d = 22 * Math.cos(a) * Math.cos(a), nx = 100 + 12 * s, ny = 62 + d;
      return pose([100 + 17 * s, 44 + d], [nx, ny], [100 + 4 * s, 114 + d * 0.6], [nx - 18, ny + 24], [nx - 9, ny + 1], [nx + 18, ny + 24], [nx + 9, ny + 1],
        [84 - d * 0.3, 148 + d * 0.3], [80, 182], [116 + d * 0.3, 148 + d * 0.3], [120, 182]);
    } },
    benchPress: { dur: 2400, prop: "db", bench: true, poses: [BENCH, mod(BENCH, { LE: [68, 110], LH: [68, 86], RE: [68, 110], RH: [68, 86] })] },
    bentRow: { dur: 2000, prop: "db", poses: [HINGE, mod(HINGE, { LE: [108, 82], LH: [118, 104], RE: [108, 82], RH: [118, 104] })] },
    overheadPress: { dur: 2200, view: "front", prop: "db", poses: [
      mod(front(), { LE: [76, 84], LH: [78, 58], RE: [124, 84], RH: [122, 58] }),
      mod(front(), { LE: [82, 34], LH: [86, 10], RE: [118, 34], RH: [114, 10] })] },
    rdl: { dur: 2600, prop: "db", poses: [mod(stand(100), { LE: [102, 84], LH: [106, 108], RE: [102, 84], RH: [106, 108] }), HINGE] },
    curl: { dur: 2000, prop: "db", poses: [stand(100), mod(stand(100), { LH: [112, 62], RH: [112, 62] })] },
    tricepsExt: { dur: 2200, prop: "db1", poses: [
      mod(stand(100), { LE: [104, 32], LH: [84, 38], RE: [104, 32], RH: [84, 38] }),
      mod(stand(100), { LE: [104, 32], LH: [106, 8], RE: [104, 32], RH: [106, 8] })] },
    lateralRaise: { dur: 2200, view: "front", prop: "db", poses: [front(),
      mod(front(), { LE: [70, 62], LH: [46, 60], RE: [130, 62], RH: [154, 60] })] },
    /* ---- gym ---- */
    barbellSquat: { dur: 2800, prop: "bar", barAt: "N", poses: [
      mod(stand(100), { LE: [108, 76], LH: [104, 60], RE: [108, 76], RH: [104, 60] }),
      mod(SQ, { LE: [118, 112], LH: [112, 97], RE: [118, 112], RH: [112, 97] })] },
    barbellBench: { dur: 2600, prop: "bar", bench: true, poses: [BENCH, mod(BENCH, { LE: [68, 110], LH: [68, 86], RE: [68, 110], RH: [68, 86] })] },
    inclinePress: { dur: 2400, prop: "db", gear: "incline", poses: [INCL, mod(INCL, { LE: [72, 72], LH: [74, 48], RE: [72, 72], RH: [74, 48] })] },
    latPulldown: { dur: 2400, prop: "db", gear: "seat", poses: [
      mod(SEAT, { LE: [100, 56], LH: [106, 30], RE: [100, 56], RH: [106, 30] }),
      mod(SEAT, { H: [89, 64], N: [89, 82], LE: [98, 106], LH: [106, 80], RE: [98, 106], RH: [106, 80] })] },
    seatedRow: { dur: 2200, prop: "db", gear: "rowSeat", poses: [
      mod(ROW, { H: [92, 66], N: [90, 84] }),
      mod(ROW, { H: [82, 66], N: [82, 84], LE: [72, 110], LH: [98, 108], RE: [72, 110], RH: [98, 108] })] },
    pushdown: { dur: 1900, prop: "db", poses: [
      mod(stand(100), { H: [103, 40], LE: [104, 86], LH: [120, 68], RE: [104, 86], RH: [120, 68] }),
      mod(stand(100), { H: [103, 40], LE: [104, 86], LH: [108, 112], RE: [104, 86], RH: [108, 112] })] },
    hammerCurl: { dur: 2000, prop: "db1", poses: [stand(100), mod(stand(100), { LH: [112, 62], RH: [112, 62] })] },
    reverseFly: { dur: 2200, view: "front", prop: "db", poses: [
      pose([100, 62], [100, 78], [100, 118], [92, 98], [94, 120], [108, 98], [106, 120], [92, 150], [90, 182], [108, 150], [110, 182]),
      pose([100, 62], [100, 78], [100, 118], [72, 84], [46, 80], [128, 84], [154, 80], [92, 150], [90, 182], [108, 150], [110, 182])] },
    wristCurl: { dur: 1400, prop: "db", gear: "seat", poses: [
      mod(SEAT, { H: [100, 70], N: [96, 86], LE: [106, 122], LH: [130, 130], RE: [106, 122], RH: [130, 130] }),
      mod(SEAT, { H: [100, 70], N: [96, 86], LE: [106, 122], LH: [130, 114], RE: [106, 122], RH: [130, 114] })] },
    splitSquat: { dur: 2800, prop: "db", gear: "box", poses: [SPLIT,
      mod(SPLIT, { H: [94, 66], N: [94, 84], P: [90, 136], LE: [93, 110], LH: [95, 134], RE: [93, 110], RH: [95, 134], LK: [70, 166], RK: [122, 150] })] },
    legExtension: { dur: 2200, gear: "seat", poses: [
      mod(SEAT, { LE: [84, 110], LH: [92, 136], RE: [84, 110], RH: [92, 136], LF: [122, 178], RF: [122, 178] }),
      mod(SEAT, { LE: [84, 110], LH: [92, 136], RE: [84, 110], RH: [92, 136], LF: [168, 132], RF: [168, 132] })] },
    legCurl: { dur: 2200, bench: true, poses: [PRONE, mod(PRONE, { LF: [44, 102], RF: [44, 102] })] },
    legPress: { dur: 2600, gear: "sled", poses: [PRESS, mod(PRESS, { LK: [96, 125], LF: [132, 120], RK: [96, 125], RF: [132, 120] })] },
    hipThrust: { dur: 2400, prop: "bar", barAt: "P", gear: "thrust", poses: [THRUST,
      mod(THRUST, { H: [44, 126], P: [102, 134], LE: [80, 134], LH: [100, 128], RE: [80, 134], RH: [100, 128], LK: [136, 138], RK: [136, 138] })] },
    calfRaise: { dur: 1600, prop: "db", gear: "step", poses: [stand(100), mod(shift(stand(100), 0, -9), { LF: [100, 180], RF: [100, 180] })] },
    seatedCalf: { dur: 1600, prop: "db", gear: "seat", poses: [
      mod(SEAT, { LE: [100, 110], LH: [124, 128], RE: [100, 110], RH: [124, 128] }),
      mod(SEAT, { LE: [100, 106], LH: [124, 118], RE: [100, 106], RH: [124, 118], LK: [126, 126], RK: [126, 126], LF: [128, 178], RF: [128, 178] })] },
    hangingKnee: { dur: 2200, gear: "pullBar", poses: [HANG, mod(HANG, { P: [98, 104], LK: [130, 98], LF: [128, 132], RK: [130, 98], RF: [128, 132] })] }
  };

  const ease = t => 0.5 - 0.5 * Math.cos(Math.PI * t);

  function poseAt(anim, t) {
    t = ((t % 1) + 1) % 1;
    if (anim.gen) return anim.gen(t);
    const n = anim.poses.length, times = anim.times;
    let i = 0, local = 0;
    if (times) {
      let acc = 0;
      for (i = 0; i < n; i++) { if (t < acc + times[i] || i === n - 1) { local = (t - acc) / times[i]; break; } acc += times[i]; }
    } else { const x = t * n; i = Math.min(n - 1, Math.floor(x)); local = x - i; }
    const a = anim.poses[i], b = anim.poses[(i + 1) % n], k = ease(Math.min(1, Math.max(0, local)));
    return a.map((v, j) => v + (b[j] - v) * k);
  }

  const f = v => Math.round(v * 10) / 10;
  function markup(anim, p) {
    const pt = k => [p[J[k] * 2], p[J[k] * 2 + 1]];
    const [H, N, P, LE, LH, RE, RH, LK, LF, RK, RF] = ["H", "N", "P", "LE", "LH", "RE", "RH", "LK", "LF", "RK", "RF"].map(pt);
    const isFront = anim.view === "front", so = isFront ? 9 : 0, ho = isFront ? 6 : 0;
    const line = (pts, cls) => `<polyline class="${cls}" points="${pts.map(q => f(q[0]) + "," + f(q[1])).join(" ")}"/>`;
    const db = (h, cls) => `<g class="fig-prop ${cls || ""}"><line x1="${f(h[0] - 8)}" y1="${f(h[1])}" x2="${f(h[0] + 8)}" y2="${f(h[1])}"/></g>`;
    const shadowX = (LF[0] + RF[0] + P[0]) / 3, lift = Math.max(0, 182 - Math.max(LF[1], RF[1], LH[1], RH[1]));
    let s = `<ellipse class="fig-shadow" cx="${f(shadowX)}" cy="187" rx="${f(Math.max(16, 44 - lift))}" ry="4"/>`;
    if (anim.gear) s += `<g class="fig-bench">${GEAR[anim.gear]}</g>`;
    if (anim.bench) s += `<g class="fig-bench"><rect x="36" y="142" width="98" height="8" rx="3"/><line x1="48" y1="150" x2="48" y2="184"/><line x1="122" y1="150" x2="122" y2="184"/></g>`;
    const back = isFront ? "fig-limb" : "fig-limb fig-back";
    s += line([[N[0] - so, N[1]], LE, LH], back) + line([[P[0] - ho, P[1]], LK, LF], back);
    if (anim.prop === "db" && !isFront) s += db(LH, "fig-back");
    s += line([N, P], "fig-torso");
    if (isFront) s += line([[N[0] - so, N[1]], [N[0] + so, N[1]]], "fig-limb") + line([[P[0] - ho, P[1]], [P[0] + ho, P[1]]], "fig-limb");
    s += `<circle class="fig-head" cx="${f(H[0])}" cy="${f(H[1])}" r="11"/>`;
    s += line([[P[0] + ho, P[1]], RK, RF], "fig-limb") + line([[N[0] + so, N[1]], RE, RH], "fig-limb");
    if (anim.prop === "db") s += (isFront ? db(LH) : "") + db(RH);
    if (anim.prop === "bar") { const b = anim.barAt === "N" ? [N[0] - 6, N[1] + 2] : anim.barAt === "P" ? [P[0], P[1] - 8] : RH;
      s += `<g class="fig-plate"><circle cx="${f(b[0])}" cy="${f(b[1])}" r="15"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="3.5"/></g>`; }
    if (anim.prop === "db1") { const x = (LH[0] + RH[0]) / 2, y = (LH[1] + RH[1]) / 2; s += `<g class="fig-prop"><line x1="${f(x)}" y1="${f(y - 9)}" x2="${f(x)}" y2="${f(y + 9)}"/></g>`; }
    return s;
  }

  const NS = "http://www.w3.org/2000/svg";
  const get = key => ANIMS[key] || ANIMS.jog;

  /* static picture (used for list thumbnails) */
  function still(key, t) {
    const anim = get(key);
    return `<svg class="fig" viewBox="0 -12 200 204" aria-hidden="true">${markup(anim, poseAt(anim, t == null ? (anim.poses ? 1 / anim.poses.length : 0.15) : t))}</svg>`;
  }

  /* live animation inside `host`. Returns a small controller. */
  function mount(host, key, opt) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "fig"); svg.setAttribute("viewBox", "0 -12 200 204"); svg.setAttribute("aria-hidden", "true");
    host.textContent = ""; host.appendChild(svg);
    const gap = opt && opt.fps ? 1000 / opt.fps - 4 : 0;
    let anim = get(key), playing = true, raf = 0, t0 = performance.now(), held = 0, speed = 1, dead = false, visible = true, last = -1e9, io = null;
    const render = t => {
      const html = markup(anim, poseAt(anim, t));
      try { svg.innerHTML = html; } catch (e) { /* very old browsers */
        const d = new DOMParser().parseFromString(`<svg xmlns="${NS}">${html}</svg>`, "image/svg+xml").documentElement;
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        while (d.firstChild) svg.appendChild(document.importNode(d.firstChild, true)), d.removeChild(d.firstChild);
      }
    };
    const draw = now => {
      if (dead) return;
      if (playing) raf = requestAnimationFrame(draw);
      if (playing && (!visible || now - last < gap)) return;
      last = now;
      render(playing ? (now - t0) / (anim.dur / speed) : held);
    };
    const kick = () => { cancelAnimationFrame(raf); last = -1e9; raf = requestAnimationFrame(draw); };
    render(0.15);
    if (window.IntersectionObserver) { io = new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; }); io.observe(host); }
    kick();
    return {
      set(k) { if (get(k) !== anim) { anim = get(k); t0 = performance.now(); kick(); } },
      play() { if (!playing) { playing = true; t0 = performance.now() - held * (anim.dur / speed); kick(); } },
      pause() { if (playing) { held = ((performance.now() - t0) / (anim.dur / speed)) % 1; playing = false; kick(); } },
      speed(v) { if (v === speed) return; const now = performance.now(), t = (now - t0) / (anim.dur / speed); speed = v; t0 = now - t * (anim.dur / speed); },
      destroy() { dead = true; cancelAnimationFrame(raf); if (io) io.disconnect(); host.textContent = ""; }
    };
  }

  window.Figure = { mount, still, has: k => !!ANIMS[k], keys: () => Object.keys(ANIMS) };
})();
