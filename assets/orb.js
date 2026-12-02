// Orb icon system. orb(kind, size, {mode:'dark'|'light', tile:false}) -> SVG string.
// One glass shell; the interior changes per module. Detail drops with size.
(function () {
  let uid = 0;
  const T = { teal: '#1BA8A0', mint: '#5FE0D2', ice: '#E6FBF8', deep: '#0C6F69' };
  const f = (n) => +n.toFixed(2);

  // a ribbon: a sine wave bent by the sphere (edges curve toward the rim)
  function wave(cy, amp, freq, phase, bend = 0.006, x0 = 8, x1 = 92) {
    let d = '';
    for (let x = x0; x <= x1; x += 1.5) {
      const env = Math.sin(Math.PI * (x - x0) / (x1 - x0));
      const y = cy + amp * env * Math.sin(2 * Math.PI * freq * x / 100 + phase) + bend * (x - 50) * (x - 50) * Math.sign(cy - 50 || 1);
      d += (d ? 'L' : 'M') + f(x) + ' ' + f(y);
    }
    return d;
  }
  const P = (d, c, w, o = 1, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}" ${extra}/>`;

  // interiors: return {full, lite}; lite is used at 24 px and below
  const K = {
    signal: (c) => ({
      full: [[36, 4, 2.4, 0.2, c.dim, .9, .4], [40, 6, 2.0, 0.9, c.dim, 1.1, .5], [43, 7, 1.8, 1.6, c.mid, 1.3, .6], [46, 8, 1.9, 2.2, c.mid, 1.2, .55], [49, 10, 1.9, 2.7, c.hi, 2.6, 1], [50, 7, 2.4, 0.8, c.white, 1.9, .95], [53, 8, 1.7, 3.3, c.mid, 1.2, .6], [57, 7, 1.8, 4.0, c.mid, 1.3, .6], [61, 5, 2.2, 4.8, c.dim, 1.1, .5], [65, 4, 2.6, 5.6, c.dim, .9, .4]].map(([cy, a, fr, ph, col, w, o]) => P(wave(cy, a, fr, ph, 0.0025), col, w, o)).join(''),
      lite: P(wave(44, 7, 1.8, 1.2, 0), c.hi, 7) + P(wave(58, 7, 1.8, 3.4, 0), c.white, 7, .95),
    }),
    // Workbench product mark: the hero orb, threads pinched at the rim and one bright trace with a spindle
    workbench: (c) => {
      const th = (a, fr, ph) => { let d = ''; for (let x = 4; x <= 96; x += 1.5) { const u = (x - 50) / 46, e = Math.pow(Math.max(0, 1 - u * u), .7); d += (d ? 'L' : 'M') + f(x) + ' ' + f(50 + a * e * Math.sin(fr * u * Math.PI + ph)); } return d; };
      let lead = ''; for (let x = 6; x <= 94; x += .75) { const u = (x - 50) / 46, e = Math.pow(Math.max(0, 1 - u * u), .6), g = Math.exp(-Math.pow((u - .26) / .17, 2)); lead += (lead ? 'L' : 'M') + f(x) + ' ' + f(50 - 11 * e * Math.sin(1.1 * u * Math.PI + 2.4) * (1 - .6 * g) + 11 * g * Math.sin(27 * u)); }
      const full = [[22, .9, .3], [-22, .9, .9], [16, 1.5, 1.4], [-15, 1.3, 2.2], [26, .6, 1.6], [-26, .5, 1.5], [10, 2, .6]].map(([a, fr, ph]) => P(th(a, fr, ph), c.mid, 1.1, .6)).join('') + P(lead, c.white, 3.4);
      return { full, lite: P(th(24, .6, 1.6), c.hi, 5) + P(th(-24, .6, 1.6), c.hi, 5) + P(lead, c.white, 7) };
    },
    record: (c) => ({
      full: K.signal(c).full + `<circle cx="50" cy="50" r="5.5" fill="${c.white}"/><circle cx="50" cy="50" r="10" fill="none" stroke="${c.white}" stroke-width="1.2" opacity=".5"/>`,
      lite: P(wave(50, 9, 1.8, 1.2, 0), c.hi, 7) + `<circle cx="50" cy="50" r="10" fill="${c.white}"/>`,
    }),
    sleep: (c) => {
      const st = 'M10 40 H24 V52 H34 V62 H46 V44 H58 V56 H70 V38 H82 V50 H90';
      return { full: P(st, c.hi, 3.2) + P(st.replace(/V(\d+)/g, (m, v) => 'V' + (+v + 9)), c.dim, 2, .6) + P(wave(70, 3, 3.2, 0.6, 0), c.mid, 1.3, .6),
               lite: P('M12 40 H30 V60 H48 V42 H66 V58 H88', c.hi, 8) };
    },
    spectrum: (c) => {
      let full = '', lite = '';
      for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
        const x = 18 + i * 8, y = 26 + j * 8, r = 0.7 + 2.3 * Math.max(0, Math.sin((i + 1) * 0.55) * Math.sin((j + 2) * 0.6 + i * 0.25));
        if ((x - 50) ** 2 + (y - 50) ** 2 < 36 * 36) full += `<circle cx="${x}" cy="${y}" r="${f(r)}" fill="${r > 2.2 ? c.white : c.hi}" opacity="${f(0.4 + r / 4)}"/>`;
      }
      [[30, 38, 6], [50, 38, 8], [70, 38, 5], [30, 62, 5], [50, 62, 7], [70, 62, 6]].forEach(([x, y, r]) => lite += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.hi}"/>`);
      return { full, lite };
    },
    agents: (c) => ({
      full: P('M8 52 C30 52 36 50 46 50', c.white, 3) + P('M46 50 C60 50 64 32 90 30', c.hi, 2.6) + P('M46 50 C62 50 70 50 90 50', c.hi, 2.6) + P('M46 50 C60 50 64 68 90 70', c.hi, 2.6) + `<circle cx="46" cy="50" r="4.5" fill="${c.white}"/>`,
      lite: P('M10 50 H44', c.white, 7) + P('M44 50 C60 50 62 30 88 30', c.hi, 7) + P('M44 50 C60 50 62 70 88 70', c.hi, 7),
    }),
    import: (c) => ({
      full: [32, 42, 58, 68].map((y, i) => P(`M8 ${y} C34 ${y} 44 50 64 50`, i % 2 ? c.mid : c.hi, 2.2, .85)).join('') + P('M64 50 H90', c.white, 3.2),
      lite: P('M10 32 C34 32 44 50 62 50', c.hi, 7) + P('M10 68 C34 68 44 50 62 50', c.hi, 7) + P('M62 50 H90', c.white, 7),
    }),
    channels: (c) => ({
      full: [30, 40, 50, 60, 70].map((y, i) => P(wave(y, 3, 3 + i * .4, i, 0, 14, 86), i === 2 ? c.white : c.hi, i === 2 ? 2.4 : 1.8, i === 2 ? 1 : .75)).join(''),
      lite: [34, 50, 66].map((y, i) => P(`M18 ${y} H82`, i === 1 ? c.white : c.hi, 7)).join(''),
    }),
    quality: (c) => ({
      full: P(wave(50, 8, 2.2, 1, 0, 8, 56), c.dim, 2, .6) + P('M56 50 H92', c.hi, 2.4) + P('M36 50 L46 60 L66 36', c.white, 4.5),
      lite: P('M24 50 L42 66 L76 32', c.white, 9),
    }),
    artefacts: (c) => ({
      full: P(wave(50, 5, 2.4, 1, 0, 8, 40), c.hi, 2.2) + P('M40 50 L44 22 L48 76 L52 30 L56 50', c.white, 2.6) + P(wave(50, 5, 2.4, 2, 0, 56, 92), c.hi, 2.2),
      lite: P('M10 50 H34 L42 22 L52 78 L60 50 H90', c.hi, 7),
    }),
    model: (c) => ({
      full: P(wave(36, 7, 2.2, 0.4, 0, 8, 46), c.mid, 2, .8) + P(wave(64, 7, 2.2, 2.1, 0, 8, 46), c.mid, 2, .8) + `<circle cx="58" cy="50" r="10" fill="none" stroke="${c.white}" stroke-width="2.6"/>` + P('M68 50 H92', c.hi, 3),
      lite: `<circle cx="50" cy="50" r="16" fill="none" stroke="${c.white}" stroke-width="7"/>` + P('M14 50 H34', c.hi, 7) + P('M66 50 H86', c.hi, 7),
    }),
    events: (c) => ({
      full: P(wave(56, 6, 2.2, 1, 0), c.hi, 2.2) + [30, 52, 72].map((x) => `<rect x="${x - 2.2}" y="26" width="4.4" height="20" rx="2.2" fill="${c.white}"/>`).join(''),
      lite: P('M10 62 H90', c.hi, 7) + [30, 54, 74].map((x) => `<rect x="${x - 4.5}" y="24" width="9" height="26" rx="4.5" fill="${c.white}"/>`).join(''),
    }),
    agreement: (c) => ({
      full: P(wave(50, 9, 1.9, 1.0), c.hi, 3) + P(wave(51, 9, 1.9, 1.35), c.white, 1.8, .85),
      lite: P(wave(44, 8, 1.6, 1.0, 0), c.hi, 7) + P(wave(56, 8, 1.6, 1.0, 0), c.white, 7, .9),
    }),
    bands: (c) => ({
      full: [[24, 26], [34, 40], [44, 18], [54, 30], [64, 12], [74, 20]].map(([x, h], i) => `<rect x="${x - 3}" y="${66 - h}" width="6" height="${h}" rx="3" fill="${i === 1 ? c.white : c.hi}" opacity="${i === 1 ? 1 : .8}"/>`).join(''),
      lite: [[30, 22], [50, 40], [70, 28]].map(([x, h], i) => `<rect x="${x - 6}" y="${70 - h}" width="12" height="${h}" rx="6" fill="${i === 1 ? c.white : c.hi}"/>`).join(''),
    }),
    biomarkers: (c) => ({
      full: P(wave(52, 8, 1.8, 0.8), c.mid, 2, .8) + [[28, 1], [50, 2], [70, 1]].map(([x, b]) => { const y = 52 + 8 * Math.sin(Math.PI * (x - 8) / 84) * Math.sin(2 * Math.PI * 1.8 * x / 100 + 0.8); return `<circle cx="${x}" cy="${f(y)}" r="${b > 1 ? 6 : 4}" fill="${b > 1 ? c.white : c.hi}"/>`; }).join(''),
      lite: P('M12 56 C30 30 40 30 50 50 C60 70 70 70 88 44', c.mid, 6) + `<circle cx="50" cy="50" r="10" fill="${c.white}"/>`,
    }),
    cohorts: (c) => {
      let full = '';
      [[38, 40, 9], [60, 38, 7], [48, 60, 8], [68, 58, 5], [30, 58, 5]].forEach(([x, y, r], i) => full += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${i ? c.hi : c.white}" stroke-width="2.2"/>` + P(wave(y, r * .3, 4, i, 0, x - r * .7, x + r * .7), i ? c.hi : c.white, 1.2, .8));
      return { full, lite: [[36, 42, 11], [64, 42, 9], [50, 64, 10]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i ? c.hi : c.white}"/>`).join('') };
    },
    workspace: (c) => ({
      full: [[24, 28, 24, 20], [52, 28, 24, 20], [24, 52, 24, 20], [52, 52, 24, 20]].map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="${i === 0 ? c.white : c.hi}" stroke-width="2"/>` + P(wave(y + h / 2, 3, 6, i, 0, x + 4, x + w - 4), i === 0 ? c.white : c.mid, 1.3, .9)).join(''),
      lite: [[24, 26], [54, 26], [24, 54], [54, 54]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="22" height="20" rx="5" fill="${i === 0 ? c.white : c.hi}"/>`).join(''),
    }),
    provenance: (c) => ({
      full: P('M18 50 H82', c.mid, 2, .7) + [22, 40, 58, 76].map((x, i) => `<circle cx="${x}" cy="50" r="${i === 3 ? 6 : 4.5}" fill="${i === 3 ? c.white : 'none'}" stroke="${i === 3 ? 'none' : c.hi}" stroke-width="2.2"/>`).join('') + P(wave(34, 4, 3, 0, 0, 18, 82), c.dim, 1.4, .6),
      lite: P('M18 50 H82', c.hi, 6) + [24, 50, 76].map((x, i) => `<circle cx="${x}" cy="50" r="9" fill="${i === 2 ? c.white : c.hi}"/>`).join(''),
    }),
    export: (c) => ({
      full: P(wave(50, 7, 2, 1, 0, 8, 60), c.hi, 2.4) + P('M60 50 H86', c.white, 3.2) + P('M76 40 L86 50 L76 60', c.white, 3.2),
      lite: P('M12 50 C24 34 34 66 46 50 H82', c.hi, 7) + P('M68 36 L84 50 L68 64', c.white, 7),
    }),
  };

  function shell(id, mode, lite) {
    const dark = mode === 'dark';
    const base = dark ? ['#16403E', '#0A1A1B', '#050B0C'] : ['#FFFFFF', '#E3F3F1', '#B9DEDA'];
    const defs = `<defs>
      <radialGradient id="b${id}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="${base[0]}"/><stop offset=".55" stop-color="${base[1]}"/><stop offset="1" stop-color="${base[2]}"/></radialGradient>
      <radialGradient id="g${id}" cx="50%" cy="92%" r="55%"><stop offset="0" stop-color="${T.teal}" stop-opacity="${dark ? .55 : .35}"/><stop offset="1" stop-color="${T.teal}" stop-opacity="0"/></radialGradient>
      <linearGradient id="r${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${dark ? .75 : .95}"/><stop offset=".5" stop-color="${T.teal}" stop-opacity="${dark ? .25 : .35}"/><stop offset="1" stop-color="${T.mint}" stop-opacity="${dark ? .6 : .5}"/></linearGradient>
      <radialGradient id="s${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity="${dark ? .7 : .95}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <clipPath id="c${id}"><circle cx="50" cy="50" r="${lite ? 45 : 43}"/></clipPath>
      <filter id="f${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter>
    </defs>`;
    return { defs, dark };
  }

  function orb(kind, size, opt = {}) {
    const id = ++uid, mode = opt.mode || 'dark', lite = opt.lite ?? size <= 32;
    const { defs, dark } = shell(id, mode, lite);
    const c = dark ? { hi: T.teal, mid: '#2BC4B9', dim: '#178F88', white: T.ice } : { hi: T.teal, mid: '#159C94', dim: '#4DBDB5', white: T.deep };
    if (lite && !dark) c.white = T.deep;
    const inner = (K[kind] || K.signal)(c)[lite ? 'lite' : 'full'];
    let body;
    if (lite) {
      body = `<circle cx="50" cy="50" r="47" fill="${dark ? '#0D2526' : '#DDF1EE'}"/><circle cx="50" cy="50" r="46" fill="none" stroke="${dark ? T.teal : T.teal}" stroke-width="4" opacity="${dark ? .9 : .8}"/><g clip-path="url(#c${id})">${inner}</g>`;
    } else {
      body = `<circle cx="50" cy="50" r="46" fill="url(#b${id})"/>
        <circle cx="50" cy="50" r="46" fill="url(#g${id})"/>
        <g clip-path="url(#c${id})"><g filter="url(#f${id})" opacity="${dark ? .8 : .35}">${inner}</g>${inner}</g>
        <ellipse cx="36" cy="25" rx="18" ry="9" transform="rotate(-28 36 25)" fill="url(#s${id})"/>
        <circle cx="29" cy="22" r="2.2" fill="#fff" opacity="${dark ? .85 : 1}"/>
        <circle cx="50" cy="50" r="45.4" fill="none" stroke="url(#r${id})" stroke-width="1.6"/>`;
    }
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${kind}">${defs}${body}</svg>`;
    if (opt.tile) {
      const tb = dark ? ['#1C2426', '#0B0F10'] : ['#FFFFFF', '#E6ECEC'];
      svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${kind} app icon"><defs>
        <linearGradient id="t${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tb[0]}"/><stop offset="1" stop-color="${tb[1]}"/></linearGradient>
        <linearGradient id="te${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${dark ? .28 : .9}"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${T.teal}" stop-opacity="${dark ? .3 : .25}"/></linearGradient>
        <radialGradient id="tg${id}" cx="50%" cy="78%" r="45%"><stop offset="0" stop-color="${T.teal}" stop-opacity="${dark ? .35 : .22}"/><stop offset="1" stop-color="${T.teal}" stop-opacity="0"/></radialGradient></defs>
        <rect x="2" y="2" width="116" height="116" rx="27" fill="url(#t${id})"/><rect x="2" y="2" width="116" height="116" rx="27" fill="url(#tg${id})"/>
        <rect x="2.6" y="2.6" width="114.8" height="114.8" rx="26.4" fill="none" stroke="url(#te${id})" stroke-width="1.4"/>
        <g transform="translate(20 18) scale(.8)">${defs}${body}</g></svg>`;
    }
    return svg;
  }
  window.orb = orb; window.ORB_KINDS = Object.keys(K);
})();
