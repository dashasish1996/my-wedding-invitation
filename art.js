/* ==========================================================================
   art.js — every illustration, drawn as inline SVG.
   No colours are hard-coded: fills and strokes read CSS custom properties,
   so a theme change re-skins the art without touching any geometry.
   ========================================================================== */

const svg = (viewBox, body, cls = "", extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="${cls}" aria-hidden="true" focusable="false" ${extra}>${body}</svg>`;

const f = (v) => `style="fill:var(${v})"`;
const s = (v, w = 1.2) => `style="fill:none;stroke:var(${v});stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"`;
const n = (x) => Math.round(x * 10) / 10;

/* ---------- small building blocks ---------- */
const leaf = (x, y, angle, len = 14, fill = "--leaf") =>
  `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)})" d="M0 0C${len * .25} ${-len * .38} ${len * .75} ${-len * .3} ${len} 0C${len * .75} ${len * .3} ${len * .25} ${len * .38} 0 0Z" ${f(fill)}/>`;

export function rose(x, y, r, fill = "--blush") {
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(r / 10 * 100) / 100})">
    <circle r="10" ${f(fill)}/>
    <path d="M-7 1C-6-7 5-9 7-2C8 5 0 8-4 4C-7 0-3-5 1-4C5-3 4 3 0 2C-2 1-1-2 1-1" ${s("--blush-deep", 1.1)}/>
    <path d="M-10 0C-9 9 5 12 9 4" ${s("--paper-hi", 1.3)}/>
  </g>`;
}

const spray = (x, y, k = 1, flip = 1) => `<g transform="translate(${x} ${y}) scale(${k * flip} ${k})">
  ${leaf(0, 0, -160, 30)}${leaf(0, 0, -20, 30)}${leaf(0, 0, 195, 24, "--leaf-soft")}${leaf(0, 0, -5, 24, "--leaf-soft")}
  ${leaf(0, 0, -115, 20, "--leaf-soft")}${leaf(0, 0, -60, 20)}
  ${rose(-13, 2, 8)}${rose(13, 3, 7, "--motif-tint")}${rose(0, -2, 12)}
</g>`;

/* ---------- dividers ---------- */
export const divider = () => svg("0 0 240 22",
  `<path d="M8 11H86M154 11H232" ${s("--accent-gold", .9)}/>
   <path d="M86 11C96 2 104 4 108 11C104 18 96 20 92 14M154 11C144 2 136 4 132 11C136 18 144 20 148 14" ${s("--accent-gold", 1)}/>
   <path d="M120 3L126 11L120 19L114 11Z" ${f("--accent-gold")}/>`, "divider");

export const floralRule = () => svg("0 0 320 44",
  `<path d="M6 24H112M208 24H314" ${s("--accent-gold", .9)}/>${spray(160, 24, .9)}`, "floral-rule");

/* ---------- emblem: lotus ---------- */
export const emblem = () => svg("0 0 80 52",
  `<g ${s("--accent-gold", 1.3)}>
    <path d="M40 6C50 16 50 30 40 40C30 30 30 16 40 6Z"/>
    <path d="M40 40C26 40 18 30 17 17C29 18 37 26 40 40C43 26 51 18 63 17C62 30 54 40 40 40"/>
    <path d="M40 40C24 46 10 40 4 29C15 26 28 30 40 40C52 30 65 26 76 29C70 40 56 46 40 40"/>
    <path d="M22 48H58"/></g>`, "emblem");

/* ---------- ogee arch caps (top; the bottom is the same, flipped in CSS) ---------- */
export const archCap = () => {
  const outer = "M6 100V74C6 62 16 58 30 58C52 58 54 40 78 34C100 29 112 40 138 30C166 20 176 18 200 3C224 18 234 20 262 30C288 40 300 29 322 34C346 40 348 58 370 58C384 58 394 62 394 74V100";
  const inner = "M14 100V76C14 68 21 66 32 66C58 66 62 47 82 42C104 37 116 48 142 37C168 27 182 24 200 13C218 24 232 27 258 37C284 48 296 37 318 42C338 47 342 66 368 66C379 66 386 68 386 76V100";
  return svg("0 0 400 100",
    `<path d="${outer}Z" ${f("--paper-card")}/>
     <path d="${outer}" ${s("--accent-gold", 1.2)} vector-effect="non-scaling-stroke"/>
     <path d="${inner}" ${s("--motif-tint", 2)} vector-effect="non-scaling-stroke"/>`, "arch-cap");
};

/* ---------- hanging floral tassels ---------- */
export function tassels() {
  const strand = (x, len, k) => {
    let beads = "";
    for (let y = 16; y < len; y += 11) beads += `<circle cx="${x}" cy="${y}" r="2.1" ${f(y % 22 > 10 ? "--blush" : "--accent-gold")}/>`;
    return `<g class="sway" style="transform-origin:${x}px 0;animation-delay:${-k}s">
      <path d="M${x} 0V${len}" ${s("--accent-gold", .7)}/>${beads}
      ${leaf(x, len + 4, 30, 14)}${leaf(x, len + 4, 150, 14)}${rose(x, len + 4, 9)}
      <path d="M${x - 8} ${len + 13}C${x - 8} ${len + 24} ${x + 8} ${len + 24} ${x + 8} ${len + 13}Z" ${f("--motif-tint")}/>
      <path d="M${x - 6} ${len + 21}v14M${x - 2} ${len + 23}v16M${x + 2} ${len + 23}v16M${x + 6} ${len + 21}v14" ${s("--accent-gold", 1)}/>
    </g>`;
  };
  return svg("0 0 400 170", [[28, 92], [78, 54], [130, 26], [270, 26], [322, 54], [372, 92]]
    .map(([x, l], i) => strand(x, l, i * .9)).join(""), "tassels");
}

/* ---------- courtyard ---------- */
const cypress = (x, base, h, w) => {
  const top = base - h;
  return `<path d="M${x} ${top}C${x + w * .5} ${top + h * .25} ${x + w} ${top + h * .65} ${x + w * .6} ${base - h * .08}C${x + w * .3} ${base} ${x - w * .3} ${base} ${x - w * .6} ${base - h * .08}C${x - w} ${top + h * .65} ${x - w * .5} ${top + h * .25} ${x} ${top}Z" ${f("--leaf")}/>
  <path d="M${x} ${top + 14}C${x - w * .3} ${top + h * .4} ${x + w * .25} ${top + h * .6} ${x - w * .15} ${base - 14}" ${s("--leaf-soft", 2)}/>`;
};
const topiary = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" ${f("--leaf")}/><circle cx="${x - r * .28}" cy="${y - r * .28}" r="${r * .5}" ${f("--leaf-soft")}/>`;
const urn = (x, y) => `<g transform="translate(${x} ${y})">
  <path d="M-20 0H20C19 12 12 19 5 21V27H13V33H-13V27H-5V21C-12 19-19 12-20 0Z" ${f("--stone")}/>
  <path d="M-20 0H20M-13 33H13M-15 7C-5 13 5 13 15 7" ${s("--accent-gold", 1)}/>
  ${spray(0, -8, .95)}${rose(-7, -18, 8)}${rose(9, -17, 7, "--motif-tint")}${rose(1, -28, 7)}
</g>`;

function balustrade(x0, x1, y) {
  let posts = "";
  for (let x = x0 + 10; x < x1 - 4; x += 17) {
    posts += `<path d="M${x - 3} ${y + 8}C${x - 3} ${y + 16} ${x - 7} ${y + 22} ${x - 5} ${y + 30}C${x - 4} ${y + 34} ${x - 3} ${y + 36} ${x - 3} ${y + 40}H${x + 3}C${x + 3} ${y + 36} ${x + 4} ${y + 34} ${x + 5} ${y + 30}C${x + 7} ${y + 22} ${x + 3} ${y + 16} ${x + 3} ${y + 8}Z" ${f("--stone")} />`;
  }
  return `${posts}<rect x="${x0}" y="${y}" width="${x1 - x0}" height="9" rx="2" ${f("--stone")}/>
    <rect x="${x0}" y="${y + 39}" width="${x1 - x0}" height="10" rx="2" ${f("--stone")}/>
    <path d="M${x0} ${y + 9}H${x1}M${x0} ${y + 39}H${x1}" ${s("--stone-shade", 2)}/>
    <path d="M${x0} ${y}H${x1}" ${s("--accent-gold", .8)}/>`;
}

const fountain = (x, y) => `<g transform="translate(${x} ${y})">
  <ellipse cy="66" rx="82" ry="17" ${f("--stone-shade")}/><ellipse cy="60" rx="82" ry="17" ${f("--stone")}/>
  <ellipse cy="59" rx="70" ry="11" ${f("--water")}/>
  <path d="M-9 58C-4 40-4 32-8 24H8C4 32 4 40 9 58Z" ${f("--stone")}/>
  <path d="M-42 14C-38 28 38 28 42 14Z" ${f("--stone")}/><ellipse cy="14" rx="42" ry="6" ${f("--water")}/>
  <path d="M-5 14C-2 2-2-6-5-12H5C2-6 2 2 5 14Z" ${f("--stone")}/>
  <path d="M-23-14C-20-4 20-4 23-14Z" ${f("--stone")}/><ellipse cy="-14" rx="23" ry="4" ${f("--water")}/>
  <path d="M0-15V-34" ${s("--stone-shade", 4)}/><circle cy="-36" r="4" ${f("--accent-gold")}/>
  <g class="water-lines" ${s("--water", 1.6)}>
    <path d="M0-36C-14-42-20-30-20-16M0-36C14-42 20-30 20-16"/>
    <path d="M-23-13C-36-12-40 0-39 12M23-13C36-12 40 0 39 12"/>
    <path d="M-42 15C-55 18-58 36-57 56M42 15C55 18 58 36 57 56"/>
  </g>
  <path d="M-82 60C-60 82 60 82 82 60M-42 14C-30 24 30 24 42 14" ${s("--accent-gold", 1)}/>
</g>`;

/* The garden scene used in the hero and the finale. */
export function courtyard(cls = "courtyard") {
  /* extra garden either side of the central 400 units, seen on wide screens */
  let wings = "";
  for (const dir of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const x = 200 + dir * (265 + k * 150);
      wings += `${cypress(x, 270, 150 - (k % 2) * 35, 18)}${balustrade(x - 85, x + 85, 222)}${urn(x + dir * 62, 190)}${topiary(x - 34, 262, 13)}${spray(x, 326, 1.3)}`;
    }
  }
  let petals = "";
  for (let i = 0; i < 46; i++) {
    const x = (i * 97) % 400, y = 292 + ((i * 53) % 68);
    petals += `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="1.7" transform="rotate(${(i * 41) % 180} ${x} ${y})" ${f(i % 3 ? "--blush" : "--blush-deep")} opacity=".7"/>`;
  }
  return svg("-800 0 2000 360",
    `<path d="M-800 236C-620 190 -420 230 -300 210S-100 200 -10 236V300H-800ZM410 196C520 190 640 230 800 214S1060 196 1200 228V300H410Z" ${f("--leaf-mist")}/>
     <path d="M-10 236C60 196 120 222 200 205C290 188 340 214 410 196V300H-10Z" ${f("--leaf-mist")}/>
     ${cypress(34, 270, 170, 20)}${cypress(70, 268, 122, 16)}${cypress(366, 270, 170, 20)}${cypress(330, 268, 122, 16)}
     <rect x="-800" y="262" width="2000" height="110" ${f("--path")}/>
     <path d="M168 262L60 360H340L232 262Z" ${f("--paper-hi")} opacity=".55"/>
     ${wings}
     ${balustrade(-6, 108, 222)}${balustrade(292, 406, 222)}
     ${topiary(120, 258, 15)}${topiary(280, 258, 15)}${topiary(143, 267, 9)}${topiary(257, 267, 9)}
     ${fountain(200, 250)}
     ${urn(104, 190)}${urn(296, 190)}
     ${spray(22, 312, 1.5)}${spray(378, 312, 1.5, -1)}${spray(62, 340, 1.2)}${spray(338, 340, 1.2, -1)}
     ${petals}`, cls, `preserveAspectRatio="xMidYMax slice"`);
}

/* ---------- silk ---------- */
let gid = 0;
const silkGradient = (id, folds) => {
  let stops = "";
  for (let i = 0; i < folds; i++) {
    const at = i / folds, w = 1 / folds;
    stops += `<stop offset="${at}" style="stop-color:var(--silk-shade)"/>
      <stop offset="${at + w * .42}" style="stop-color:var(--silk-hi)"/>
      <stop offset="${at + w * .7}" style="stop-color:var(--silk)"/>`;
  }
  return `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">${stops}<stop offset="1" style="stop-color:var(--silk-shade)"/></linearGradient>`;
};

/* One closed curtain panel with a soft wavy inner edge (mirrored in CSS). */
export function curtainPanel() {
  const id = `silk${++gid}`;
  return svg("0 0 220 800",
    `<defs>${silkGradient(id, innerWidth > 900 ? 8 : 4)}</defs>
     <path d="M0 0H216C204 130 222 250 208 390C196 520 224 660 210 800H0Z" fill="url(#${id})"/>
     <path d="M216 0C204 130 222 250 208 390C196 520 224 660 210 800" ${s("--accent-gold", 1.5)} vector-effect="non-scaling-stroke"/>`,
    "panel", `preserveAspectRatio="none"`);
}

/* Scalloped pelmet across the top. */
export function valance() {
  const id = `silk${++gid}`;
  const swag = `<path d="M0 0H400V44C380 80 310 84 266 46C240 88 160 88 134 46C90 84 20 80 0 44Z" fill="url(#${id})"/>
     <path d="M0 44C20 80 90 84 134 46C160 88 240 88 266 46C310 84 380 80 400 44" ${s("--accent-gold", 1.4)}/>
     <path d="M0 24C30 54 92 58 134 28C166 62 234 62 266 28C308 58 370 54 400 24" ${s("--silk-shade", 3)}/>
     ${rose(134, 45, 9)}${rose(266, 45, 9)}`;
  const repeats = [0, 1, 2, 3, 4, 5, 6].map((k) => `<g transform="translate(${k * 400} 0)">${swag}</g>`).join("");
  return svg("0 0 2800 96", `<defs>${silkGradient(id, 9)}</defs>${repeats}`, "valance", `preserveAspectRatio="xMidYMin slice"`);
}

/* Tied-back side drape for the hero (mirrored in CSS for the right side). */
export function sideDrape() {
  const id = `silk${++gid}`;
  return svg("0 0 90 980",
    `<defs>${silkGradient(id, 3)}</defs>
     <path d="M0 0H86C78 110 50 210 20 268C46 320 56 420 50 560C44 720 38 860 34 980H0Z" fill="url(#${id})"/>
     <path d="M86 0C78 110 50 210 20 268C46 320 56 420 50 560C44 720 38 860 34 980" ${s("--accent-gold", 1.2)}/>
     <path d="M60 0C52 100 34 200 12 262M32 0C30 110 18 200 6 260M14 282C28 340 34 430 30 560C26 720 22 860 20 980" ${s("--silk-shade", 2)}/>
     <path d="M0 262C8 270 18 272 25 266" ${s("--accent-gold", 5)}/>${rose(20, 267, 9)}`, "drape", `preserveAspectRatio="xMinYMin meet"`);
}

/* ---------- embossed door (left half; the right is mirrored in CSS) ---------- */
export function door() {
  const branch = (x, y, angle, len) => {
    let out = `<path d="M0 0C${len * .3} -8 ${len * .65} 6 ${len} -3" style="fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round"/>`;
    for (let i = 1; i <= 6; i++) {
      const px = (len * i) / 7, size = 25 - i * 1.6;
      for (const side of [-1, 1]) {
        out += `<path transform="translate(${n(px)} ${side * 1}) rotate(${side * 40})" d="M0 0C${size * .3} ${-size * .34} ${size * .8} ${-size * .26} ${size} 0C${size * .8} ${size * .26} ${size * .3} ${size * .34} 0 0Z" fill="currentColor"/>`;
      }
    }
    out += `<circle cx="${len + 5}" cy="-4" r="4" fill="currentColor"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${angle})">${out}</g>`;
  };
  /* width of one door in drawing units (800 = full height) */
  const w = Math.max(200, Math.round((800 * innerWidth) / 2 / innerHeight));
  const extra = [];
  for (let x = 190; x < w - 150; x += 170) extra.push(branch(x, 0, 74, 84), branch(x + 60, 800, -78, 90));
  const art = [
    branch(2, 40, 34, 140), branch(30, -4, 76, 110), branch(-6, 250, -28, 112), branch(-6, 330, 18, 96),
    branch(8, 812, -40, 150), branch(56, 806, -84, 118), branch(-6, 610, 24, 104), branch(w - 40, 6, 118, 76), branch(w - 32, 796, -122, 80), ...extra,
  ].join("");
  const frame = `M${w} 18H150C150 44 126 40 120 56C112 76 84 56 70 76C58 92 34 76 28 96C22 110 18 116 18 134V666C18 684 22 690 28 704C34 724 58 708 70 724C84 744 112 724 120 744C126 760 150 756 150 782H${w}`;
  return svg(`0 0 ${w} 800`,
    `<g class="emboss emboss-dark" transform="translate(2.5 3.5)">${art}</g>
     <g class="emboss emboss-light" transform="translate(-1.5 -2)">${art}</g>
     <g class="emboss emboss-face">${art}</g>
     <path d="${frame}" style="fill:none;stroke:var(--door-shade);stroke-width:7" transform="translate(2 3)"/>
     <path d="${frame}" style="fill:none;stroke:var(--door-hi);stroke-width:5"/>
     <path d="${frame}" ${s("--accent-gold", 1.2)}/>`,
    "door-art", `preserveAspectRatio="xMinYMid slice"`);
}

/* Medallion on the closed doors (cut in half by the two door panels). */
export function medallion() {
  const shape = "M150 6C176 30 214 18 232 36C244 50 270 42 274 64C276 80 296 80 296 95C296 110 276 110 274 126C270 148 244 140 232 154C214 172 176 160 150 184C124 160 86 172 68 154C56 140 30 148 26 126C24 110 4 110 4 95C4 80 24 80 26 64C30 42 56 50 68 36C86 18 124 30 150 6Z";
  return svg("0 0 300 190",
    `<path d="${shape}" transform="translate(0 4)" ${f("--door-shade")}/>
     <path d="${shape}" ${f("--paper-card")}/><path d="${shape}" ${s("--accent-gold", 1.3)}/>
     <path d="${shape}" transform="translate(150 95) scale(.9 .86) translate(-150 -95)" ${s("--motif-tint", 2)}/>
     ${[[112, 42, -20], [188, 42, -160], [112, 148, 20], [188, 148, 160]].map(([x, y, a]) => leaf(x, y, a, 18, "--leaf-soft")).join("")}
     ${rose(150, 40, 10)}${rose(150, 150, 8)}`, "medallion-art");
}

/* ---------- event motifs ---------- */
const plate = (inner) => svg("0 0 200 150",
  `<path d="M100 8C132 8 138 30 160 32C186 36 194 64 184 82C200 112 172 138 144 132C128 150 72 150 56 132C28 138 0 112 16 82C6 64 14 36 40 32C62 30 68 8 100 8Z" ${f("--motif-tint")} opacity=".32"/>
   <ellipse cx="100" cy="122" rx="72" ry="13" ${f("--accent-gold")} opacity=".45"/><ellipse cx="100" cy="118" rx="72" ry="13" ${f("--paper-hi")}/>
   <ellipse cx="100" cy="118" rx="72" ry="13" ${s("--accent-gold", 1.4)}/>${inner}`, "motif");

const marigold = (x, y, r) => {
  let p = "";
  for (let i = 0; i < 10; i++) p += `<circle cx="${n(x + Math.cos(i * .628) * r * .7)}" cy="${n(y + Math.sin(i * .628) * r * .7)}" r="${n(r * .36)}" ${f("--motif-tint")}/>`;
  return `${p}<circle cx="${x}" cy="${y}" r="${r * .65}" ${f("--accent-gold")} opacity=".75"/>`;
};
const bowl = (x, y, w, content) => `<path d="M${x - w} ${y}C${x - w} ${y + w * .9} ${x + w} ${y + w * .9} ${x + w} ${y}Z" ${f("--accent-gold")}/>
  <ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * .24}" ${f(content)}/><ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * .24}" ${s("--accent-gold", 1.5)}/>
  <path d="M${x - w * .7} ${y + w * .28}C${x - w * .2} ${y + w * .45} ${x + w * .2} ${y + w * .45} ${x + w * .7} ${y + w * .28}" ${s("--paper-hi", 1.5)}/>`;

export const motifs = {
  haldi: () => plate(`
    ${leaf(58, 100, 195, 34)}${leaf(146, 100, -15, 34)}
    ${bowl(92, 76, 36, "--motif-tint")}<path d="M68 74C78 58 106 58 116 74Z" ${f("--motif-tint")}/>
    ${bowl(142, 98, 20, "--motif-tint")}
    ${marigold(54, 108, 15)}${marigold(77, 115, 10)}${rose(120, 115, 10)}
    <path d="M106 62L134 30" ${s("--accent-gold", 4)}/><circle cx="135" cy="28" r="7" ${f("--accent-gold")}/>`),
  mehndi: () => plate(`
    ${leaf(64, 92, 205, 38)}${leaf(140, 96, -25, 38)}
    ${bowl(80, 82, 34, "--leaf")}
    <path d="M106 108L164 34C174 34 180 42 176 50Z" ${f("--leaf-soft")}/><path d="M106 108L164 34C174 34 180 42 176 50Z" ${s("--accent-gold", 1.4)}/>
    <path d="M129 79L152 69M140 65L162 55M151 51L171 43" ${s("--accent-gold", 1.6)}/>
    ${rose(52, 110, 12)}${rose(78, 117, 9)}${rose(148, 110, 10)}`),
  sangeet: () => plate(`
    <g transform="rotate(-10 92 86)"><path d="M58 62C46 74 46 98 58 110L126 110C138 98 138 74 126 62Z" ${f("--motif-tint")}/>
      <ellipse cx="58" cy="86" rx="9" ry="24" ${f("--paper-hi")}/><ellipse cx="58" cy="86" rx="9" ry="24" ${s("--accent-gold", 2.4)}/>
      <ellipse cx="126" cy="86" rx="9" ry="24" ${f("--accent-gold")}/>
      <path d="M64 64L82 108L100 64L118 108" ${s("--accent-gold", 1.6)}/></g>
    <g ${s("--accent-gold", 3)}><path d="M150 72V34L174 28V64"/></g>
    <ellipse cx="144" cy="73" rx="8" ry="6" ${f("--accent-gold")}/><ellipse cx="168" cy="65" rx="8" ry="6" ${f("--accent-gold")}/>
    ${marigold(52, 115, 10)}${rose(142, 112, 11)}${rose(164, 116, 8)}`),
  wedding: () => plate(`
    <path d="M52 116V58M148 116V58M70 112V66M130 112V66" ${s("--accent-gold", 4)}/>
    <path d="M42 58C62 56 78 44 100 18C122 44 138 56 158 58Z" ${f("--motif-tint")}/>
    <path d="M42 58C62 56 78 44 100 18C122 44 138 56 158 58Z" ${s("--accent-gold", 1.6)}/>
    <path d="M46 58C50 68 60 68 64 58C68 68 78 68 82 58C86 68 96 68 100 58C104 68 114 68 118 58C122 68 132 68 136 58C140 68 150 68 154 58" ${s("--accent-gold", 1.3)}/>
    <circle cx="100" cy="14" r="5" ${f("--accent-gold")}/>
    <path d="M100 110C84 108 84 92 96 82C96 92 104 92 102 74C118 86 118 108 100 110Z" ${f("--accent-gold")}/>
    <path d="M101 108C94 106 94 98 101 92C108 98 108 106 101 108Z" ${f("--motif-tint")}/>
    <path d="M82 112H118" ${s("--blush-deep", 7)}/>
    ${rose(52, 58, 9)}${rose(148, 58, 9)}${rose(52, 117, 10)}${rose(148, 117, 10)}`),
  reception: () => plate(`
    <path d="M100 8V30M70 46C70 62 130 62 130 46M52 40C52 76 148 76 148 40" ${s("--accent-gold", 1.8)}/>
    ${[52, 70, 100, 130, 148].map((x, i) => `<path d="M${x} ${[40, 46, 30, 46, 40][i] - 2}v-12" ${s("--accent-gold", 3)}/><circle cx="${x}" cy="${[40, 46, 30, 46, 40][i] - 19}" r="4" ${f("--motif-tint")}/>`).join("")}
    ${[62, 86, 100, 114, 138].map((x, i) => `<path d="M${x} ${[62, 68, 70, 68, 62][i]}l4 8-4 6-4-6z" ${f("--accent-gold")}/>`).join("")}
    ${leaf(96, 110, 190, 44)}${leaf(104, 110, -10, 44)}
    ${rose(74, 110, 13)}${rose(126, 110, 13)}${rose(100, 104, 18)}`),
};

/* ---------- countdown crest ---------- */
export const crest = () => svg("0 0 360 60",
  `<path d="M12 52C60 52 90 24 140 30M348 52C300 52 270 24 220 30" ${s("--accent-gold", 1.2)}/>
   ${spray(180, 34, 1.15)}${spray(28, 50, .6)}${spray(332, 50, .6, -1)}`, "crest");

/* ---------- gallery frame + placeholder pictures ---------- */
const FRAME = "M150 6C168 30 206 14 224 34C244 30 270 28 274 56C292 66 280 90 294 104V276C280 290 292 314 274 324C270 352 244 350 224 346C206 366 168 350 150 374C132 350 94 366 76 346C56 350 30 352 26 324C8 314 20 290 6 276V104C20 90 8 66 26 56C30 28 56 30 76 34C94 14 132 30 150 6Z";

/* CSS clip-path so photos sit exactly inside the scalloped frame. */
export const frameClip = () => svg("0 0 300 380",
  `<defs><clipPath id="scallop" clipPathUnits="objectBoundingBox"><path transform="scale(${1 / 300} ${1 / 380})" d="${FRAME}"/></clipPath></defs>`,
  "clip-defs");

export function scallopFrame() {
  return svg("0 0 300 380",
    `<path d="${FRAME}" ${s("--frame", 13)}/><path d="${FRAME}" ${s("--accent-gold", 1.6)}/>
     <path d="${FRAME}" transform="translate(150 190) scale(.945 .956) translate(-150 -190)" ${s("--accent-gold", 1.2)}/>
     <path d="${FRAME}" transform="translate(150 190) scale(.972 .978) translate(-150 -190)" style="fill:none;stroke:var(--paper-hi);stroke-width:3;stroke-dasharray:0 9;stroke-linecap:round"/>
     ${rose(150, 9, 10)}${rose(150, 371, 10)}`, "scallop-frame");
}

export function momentArt(i) {
  const cx = 150;
  const scenes = [
    `${cypress(52, 330, 190, 24)}${cypress(250, 330, 160, 22)}`,
    `<circle cx="212" cy="96" r="36" ${f("--paper-hi")}/><path d="M0 250C80 232 190 268 300 242V380H0Z" ${f("--water")}/>`,
    `<path d="M55 330V170C55 100 100 90 150 58C200 90 245 100 245 170V330" ${s("--stone-shade", 16)}/>`,
    `${spray(62, 80, 1.6)}${spray(238, 80, 1.6, -1)}`,
  ];
  return svg("0 0 300 380",
    `<rect width="300" height="380" ${f("--sky")}/>${scenes[i % scenes.length]}
     <rect y="304" width="300" height="76" ${f("--path")}/>
     <circle cx="${cx - 24}" cy="178" r="19" ${f("--accent-secondary")}/>
     <path d="M${cx - 62} 330C${cx - 56} 250 ${cx - 50} 202 ${cx - 24} 200C${cx + 2} 202 ${cx + 6} 260 ${cx} 330Z" ${f("--accent-secondary")}/>
     <circle cx="${cx + 24}" cy="191" r="17" ${f("--blush-deep")}/>
     <path d="M${cx + 24} 211C${cx + 44} 214 ${cx + 46} 270 ${cx + 72} 330H${cx - 12}C${cx + 4} 270 ${cx} 214 ${cx + 24} 211Z" ${f("--blush-deep")}/>
     ${spray(48, 340, 1.3)}${spray(252, 340, 1.3, -1)}`, "moment-art", `preserveAspectRatio="xMidYMid slice"`);
}

/* ---------- butterfly + icons ---------- */
export const butterfly = () => svg("0 0 40 32",
  `<g class="wings"><path d="M20 16C10-4-2 4 4 14C6 18 12 18 20 16C8 18 6 30 14 29C18 28 20 22 20 16ZM20 16C30-4 42 4 36 14C34 18 28 18 20 16C32 18 34 30 26 29C22 28 20 22 20 16Z" ${f("--blush-deep")}/></g>
   <path d="M20 9V25M20 10L16 4M20 10L24 4" ${s("--ink-primary", 1.1)}/>`, "butterfly");

const icon = (d) => svg("0 0 24 24", `<path d="${d}" style="fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"/>`, "icon");
export const icons = {
  music: () => icon("M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"),
  mute: () => icon("M9 18V9m0-4 11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM3 3l18 18"),
  pin: () => icon("M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.800 12 21 12 21Zm0-9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z"),
  clock: () => icon("M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3 2"),
  calendar: () => icon("M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"),
  prev: () => icon("M15 5l-7 7 7 7"),
  next: () => icon("M9 5l7 7-7 7"),
};
