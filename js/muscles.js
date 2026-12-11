/* Muscle map: a front and back body diagram with the worked muscles lit up.
   MuscleMap.svg(["Quads","Glutes"]) -> HTML. The first muscle listed is the primary one. */
(function () {
  "use strict";

  /* muscle name (as used in data.js) -> regions on the diagram */
  const MAP = {
    "Quads": ["quad"], "Hamstrings": ["ham"], "Glutes": ["glute"], "Calves": ["calfF", "calfB"], "Legs": ["quad", "ham", "glute", "calfF", "calfB"],
    "Hip flexors": ["hip"], "Inner thighs": ["hip"], "Hips": ["hip", "glute"],
    "Core": ["abs", "obl"], "Obliques": ["obl"], "Lower back": ["lowback"],
    "Chest": ["chestU", "chestL"], "Upper chest": ["chestU"],
    "Shoulders": ["deltF", "deltB"], "Front shoulders": ["deltF"], "Side shoulders": ["deltF", "deltB"], "Rear shoulders": ["deltB"],
    "Lats": ["lat"], "Upper back": ["trap"], "Upper traps": ["trap"],
    "Biceps": ["bi"], "Triceps": ["tri"], "Forearms": ["foreF", "foreB"], "Grip": ["foreF", "foreB"]
  };

  const pair = (cx, cy, rx, ry, rot) => [cx, 120 - cx].map((x, i) =>
    `<ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${i ? -rot : rot} ${x} ${cy})"` : ""}/>`).join("");
  const mirror = pts => pts.map(p => [120 - p[0], p[1]]);
  const poly = pts => `<polygon points="${pts.map(p => p.join(",")).join(" ")}"/>`;

  const FRONT = {
    deltF: pair(32, 48, 8, 8),
    chestU: pair(50, 49, 10, 5),
    chestL: pair(50, 58, 10, 6),
    bi: pair(26, 70, 5, 12, 8),
    foreF: pair(19, 102, 4, 13, 10),
    abs: `<rect x="51" y="67" width="18" height="36" rx="6"/>`,
    obl: pair(44, 86, 4, 14, -6),
    hip: pair(52, 113, 6, 6),
    quad: pair(48, 142, 10, 23, 3),
    calfF: pair(47, 190, 6, 15)
  };
  const lat = [[41, 58], [57, 66], [57, 98], [46, 92]];
  const BACK = {
    deltB: pair(32, 48, 8, 8),
    trap: poly([[60, 30], [45, 44], [60, 70], [75, 44]]),
    lat: poly(lat) + poly(mirror(lat)),
    lowback: `<rect x="52" y="92" width="16" height="16" rx="5"/>`,
    tri: pair(26, 70, 5, 12, 8),
    foreB: pair(19, 102, 4, 13, 10),
    glute: pair(50, 118, 10, 10),
    ham: pair(48, 148, 9, 19, 3),
    calfB: pair(47, 188, 7, 15)
  };
  const BODY = `<g class="mm-body"><circle cx="60" cy="16" r="11"/><rect x="55" y="24" width="10" height="12" rx="4"/>
    <polygon points="40,40 80,40 85,50 77,104 81,124 39,124 43,104 35,50"/>
    <polyline points="30,48 24,82 16,118"/><polyline points="90,48 96,82 104,118"/>
    <polyline class="leg" points="49,124 48,168 47,208"/><polyline class="leg" points="71,124 72,168 73,208"/></g>`;

  function view(regions, level, label) {
    const parts = Object.keys(regions).map(k => `<g class="mm-m${level[k] ? " on" + level[k] : ""}">${regions[k]}</g>`).join("");
    return `<figure class="mm-view"><svg viewBox="0 0 120 220" aria-hidden="true">${BODY}${parts}</svg><figcaption>${label}</figcaption></figure>`;
  }

  function svg(muscles) {
    const level = {};
    (muscles || []).forEach((m, i) => (MAP[m] || []).forEach(r => { level[r] = Math.min(level[r] || 2, i === 0 ? 1 : 2); }));
    return `<div class="mm">${view(FRONT, level, "Front")}${view(BACK, level, "Back")}
      <div class="mm-key"><span><i class="k1"></i>Main muscle</span><span><i class="k2"></i>Also working</span></div></div>`;
  }

  window.MuscleMap = { svg, has: m => !!MAP[m] };
})();
