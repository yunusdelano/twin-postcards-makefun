// Twin Postcards artwork: every picture is hand-drawn SVG generated in code.
// drawBackdrop() paints the layered landscape (sky, sun/moon, clouds, far
// islands, sea or fields, shore) and drawObject() paints one of 36 object
// types. Both panels call these with the same seed, so backdrops match
// exactly and only mutated objects differ.

const INK = 'rgba(43,32,24,0.28)';

function lcg(seed) {
  let a = (seed >>> 0) || 12345;
  return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
}

function cloud(x, y, s, fill, op = 0.92) {
  return `<g fill="${fill}" opacity="${op}"><ellipse cx="${x}" cy="${y}" rx="${34 * s}" ry="${13 * s}"/><ellipse cx="${x - 22 * s}" cy="${y + 4 * s}" rx="${22 * s}" ry="${10 * s}"/><ellipse cx="${x + 24 * s}" cy="${y + 5 * s}" rx="${24 * s}" ry="${10 * s}"/></g>`;
}

function waves(rng, y0, color, n = 26) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = 14 + rng() * 612, y = y0 + rng() * 118, w = 16 + rng() * 30;
    out += `<path d="M${x} ${y} q${w / 2} ${-5 - rng() * 4} ${w} 0" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" opacity="${0.35 + rng() * 0.4}"/>`;
  }
  return out;
}

function kindExtras(kind, theme, rng) {
  const a = theme.accent;
  if (kind === 'volcano') return `<path d="M196 300 L320 108 L444 300 Z" fill="#6b5a6e"/><path d="M288 160 L320 108 L352 160 L336 148 L320 162 L304 148 Z" fill="#f4ead8"/><path d="M312 132 q8 40 -4 74" stroke="#e4572e" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.85"/>`;
  if (kind === 'waterfall') return `<path d="M0 480 L0 190 L150 150 L210 300 L170 480 Z" fill="#55755c"/><path d="M640 480 L640 180 L500 140 L440 310 L480 480 Z" fill="#4c6b52"/><path d="M286 150 L354 150 L368 400 L272 400 Z" fill="#bfe6f2" opacity="0.92"/><path d="M302 150 L312 400 M330 150 L336 400" stroke="#ffffff" stroke-width="5" opacity="0.7"/><ellipse cx="320" cy="408" rx="86" ry="17" fill="#dff4fa" opacity="0.85"/>`;
  if (kind === 'terraces') {
    let out = '';
    for (let i = 0; i < 5; i++) out += `<path d="M0 ${300 + i * 38} Q320 ${272 + i * 38} 640 ${300 + i * 38} L640 ${338 + i * 38} Q320 ${310 + i * 38} 0 ${338 + i * 38} Z" fill="${i % 2 ? '#79b657' : '#8fc97a'}" opacity="0.95"/>`;
    return out;
  }
  if (kind === 'railway') return `<path d="M0 436 L640 404 L640 480 L0 480 Z" fill="#8a7355"/><path d="M0 444 L640 412 M0 462 L640 430" stroke="#4a3a28" stroke-width="4"/>${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 42} ${448 - i * 2} l6 20" stroke="#6b5136" stroke-width="6"/>`).join('')}`;
  if (kind === 'pier') return `<path d="M40 480 L250 336 L390 336 L600 480 Z" fill="#5a4632"/>${Array.from({ length: 7 }, (_, i) => `<path d="M${86 + i * 8} ${452 - i * 17} L${554 - i * 8} ${452 - i * 17}" stroke="#3e2f20" stroke-width="4"/>`).join('')}<path d="M250 336 L40 480 M390 336 L600 480" stroke="#2e2115" stroke-width="6"/>`;
  if (kind === 'town' || kind === 'bazaar') {
    let out = '';
    const cols = ['#e8b4a0', '#f2d5a0', '#a8c8b8', '#d8a8b8', '#b8c8e0', '#f0c8a8'];
    for (let i = 0; i < 7; i++) {
      const x = i * 94 - 8, h = 96 + ((i * 37) % 70);
      out += `<rect x="${x}" y="${318 - h}" width="86" height="${h + 40}" fill="${cols[i % cols.length]}"/><path d="M${x - 4} ${318 - h} L${x + 43} ${282 - h} L${x + 90} ${318 - h} Z" fill="${a}"/>`;
      for (let wnd = 0; wnd < 4; wnd++) out += `<rect x="${x + 12 + (wnd % 2) * 38}" y="${336 - h + Math.floor(wnd / 2) * 42}" width="20" height="26" rx="3" fill="${theme.night ? '#ffd166' : '#5a7a8c'}" opacity="0.9"/>`;
    }
    return out;
  }
  if (kind === 'reef') {
    let out = '';
    for (let i = 0; i < 14; i++) {
      const x = 20 + rng() * 600, y = 392 + rng() * 70, c = ['#e85d75', '#f2a65a', '#9b5de5', '#ef476f'][i % 4];
      out += `<path d="M${x} ${y} v-22 M${x} ${y - 12} l-12 -12 M${x} ${y - 16} l13 -13" stroke="${c}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
    }
    return out;
  }
  if (kind === 'flats') return `<ellipse cx="320" cy="404" rx="300" ry="52" fill="#ffffff" opacity="0.55"/><path d="M0 380 Q320 356 640 380" stroke="#ffffff" stroke-width="4" fill="none" opacity="0.8"/>`;
  if (kind === 'temple') return `<path d="M170 356 L470 356 L510 480 L130 480 Z" fill="#9a8a72"/>${Array.from({ length: 5 }, (_, i) => `<path d="M${196 - i * 14} ${380 + i * 22} L${444 + i * 14} ${380 + i * 22}" stroke="#77694f" stroke-width="5"/>`).join('')}`;
  if (kind === 'cliff') return `<path d="M0 480 L0 300 L170 252 L300 356 L250 480 Z" fill="#8a7a68"/><path d="M640 480 L640 330 L520 300 L450 400 L500 480 Z" fill="#7a6a58"/>`;
  if (kind === 'garden' || kind === 'meadow') {
    let out = '';
    for (let i = 0; i < 42; i++) {
      const x = rng() * 640, y = 356 + rng() * 112;
      out += `<circle cx="${x}" cy="${y}" r="${2.6 + rng() * 2.4}" fill="${['#ffffff', '#ffd166', '#ef8fb5', '#f4a261'][i % 4]}" opacity="0.9"/>`;
    }
    return out;
  }
  return '';
}

export function drawBackdrop(theme, seed, uid) {
  const rng = lcg(typeof seed === 'number' ? seed * 7919 + 13 : 4242);
  const [sx, sy] = theme.sun;
  let stars = '';
  if (theme.night) {
    for (let i = 0; i < 70; i++) stars += `<circle cx="${rng() * 640}" cy="${rng() * 250}" r="${0.9 + rng() * 1.7}" fill="#ffffff" opacity="${0.4 + rng() * 0.6}"/>`;
  }
  const clouds = theme.night
    ? cloud(150, 84, 1.1, '#4a4a7e', 0.7) + cloud(470, 130, 0.9, '#4a4a7e', 0.6)
    : cloud(120 + rng() * 60, 66, 1.15, '#ffffff') + cloud(400 + rng() * 90, 48, 0.9, '#ffffff', 0.9) + cloud(540, 128, 0.75, '#ffffff', 0.8) + cloud(210, 140, 0.65, '#ffffff', 0.75);
  const sun = theme.night
    ? `<circle cx="${sx}" cy="${sy}" r="27" fill="#f7ead0"/><circle cx="${sx - 11}" cy="${sy - 7}" r="23" fill="${theme.sky[0]}" opacity="0.92"/>`
    : `<circle cx="${sx}" cy="${sy}" r="46" fill="#ffd166" opacity="0.35"/><circle cx="${sx}" cy="${sy}" r="30" fill="#ffdf8e"/><circle cx="${sx}" cy="${sy}" r="23" fill="#ffe9a8"/>`;
  const farIslands = `<path d="M-10 306 Q110 238 240 300 Q340 246 470 298 Q570 252 650 300 L650 340 L-10 340 Z" fill="${theme.night ? '#3a3a68' : '#7fae9b'}" opacity="0.75"/>
    <path d="M-10 330 Q160 272 330 324 Q500 276 650 326 L650 368 L-10 368 Z" fill="${theme.night ? '#2f2f58' : '#5d9678'}" opacity="0.85"/>`;
  const waterKinds = ['harbor', 'river', 'cliff', 'bay', 'reef', 'pier', 'volcano', 'waterfall', 'bazaar'];
  const lower = waterKinds.includes(theme.kind)
    ? `<rect x="0" y="330" width="640" height="150" fill="${theme.sea}"/><rect x="0" y="330" width="640" height="10" fill="#ffffff" opacity="0.28"/>${waves(rng, 344, '#ffffff')}<path d="M0 452 Q200 428 420 450 Q560 462 640 448 L640 480 L0 480 Z" fill="${theme.land}"/>`
    : `<path d="M0 322 Q220 292 420 320 Q560 336 640 318 L640 480 L0 480 Z" fill="${theme.land}"/><path d="M0 392 Q260 362 640 396 L640 480 L0 480 Z" fill="${theme.sea}" opacity="0.55"/>`;
  return `<defs><linearGradient id="sky-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${theme.sky[0]}"/><stop offset="1" stop-color="${theme.sky[1]}"/></linearGradient></defs>
    <rect x="0" y="0" width="640" height="480" fill="url(#sky-${uid})"/>${stars}${sun}${clouds}${farIslands}${lower}${kindExtras(theme.kind, theme, rng)}`;
}

// ---- object painters (drawn around 0,0, roughly 56 units wide) ----
const P = {
  palm: (o) => `<path d="M0 26 Q6 0 2 -24" stroke="#8a6d3b" stroke-width="7" fill="none" stroke-linecap="round"/><g stroke="${o.color}" stroke-width="6" fill="none" stroke-linecap="round"><path d="M2 -24 Q-26 -38 -38 -24"/><path d="M2 -24 Q-16 -44 -30 -40"/><path d="M2 -24 Q4 -46 16 -44"/><path d="M2 -24 Q28 -40 38 -26"/><path d="M2 -24 Q24 -30 34 -16"/></g><circle cx="-3" cy="-20" r="5" fill="#6b4f2a"/><circle cx="7" cy="-19" r="5" fill="#6b4f2a"/>`,
  pine: (o) => `<rect x="-3" y="12" width="7" height="16" fill="#6b4f2a"/><path d="M0 -34 L20 -6 L-20 -6 Z" fill="${o.color}"/><path d="M0 -20 L24 10 L-24 10 Z" fill="${o.color}" opacity="0.88"/><path d="M0 -4 L27 26 L-27 26 Z" fill="${o.color}" opacity="0.76"/>`,
  banyan: (o) => `<path d="M-4 28 Q-2 2 -14 -14 M4 28 Q4 0 16 -16 M0 28 L0 -18" stroke="#6b4f2a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="-20" cy="-18" r="19" fill="${o.color}"/><circle cx="20" cy="-20" r="20" fill="${o.color}"/><circle cx="0" cy="-30" r="23" fill="${o.color}" opacity="0.92"/><path d="M-26 -6 v16 M26 -8 v18" stroke="#6b4f2a" stroke-width="3" opacity="0.7"/>`,
  house: (o) => `<rect x="-24" y="-6" width="48" height="34" rx="3" fill="#f7ead0" stroke="${INK}"/><path d="M-30 -6 L0 -30 L30 -6 Z" fill="${o.color}"/><rect x="-6" y="6" width="13" height="22" rx="5" fill="${o.color2}"/><rect x="-19" y="2" width="10" height="11" fill="#8ecae6"/><rect x="11" y="2" width="10" height="11" fill="#8ecae6"/>`,
  stiltHouse: (o) => `<path d="M-18 28 L-14 4 M18 28 L14 4 M0 28 L0 6" stroke="#6b4f2a" stroke-width="5"/><rect x="-25" y="-16" width="50" height="26" rx="3" fill="${o.color2}" stroke="${INK}"/><path d="M-32 -16 L0 -38 L32 -16 Z" fill="${o.color}"/><rect x="-5" y="-8" width="11" height="18" fill="#5a4632"/><rect x="-19" y="-10" width="9" height="9" fill="#ffe9a8"/>`,
  lighthouse: (o) => `<path d="M-13 28 L-8 -26 L8 -26 L13 28 Z" fill="#ffffff" stroke="${INK}"/><path d="M-11 8 L11 8 L12 20 L-12 20 Z M-9 -14 L9 -14 L10 -3 L-10 -3 Z" fill="${o.color}"/><rect x="-10" y="-36" width="20" height="12" rx="2" fill="#34495e"/><circle cx="0" cy="-30" r="5" fill="#ffd166"/><path d="M-13 -36 L0 -46 L13 -36 Z" fill="${o.color}"/><path d="M10 -30 L42 -40 L42 -20 Z" fill="#ffd166" opacity="0.35"/>`,
  windmill: (o) => `<path d="M-14 28 L-7 -12 L7 -12 L14 28 Z" fill="#f2e3c8" stroke="${INK}"/><g stroke="${o.color}" stroke-width="5" stroke-linecap="round"><path d="M0 -18 L0 -44"/><path d="M0 -18 L26 -18"/><path d="M0 -18 L0 8"/><path d="M0 -18 L-26 -18"/></g><g fill="${o.color2}"><path d="M0 -44 L10 -40 L0 -32 Z"/><path d="M26 -18 L22 -8 L14 -18 Z"/><path d="M0 8 L-10 4 L0 -4 Z"/><path d="M-26 -18 L-22 -28 L-14 -18 Z"/></g><circle cx="0" cy="-18" r="5" fill="#5a4632"/><rect x="-5" y="12" width="11" height="16" rx="4" fill="${o.color}"/>`,
  sailboat: (o) => `<path d="M-28 14 L28 14 L19 28 L-19 28 Z" fill="${o.color}"/><rect x="-2" y="-34" width="4" height="48" fill="#6b4f2a"/><path d="M3 -34 L3 10 L26 10 Z" fill="#ffffff" stroke="${INK}"/><path d="M-3 -28 L-3 10 L-21 10 Z" fill="${o.color2}"/><path d="M2 -34 l14 4 l-14 5 Z" fill="${o.color}"/>`,
  canoe: (o) => `<path d="M-32 8 Q0 26 32 8 L24 20 Q0 30 -24 20 Z" fill="${o.color}"/><circle cx="-6" cy="-4" r="6" fill="#c98a5e"/><path d="M-6 2 L-2 12" stroke="${o.color2}" stroke-width="7" stroke-linecap="round"/><path d="M2 0 L18 18" stroke="#8a6d3b" stroke-width="4" stroke-linecap="round"/><ellipse cx="20" cy="20" rx="6" ry="3" fill="#8a6d3b"/><circle cx="14" cy="4" r="7" fill="${o.color2}"/>`,
  ferry: (o) => `<path d="M-36 16 L36 16 L28 30 L-28 30 Z" fill="${o.color}"/><rect x="-28" y="-4" width="56" height="20" rx="3" fill="#ffffff" stroke="${INK}"/><rect x="-18" y="-18" width="34" height="15" rx="3" fill="${o.color2}"/><rect x="18" y="-26" width="8" height="16" fill="#34495e"/><circle cx="22" cy="-32" r="5" fill="#ffffff" opacity="0.8"/><g fill="#8ecae6">${[-22, -10, 2, 14].map((x) => `<rect x="${x}" y="2" width="8" height="8" rx="2"/>`).join('')}</g>`,
  train: (o) => `<rect x="-38" y="-10" width="52" height="24" rx="5" fill="${o.color}"/><rect x="14" y="-20" width="22" height="34" rx="4" fill="${o.color2}"/><rect x="18" y="-16" width="13" height="11" fill="#cfe8f5"/><rect x="-34" y="-20" width="9" height="12" fill="#34495e"/><circle cx="-28" cy="-27" r="6" fill="#ffffff" opacity="0.85"/><circle cx="-18" cy="-34" r="8" fill="#ffffff" opacity="0.7"/><g fill="#2b2b2b"><circle cx="-26" cy="18" r="7"/><circle cx="-4" cy="18" r="7"/><circle cx="22" cy="18" r="8"/></g><g fill="#f7ead0">${[-32, -20, -8].map((x) => `<rect x="${x}" y="-4" width="9" height="9" rx="2"/>`).join('')}</g>`,
  marketStall: (o) => `<rect x="-26" y="2" width="52" height="24" fill="#a9744f"/><path d="M-32 -8 L32 -8 L24 -26 L-24 -26 Z" fill="${o.color}"/><path d="M-32 -8 q8 8 16 0 q8 8 16 0 q8 8 16 0 q8 8 16 0" fill="${o.color2}"/><path d="M-24 2 v24 M24 2 v24" stroke="#6b4f2a" stroke-width="4"/><g>${[-18, -6, 6, 18].map((x, i) => `<circle cx="${x}" cy="-1" r="6" fill="${['#e63946', '#f4a261', '#2a9d8f', '#ffd166'][i]}"/>`).join('')}</g>`,
  lantern: (o) => `<path d="M0 -30 v10" stroke="#5a4632" stroke-width="3"/><ellipse cx="0" cy="2" rx="17" ry="21" fill="${o.color}"/><path d="M-17 2 h34 M-13 -12 q13 7 26 0 M-13 16 q13 -7 26 0" stroke="${o.color2}" stroke-width="3" fill="none"/><rect x="-7" y="-22" width="14" height="6" rx="2" fill="#5a4632"/><path d="M0 23 v9" stroke="${o.color2}" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="2" r="24" fill="#ffd166" opacity="0.22"/>`,
  kite: (o) => `<path d="M0 -32 L22 -6 L0 26 L-22 -6 Z" fill="${o.color}"/><path d="M0 -32 L22 -6 L0 -6 Z" fill="${o.color2}"/><path d="M0 -32 L0 26 M-22 -6 L22 -6" stroke="#ffffff" stroke-width="2.4" opacity="0.8"/><path d="M0 26 q-8 14 4 22" stroke="#5a4632" stroke-width="2.4" fill="none"/><g fill="${o.color2}"><path d="M-2 36 l-9 -3 l3 9 Z"/><path d="M3 46 l-9 -3 l3 9 Z"/></g>`,
  balloon: (o) => `<ellipse cx="0" cy="-12" rx="21" ry="25" fill="${o.color}"/><path d="M-21 -12 q21 12 42 0 M0 -37 q12 25 0 50 M0 -37 q-12 25 0 50" stroke="${o.color2}" stroke-width="3" fill="none" opacity="0.85"/><path d="M-10 10 L-7 22 M10 10 L7 22" stroke="#6b4f2a" stroke-width="2.6"/><rect x="-9" y="22" width="18" height="13" rx="2" fill="#a9744f"/>`,
  bird: (o) => `<ellipse cx="0" cy="2" rx="19" ry="12" fill="${o.color}" transform="rotate(-12)"/><circle cx="17" cy="-7" r="9" fill="${o.color}"/><path d="M25 -7 l13 3 l-13 5 Z" fill="#f2b138"/><circle cx="19" cy="-9" r="2.2" fill="#222"/><path d="M-4 -2 Q-18 -22 -30 -18 Q-16 -4 -6 6 Z" fill="${o.color2}"/><path d="M-18 6 l-16 8 M-16 0 l-15 -2" stroke="${o.color2}" stroke-width="5" stroke-linecap="round"/>`,
  flag: (o) => `<rect x="-2" y="-34" width="4" height="62" fill="#6b4f2a"/><path d="M2 -34 q16 -6 30 0 q-8 8 0 16 q-14 -6 -30 0 Z" fill="${o.color}"/><circle cx="15" cy="-26" r="5" fill="${o.color2}"/><circle cx="0" cy="-37" r="4" fill="#f2b138"/>`,
  umbrella: (o) => `<path d="M-32 2 A32 26 0 0 1 32 2 q-8 -7 -16 0 q-8 -7 -16 0 q-8 -7 -16 0 q-8 -7 -16 0 Z" fill="${o.color}"/><path d="M0 -24 L-16 2 M0 -24 L16 2 M0 -24 L0 2" stroke="${o.color2}" stroke-width="3" opacity="0.8"/><path d="M0 2 v24 q0 8 -9 6" stroke="#5a4632" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  templeGate: (o) => `<path d="M-30 28 L-24 -30 L-8 -30 L-12 28 Z" fill="${o.color}"/><path d="M30 28 L24 -30 L8 -30 L12 28 Z" fill="${o.color}"/><path d="M-24 -30 l8 -12 l4 12 M24 -30 l-8 -12 l-4 12" fill="${o.color2}"/><g fill="#f7ead0" opacity="0.85"><rect x="-23" y="-18" width="12" height="6"/><rect x="11" y="-18" width="12" height="6"/><rect x="-22" y="0" width="11" height="6"/><rect x="11" y="0" width="11" height="6"/></g>`,
  pagoda: (o) => `<rect x="-16" y="6" width="32" height="22" fill="#f7ead0" stroke="${INK}"/><path d="M-26 8 Q0 -8 26 8 L18 2 L-18 2 Z" fill="${o.color}"/><rect x="-12" y="-16" width="24" height="18" fill="#f7ead0" stroke="${INK}"/><path d="M-21 -14 Q0 -28 21 -14 L14 -19 L-14 -19 Z" fill="${o.color}"/><rect x="-8" y="-34" width="16" height="14" fill="#f7ead0"/><path d="M-15 -32 Q0 -44 15 -32 L9 -36 L-9 -36 Z" fill="${o.color2}"/><rect x="-4" y="14" width="9" height="14" fill="#5a4632"/>`,
  fountain: (o) => `<ellipse cx="0" cy="20" rx="30" ry="10" fill="${o.color}"/><ellipse cx="0" cy="17" rx="24" ry="7" fill="#bfe6f2"/><rect x="-4" y="-8" width="8" height="26" fill="#9a8a72"/><ellipse cx="0" cy="-10" rx="15" ry="5" fill="${o.color2}"/><path d="M0 -26 q-16 4 -18 16 M0 -26 q16 4 18 16 M0 -26 v14" stroke="#7fd4e8" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="0" cy="-28" r="4" fill="#7fd4e8"/>`,
  signpost: (o) => `<rect x="-3" y="-28" width="6" height="56" fill="#6b4f2a"/><path d="M-3 -24 L28 -24 L36 -16 L28 -8 L-3 -8 Z" fill="${o.color}"/><path d="M3 -4 L-28 -4 L-36 4 L-28 12 L3 12 Z" fill="${o.color2}"/><circle cx="14" cy="-16" r="3.4" fill="#ffffff"/><circle cx="-14" cy="4" r="3.4" fill="#ffffff"/>`,
  bicycle: (o) => `<circle cx="-20" cy="16" r="13" fill="none" stroke="#34495e" stroke-width="3.4"/><circle cx="22" cy="16" r="13" fill="none" stroke="#34495e" stroke-width="3.4"/><path d="M-20 16 L-4 -6 L22 16 L2 16 L-4 -6 M-4 -6 L16 -8 L22 16" stroke="${o.color}" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M-10 -10 h12 M14 -14 q8 -2 10 4" stroke="#34495e" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="12" y="-6" width="15" height="11" rx="2" fill="${o.color2}"/>`,
  cart: (o) => `<rect x="-28" y="-8" width="52" height="20" rx="3" fill="${o.color}"/><path d="M-28 -8 L-16 -24 L16 -24 L24 -8" fill="none" stroke="#6b4f2a" stroke-width="4"/><g>${[-18, -4, 10].map((x, i) => `<circle cx="${x}" cy="-13" r="8" fill="${['#e63946', '#ffd166', '#2a9d8f'][i]}"/>`).join('')}</g><circle cx="-16" cy="18" r="9" fill="#5a4632"/><circle cx="16" cy="18" r="9" fill="#5a4632"/><circle cx="-16" cy="18" r="3.4" fill="#f7ead0"/><circle cx="16" cy="18" r="3.4" fill="#f7ead0"/><path d="M24 4 L38 -4" stroke="#6b4f2a" stroke-width="4" stroke-linecap="round"/>`,
  crab: (o) => `<ellipse cx="0" cy="8" rx="20" ry="13" fill="${o.color}"/><circle cx="-7" cy="-6" r="4" fill="#ffffff"/><circle cx="7" cy="-6" r="4" fill="#ffffff"/><circle cx="-7" cy="-6" r="2" fill="#222"/><circle cx="7" cy="-6" r="2" fill="#222"/><circle cx="-27" cy="-6" r="10" fill="${o.color2}"/><circle cx="27" cy="-6" r="10" fill="${o.color2}"/><path d="M-18 16 l-14 8 M18 16 l14 8 M-20 8 l-15 1 M20 8 l15 1" stroke="${o.color}" stroke-width="4.4" stroke-linecap="round"/><path d="M-7 12 q7 5 14 0" stroke="#7a2a1a" stroke-width="2.6" fill="none"/>`,
  turtle: (o) => `<ellipse cx="0" cy="6" rx="26" ry="17" fill="${o.color}"/><path d="M-26 6 a26 17 0 0 1 52 0 Z" fill="${o.color2}" opacity="0.55"/><circle cx="0" cy="-2" r="8" fill="none" stroke="#ffffff" stroke-width="2.6" opacity="0.8"/><circle cx="-15" cy="4" r="5.4" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.7"/><circle cx="15" cy="4" r="5.4" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.7"/><circle cx="30" cy="0" r="8" fill="#7fb069"/><circle cx="33" cy="-2" r="1.8" fill="#222"/><path d="M-18 20 l-8 7 M16 20 l8 7" stroke="#7fb069" stroke-width="6" stroke-linecap="round"/>`,
  cat: (o) => `<ellipse cx="0" cy="12" rx="17" ry="15" fill="${o.color}"/><circle cx="2" cy="-8" r="13" fill="${o.color}"/><path d="M-8 -17 l-3 -11 l11 6 M12 -17 l4 -11 l-11 6" fill="${o.color}"/><circle cx="-3" cy="-9" r="2" fill="#222"/><circle cx="8" cy="-9" r="2" fill="#222"/><path d="M1 -4 q2 2 4 0" stroke="#7a2a3a" stroke-width="2" fill="none"/><path d="M16 18 q18 -2 14 -20" stroke="${o.color2}" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="16" rx="9" ry="9" fill="#ffffff" opacity="0.55"/>`,
  goat: (o) => `<ellipse cx="0" cy="4" rx="23" ry="15" fill="#f4ead8" stroke="${INK}"/><circle cx="24" cy="-8" r="11" fill="#f4ead8" stroke="${INK}"/><path d="M18 -17 q-8 -12 -16 -10 M28 -18 q2 -13 11 -15" stroke="${o.color}" stroke-width="4.4" fill="none" stroke-linecap="round"/><circle cx="27" cy="-10" r="2" fill="#222"/><path d="M30 2 l3 10 l-8 -2 Z" fill="${o.color2}"/><path d="M-14 16 v13 M12 16 v13" stroke="#d8c8a8" stroke-width="6" stroke-linecap="round"/><circle cx="-4" cy="0" r="8" fill="${o.color}" opacity="0.8"/>`,
  barrel: (o) => `<path d="M-16 -22 Q-21 0 -16 24 L16 24 Q21 0 16 -22 Z" fill="${o.color}"/><ellipse cx="0" cy="-22" rx="16" ry="5" fill="${o.color2}"/><path d="M-19 -8 h38 M-19 10 h38" stroke="#5a4632" stroke-width="4"/><path d="M-7 -20 v42 M7 -20 v42" stroke="rgba(0,0,0,0.16)" stroke-width="3"/>`,
  crate: (o) => `<rect x="-22" y="-18" width="44" height="40" rx="3" fill="${o.color}"/><path d="M-22 -18 L22 22 M22 -18 L-22 22" stroke="rgba(0,0,0,0.22)" stroke-width="5"/><rect x="-22" y="-18" width="44" height="40" rx="3" fill="none" stroke="#5a4632" stroke-width="4"/><circle cx="0" cy="2" r="7" fill="${o.color2}"/>`,
  jar: (o) => `<path d="M-9 -24 h18 l3 8 q12 8 9 24 q-3 17 -21 17 q-18 0 -21 -17 q-3 -16 9 -24 Z" fill="${o.color}"/><rect x="-11" y="-29" width="22" height="7" rx="3" fill="${o.color2}"/><path d="M-19 2 q19 9 38 0" stroke="${o.color2}" stroke-width="4" fill="none"/>`,
  anchor: (o) => `<circle cx="0" cy="-24" r="7" fill="none" stroke="${o.color}" stroke-width="5"/><path d="M0 -17 v42 M-16 -6 h32" stroke="${o.color}" stroke-width="6" stroke-linecap="round"/><path d="M-26 8 q2 20 26 20 q24 0 26 -20 M-26 8 l-3 -12 M-26 8 l12 -3 M26 8 l3 -12 M26 8 l-12 -3" stroke="${o.color}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  buoy: (o) => `<path d="M-16 22 L-9 -18 L9 -18 L16 22 Z" fill="${o.color}"/><path d="M-13 2 L13 2 L15 14 L-15 14 Z" fill="#ffffff"/><rect x="-4" y="-30" width="8" height="13" fill="#34495e"/><circle cx="0" cy="-33" r="5" fill="#ffd166"/><ellipse cx="0" cy="26" rx="22" ry="5" fill="#ffffff" opacity="0.55"/>`,
  shell: (o) => `<path d="M0 22 L-26 -8 A30 30 0 0 1 26 -8 Z" fill="${o.color}"/><path d="M0 22 L-18 -16 M0 22 L0 -22 M0 22 L18 -16" stroke="${o.color2}" stroke-width="3.4"/><path d="M-24 -2 q24 10 48 0" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.7"/><circle cx="0" cy="22" r="5" fill="${o.color2}"/>`,
  flower: (o) => `<path d="M0 28 Q-3 8 0 -6" stroke="#3e7a3e" stroke-width="5" fill="none"/><path d="M0 14 q-16 -2 -18 -14 q14 0 18 10 M0 20 q16 -2 18 -14 q-14 0 -18 10" fill="#57a65a"/><g fill="${o.color}">${[0, 60, 120, 180, 240, 300].map((deg) => `<ellipse cx="${Math.cos(deg * Math.PI / 180) * 13}" cy="${-16 + Math.sin(deg * Math.PI / 180) * 13}" rx="9" ry="7" transform="rotate(${deg} ${Math.cos(deg * Math.PI / 180) * 13} ${-16 + Math.sin(deg * Math.PI / 180) * 13})"/>`).join('')}</g><circle cx="0" cy="-16" r="8" fill="${o.color2}"/>`,
  mushroom: (o) => `<path d="M-9 26 L-6 2 L6 2 L9 26 Z" fill="#f7ead0" stroke="${INK}"/><path d="M-30 4 A30 24 0 0 1 30 4 Q15 12 0 6 Q-15 12 -30 4 Z" fill="${o.color}"/><g fill="#ffffff"><circle cx="-14" cy="-8" r="4.4"/><circle cx="4" cy="-16" r="5.4"/><circle cx="17" cy="-5" r="3.6"/></g>`,
  fish: (o) => `<path d="M-30 0 Q-6 -20 22 -6 Q34 0 22 8 Q-6 22 -30 0 Z" fill="${o.color}"/><path d="M-28 0 L-42 -15 L-40 0 L-42 15 Z" fill="${o.color2}"/><circle cx="16" cy="-3" r="3" fill="#222"/><path d="M-2 -13 q8 13 0 26" stroke="#ffffff" stroke-width="3.4" fill="none" opacity="0.75"/><path d="M-8 12 q8 10 18 6 q-6 -10 -18 -6" fill="${o.color2}" opacity="0.85"/>`,
  teapot: (o) => `<ellipse cx="0" cy="8" rx="24" ry="18" fill="${o.color}"/><path d="M22 2 q16 -8 18 4 q-8 8 -18 4" fill="none" stroke="${o.color}" stroke-width="6"/><path d="M-22 0 L-36 -12 q14 -4 16 8" fill="${o.color2}"/><path d="M-14 -8 q14 -14 28 0" stroke="#5a4632" stroke-width="4.4" fill="none"/><circle cx="0" cy="-16" r="5" fill="${o.color2}"/><path d="M-8 -24 q4 -6 0 -11 M6 -24 q4 -6 0 -11" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.8" stroke-linecap="round"/>`,
};

function patternOverlay(o, uid) {
  if (o.pattern === 'plain') return '';
  const clip = `clip-${uid}-${o.id}`;
  let marks = '';
  if (o.pattern === 'stripes') for (let x = -30; x <= 30; x += 11) marks += `<rect x="${x}" y="-34" width="5" height="68" fill="#ffffff" opacity="0.34"/>`;
  else if (o.pattern === 'dots') for (let x = -24; x <= 24; x += 13) for (let y = -24; y <= 24; y += 13) marks += `<circle cx="${x + ((y / 13) % 2) * 5}" cy="${y}" r="3" fill="#ffffff" opacity="0.42"/>`;
  else for (let x = -30; x < 30; x += 13) for (let y = -32; y < 32; y += 13) if (((x + y) / 13) % 2 === 0) marks += `<rect x="${x}" y="${y}" width="13" height="13" fill="#ffffff" opacity="0.26"/>`;
  return `<clipPath id="${clip}"><ellipse cx="0" cy="0" rx="27" ry="29"/></clipPath><g clip-path="url(#${clip})">${marks}</g>`;
}

function accessoryMark(o) {
  if (o.accessory === 'ribbon') return `<g transform="translate(14,-30)"><path d="M0 0 L-13 -8 L-11 7 Z M0 0 L13 -8 L11 7 Z" fill="#e63946"/><circle cx="0" cy="0" r="4.4" fill="#ffd166"/></g>`;
  if (o.accessory === 'star') return `<path transform="translate(15,-31)" d="M0 -11 L3 -3.4 L11 -3.4 L4.6 1.6 L6.8 9.4 L0 4.8 L-6.8 9.4 L-4.6 1.6 L-11 -3.4 L-3 -3.4 Z" fill="#ffd166" stroke="#d99a16" stroke-width="1.4"/>`;
  if (o.accessory === 'hat') return `<g transform="translate(0,-33) rotate(-8)"><ellipse cx="0" cy="4" rx="19" ry="5" fill="#f2d492"/><path d="M-11 4 a11 10 0 0 1 22 0 Z" fill="#e9c46a"/><rect x="-11" y="0" width="22" height="4.4" fill="#c75146"/></g>`;
  return '';
}

function countPips(o) {
  // The small countable details: beads / windows / spots along the base.
  let out = '';
  for (let i = 0; i < o.count; i++) {
    const x = (i - (o.count - 1) / 2) * 12;
    out += `<circle cx="${x}" cy="31" r="3.6" fill="${o.color2}" stroke="#ffffff" stroke-width="1.3"/>`;
  }
  return out;
}

export function drawObject(o, uid) {
  if (o.hidden) return '';
  const paint = P[o.type] || P.house;
  const k = o.s / 56;
  return `<g transform="translate(${o.x},${o.y}) rotate(${o.rot}) scale(${o.flip ? -k : k},${k})">
    <ellipse cx="0" cy="30" rx="27" ry="6" fill="rgba(30,40,30,0.18)"/>${paint(o)}${patternOverlay(o, uid)}${countPips(o)}${accessoryMark(o)}</g>`;
}

export const OBJECT_TYPE_COUNT = Object.keys(P).length;

export function drawSceneSvg(scene, panel, uid) {
  const objects = panel === 'B' ? scene.objectsB : scene.objectsA;
  return drawBackdrop(scene.theme, scene.seed, uid) + objects.map((o) => drawObject(o, uid)).join('');
}
