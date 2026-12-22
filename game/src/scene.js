// scene.js — the room itself: one hand-drawn SVG frame, 1280x720.
// Every object is original vector art drawn for this game. State changes
// (an opened drawer, a lit lantern, a fallen chain) are elements with ids
// that main.js shows, hides or moves; hotspots are transparent shapes with
// a warm glow that answers the cursor.

const SYMBOLS = {
  moon: '<path fill-rule="evenodd" d="M32 5 a27 27 0 1 0 0 54 a27 27 0 1 0 0-54 M45 11 a21 21 0 1 0 0 42 a21 21 0 1 0 0-42" fill="#f0cd7e"/>',
  gear: '<g fill="#c9a24b"><circle cx="32" cy="32" r="16"/><g id="gt"><rect x="26.5" y="2" width="11" height="15" rx="2.5"/></g>'
    + '<use href="#gt" transform="rotate(45 32 32)"/><use href="#gt" transform="rotate(90 32 32)"/>'
    + '<use href="#gt" transform="rotate(135 32 32)"/><use href="#gt" transform="rotate(180 32 32)"/>'
    + '<use href="#gt" transform="rotate(225 32 32)"/><use href="#gt" transform="rotate(270 32 32)"/>'
    + '<use href="#gt" transform="rotate(315 32 32)"/></g><circle cx="32" cy="32" r="7.5" fill="#14231a"/><circle cx="32" cy="32" r="11" fill="none" stroke="#8a6d2a" stroke-width="2.4"/>',
  bell: '<path d="M32 8 a6 6 0 0 1 6 6 c8 3 12 10 12 20 l3 12 H11 l3-12 c0-10 4-17 12-20 a6 6 0 0 1 6-6Z" fill="#e8b64c"/>'
    + '<circle cx="32" cy="52" r="5" fill="#8a6d2a"/>',
  sun: '<g stroke="#f0cd7e" stroke-width="4" stroke-linecap="round">'
    + '<path d="M32 4v9M32 51v9M4 32h9M51 32h9M12 12l6 6M46 46l6 6M52 12l-6 6M18 46l-6 6"/></g>'
    + '<circle cx="32" cy="32" r="13" fill="#f5d98a"/>',
  key: '<g fill="none" stroke="#e8b64c" stroke-width="6"><circle cx="20" cy="32" r="12"/>'
    + '<path d="M31 32h26M49 32v11M57 32v8"/></g>',
  star: '<path d="M32 4l7.5 18.5L59 24l-14.5 13L49 57 32 46.5 15 57l4.5-20L5 24l19.5-1.5Z" fill="#f0cd7e"/>',
};

export function symbolSvg(name) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${SYMBOLS[name]}</svg>`;
}

const ICONS = {
  screwdriver: '<g transform="rotate(38 32 32)"><rect x="27" y="4" width="10" height="26" rx="4" fill="#a33b2e"/>'
    + '<rect x="29.5" y="30" width="5" height="24" fill="#c8ccd2"/><path d="M29.5 54h5l-1.2 7h-2.6Z" fill="#9aa0a8"/></g>',
  brassKey: '<g fill="none" stroke="#e8b64c" stroke-width="5"><circle cx="18" cy="32" r="11"/>'
    + '<path d="M28 32h28M47 32v12M56 32v9"/></g>',
  matches: '<rect x="12" y="20" width="40" height="26" rx="3" fill="#7a4a2b"/>'
    + '<rect x="12" y="20" width="40" height="8" fill="#93592f"/>'
    + '<g stroke="#e8d9ae" stroke-width="3"><path d="M24 20V8M34 20V6M44 20V9"/></g>'
    + '<g fill="#c33"><circle cx="24" cy="7" r="3.4"/><circle cx="34" cy="5" r="3.4"/><circle cx="44" cy="8" r="3.4"/></g>',
  lantern: '<path d="M24 14a8 8 0 0 1 16 0" fill="none" stroke="#8a6d2a" stroke-width="4"/>'
    + '<rect x="18" y="14" width="28" height="6" rx="2" fill="#5a4632"/>'
    + '<path d="M20 20h24l3 30H17Z" fill="#2c2118"/>'
    + '<ellipse cx="32" cy="36" rx="7" ry="11" fill="#ffb84d"/>'
    + '<ellipse cx="32" cy="39" rx="3.4" ry="6" fill="#ffe6a8"/>'
    + '<rect x="15" y="50" width="34" height="6" rx="2" fill="#5a4632"/>',
  tornPage: '<path d="M16 6h26l8 9v43H16Z" fill="#f3e5c3"/><path d="M42 6v9h8" fill="#d9c491"/>'
    + '<g stroke="#8a7a52" stroke-width="2.4"><path d="M22 26h22M22 34h22M22 42h14"/></g>'
    + '<path d="M16 58l6-4 5 4 6-4 5 4 6-4 6 4v-6H16Z" fill="#e5d3a4"/>',
  windingKey: '<g fill="none" stroke="#c8ccd2" stroke-width="5"><circle cx="20" cy="20" r="9"/>'
    + '<circle cx="20" cy="44" r="9"/><path d="M27 32h22M49 32v-8M49 32v8"/></g>'
    + '<rect x="44" y="27" width="10" height="10" fill="#9aa0a8"/>',
  goldenGear: SYMBOLS.gear.replaceAll('#c9a24b', '#f5c542'),
};

export function itemIcon(name) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${ICONS[name]}</svg>`;
}

export function lockIcon(open) {
  const shackle = open
    ? '<path d="M9 14V9a5 5 0 0 1 10 0" fill="none" stroke="currentColor" stroke-width="2.4"/>'
    : '<path d="M9 14V9a5 5 0 0 1 10 0v5" fill="none" stroke="currentColor" stroke-width="2.4"/>';
  return `<svg viewBox="0 0 28 28" aria-hidden="true">${shackle}`
    + '<rect x="6" y="13" width="16" height="12" rx="2.5" fill="currentColor"/>'
    + '<circle cx="14" cy="18.5" r="2.2" fill="#0f1a14"/></svg>';
}

function books(x, y, count, seed) {
  const palette = ['#7a3b2e', '#2e5a4c', '#31456b', '#8a6d2a', '#5d3550', '#704214', '#3f5a2e', '#84352f'];
  let out = '';
  let cx = x;
  for (let i = 0; i < count; i += 1) {
    const w = 13 + ((seed * (i + 3) * 7) % 9);
    const h = 52 + ((seed * (i + 5) * 11) % 22);
    const lean = i === count - 1 ? ' transform="rotate(9 ' + cx + ' ' + y + ')"' : '';
    out += `<g${lean}><rect x="${cx}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${palette[(seed + i) % palette.length]}"/>`
      + `<rect x="${cx + 2.5}" y="${y - h + 7}" width="${w - 5}" height="3" fill="#e8d9ae" opacity=".65"/>`
      + `<rect x="${cx + 2.5}" y="${y - 12}" width="${w - 5}" height="3" fill="#e8d9ae" opacity=".45"/></g>`;
    cx += w + 2.5;
  }
  return out;
}

function clockFace(cx, cy, r, hour, minute, ticking, label) {
  const ha = ((hour % 12) + minute / 60) * 30;
  const ma = minute * 6;
  let ticks = '';
  for (let i = 0; i < 12; i += 1) {
    const a = (i * 30 * Math.PI) / 180;
    const big = i % 3 === 0;
    ticks += `<line x1="${cx + Math.sin(a) * r * 0.8}" y1="${cy - Math.cos(a) * r * 0.8}" `
      + `x2="${cx + Math.sin(a) * r * (big ? 0.68 : 0.74)}" y2="${cy - Math.cos(a) * r * (big ? 0.68 : 0.74)}" `
      + `stroke="#5a4632" stroke-width="${big ? 3.4 : 1.8}"/>`;
  }
  const hand = (angle, len, w, color) =>
    `<line x1="${cx}" y1="${cy}" x2="${cx + Math.sin(angle * Math.PI / 180) * len}" `
    + `y2="${cy - Math.cos(angle * Math.PI / 180) * len}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  const second = ticking
    ? `<g transform="translate(${cx} ${cy})"><g class="second-hand">`
      + `<line x1="0" y1="${r * 0.18}" x2="0" y2="${-r * 0.78}" stroke="#c0392b" stroke-width="2"/>`
      + `<circle cx="0" cy="${-r * 0.78}" r="3" fill="#c0392b"/></g></g>`
    : hand(215, r * 0.78, 2, '#8a7a52');
  return `<g aria-label="${label}">
    <circle cx="${cx}" cy="${cy}" r="${r + 9}" fill="#4a3520"/>
    <circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="#6b4e2c"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#f3e5c3"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#faceShade)"/>
    ${ticks}${hand(ha, r * 0.52, 5.5, '#2c2118')}${hand(ma, r * 0.76, 3.6, '#2c2118')}${second}
    <circle cx="${cx}" cy="${cy}" r="4.5" fill="#8a6d2a"/></g>`;
}

function hotspot(id, label, shape) {
  return `<g class="hotspot" data-hotspot="${id}" tabindex="0" role="button" aria-label="${label}">`
    + shape.replace('class="hit"', 'class="hit" fill="transparent"')
    + shape.replace('class="hit"', 'class="glow" fill="rgba(240,205,126,.16)" stroke="rgba(240,205,126,.75)" stroke-width="2" pointer-events="none"')
    + '</g>';
}

export function buildRoom() {
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid meet" role="img"
    aria-label="Elias Vane's workshop: a door with three locks, three wall clocks, a desk, a bookshelf, a stove and a sleeping cat">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#24443a"/><stop offset=".62" stop-color="#1b352c"/><stop offset="1" stop-color="#14261f"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5d4226"/><stop offset="1" stop-color="#3a2812"/>
    </linearGradient>
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b1c33"/><stop offset=".7" stop-color="#16324f"/><stop offset="1" stop-color="#1d4258"/>
    </linearGradient>
    <radialGradient id="bulbGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/>
      <stop offset=".55" stop-color="#ffb84d" stop-opacity=".16"/>
      <stop offset="1" stop-color="#ffb84d" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="faceShade" cx=".42" cy=".38" r=".85">
      <stop offset=".72" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#8a6d2a" stop-opacity=".28"/>
    </radialGradient>
    <radialGradient id="vignette" cx=".5" cy=".46" r=".78">
      <stop offset=".62" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".52"/>
    </radialGradient>
    <linearGradient id="doorWood" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5d3d20"/><stop offset=".5" stop-color="#75502a"/><stop offset="1" stop-color="#4c3016"/>
    </linearGradient>
    <linearGradient id="lightSpill" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffe9b0"/><stop offset="1" stop-color="#ffb84d"/>
    </linearGradient>
  </defs>

  <!-- walls and floor -->
  <rect width="1280" height="545" fill="url(#wall)"/>
  <g stroke="#10211a" stroke-width="2" opacity=".55">
    ${[150, 300, 450, 600, 750, 900, 1050].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="452"/>`).join('')}
  </g>
  <rect y="448" width="1280" height="97" fill="#173028"/>
  <rect y="448" width="1280" height="7" fill="#2c4a3a"/>
  <g fill="none" stroke="#224033" stroke-width="3">
    ${[30, 230, 430, 630, 830, 1030].map((x) => `<rect x="${x}" y="466" width="170" height="62" rx="4"/>`).join('')}
  </g>
  <rect y="545" width="1280" height="175" fill="url(#floor)"/>
  <g stroke="#2c1c0c" stroke-width="2.4" opacity=".8">
    ${[568, 596, 628, 664, 706].map((y) => `<line x1="0" y1="${y}" x2="1280" y2="${y}"/>`).join('')}
    ${[90, 300, 520, 760, 1010].map((x) => `<line x1="${x}" y1="545" x2="${x - 70}" y2="720"/>`).join('')}
  </g>
  <rect y="536" width="1280" height="10" fill="#0f2018"/>

  <!-- arched window, moon, rain -->
  <g>
    <path d="M96 400 V150 a82 82 0 0 1 164 0 V400 Z" fill="url(#night)" stroke="#3a2812" stroke-width="12"/>
    <circle cx="216" cy="138" r="27" fill="#f3e5c3"/>
    <circle cx="205" cy="130" r="24" fill="#12283f" opacity=".55"/>
    <g fill="#f3e5c3">
      <circle cx="130" cy="120" r="2.2"/><circle cx="160" cy="88" r="1.7"/><circle cx="118" cy="196" r="1.8"/>
      <circle cx="240" cy="210" r="1.6"/><circle cx="150" cy="252" r="1.5"/><circle cx="228" cy="300" r="1.7"/>
    </g>
    <path d="M96 400 L150 330 L196 362 L232 322 L260 352 V400 Z" fill="#0a1626"/>
    <g fill="#ffca7a"><rect x="158" y="352" width="7" height="9"/><rect x="222" y="344" width="6" height="8"/><rect x="196" y="372" width="6" height="8"/></g>
    <g stroke="#9fc4e8" stroke-width="2" opacity=".5" stroke-linecap="round">
      ${[118, 142, 168, 196, 224, 246].map((x, i) =>
        `<line class="rain-line" style="animation-delay:${(i % 3) * 0.18}s" x1="${x}" y1="${150 + (i % 4) * 52}" x2="${x - 7}" y2="${176 + (i % 4) * 52}"/>`).join('')}
    </g>
    <path d="M178 70 V400 M96 238 H260" stroke="#3a2812" stroke-width="9"/>
    <path d="M96 400 V150 a82 82 0 0 1 164 0 V400" fill="none" stroke="#6b4e2c" stroke-width="3"/>
    <rect x="84" y="400" width="188" height="13" rx="3" fill="#4a3520"/>
    <g><rect x="112" y="372" width="30" height="28" rx="3" fill="#7a3b2e"/>
      <path d="M127 372 q-16-26-30-24 q12 16 26 26 M127 372 q2-30 16-38 q4 20-8 36 M127 372 q16-20 30-16 q-10 14-26 18" fill="#2e6b4c"/></g>
  </g>

  <!-- coat stand -->
  <g>
    <line x1="52" y1="196" x2="52" y2="598" stroke="#3a2812" stroke-width="9" stroke-linecap="round"/>
    <path d="M52 598 l-26 16 M52 598 l26 16 M52 598 v18" stroke="#3a2812" stroke-width="7" stroke-linecap="round"/>
    <path d="M52 214 q-30-16-40 4 M52 214 q30-16 40 4" fill="none" stroke="#3a2812" stroke-width="7" stroke-linecap="round"/>
    <path d="M30 226 q22-14 44 0 l10 150 q-32 14-64 0 Z" fill="#31456b"/>
    <path d="M52 226 v158" stroke="#22334f" stroke-width="4"/>
    <circle cx="52" cy="262" r="3.6" fill="#c9a24b"/><circle cx="52" cy="296" r="3.6" fill="#c9a24b"/>
    <rect id="coat-pocket" x="62" y="318" width="20" height="24" rx="3" fill="#22334f" stroke="#c9a24b" stroke-width="1.6"/>
    <path d="M22 232 q-14 60-6 118" fill="none" stroke="#2a3d5c" stroke-width="13" stroke-linecap="round"/>
    <path d="M82 232 q14 60 6 118" fill="none" stroke="#2a3d5c" stroke-width="13" stroke-linecap="round"/>
    <ellipse cx="52" cy="204" rx="30" ry="8" fill="#1c1c22"/>
    <rect x="34" y="172" width="36" height="34" rx="4" fill="#24242c"/>
    <rect x="34" y="196" width="36" height="8" fill="#7a3b2e"/>
  </g>

  <!-- bookshelf -->
  <g>
    <rect x="292" y="112" width="196" height="434" rx="5" fill="#3a2812"/>
    <rect x="304" y="124" width="172" height="410" fill="#241708"/>
    ${[212, 302, 392, 482].map((y) => `<rect x="304" y="${y}" width="172" height="10" fill="#4a3520"/>`).join('')}
    ${books(312, 212, 8, 3)}
    ${books(312, 302, 6, 5)}
    <g><rect x="424" y="246" width="40" height="56" rx="4" fill="#31456b"/>
      <circle cx="444" cy="268" r="13" fill="none" stroke="#c9a24b" stroke-width="3"/>
      <path d="M444 258v10l7 5" stroke="#c9a24b" stroke-width="3" fill="none"/></g>
    ${books(312, 392, 7, 8)}
    <g opacity=".92"><circle cx="446" cy="362" r="24" fill="#c9a24b"/><circle cx="446" cy="362" r="16" fill="#241708"/>
      <circle cx="446" cy="362" r="5" fill="#c9a24b"/></g>
    ${books(312, 482, 5, 11)}
    <rect id="dark-shelf-shadow" x="304" y="402" width="172" height="132" fill="#05080a" opacity=".82"/>
    <g id="torn-page-glint" opacity="0">
      <path d="M420 500 l26-8 4 30-26 6Z" fill="#f3e5c3"/>
      <path d="M426 504h16M427 512h15" stroke="#8a7a52" stroke-width="2.4"/>
    </g>
    <rect x="292" y="112" width="196" height="434" rx="5" fill="none" stroke="#6b4e2c" stroke-width="4"/>
  </g>

  <!-- the three clocks: only one still ticks -->
  ${clockFace(608, 158, 70, 4, 17, true, 'A large clock, ticking')}
  <g>
    <rect x="580" y="238" width="56" height="118" rx="8" fill="#4a3520"/>
    <rect x="588" y="246" width="40" height="102" rx="6" fill="#1a2c22"/>
    <g transform="translate(608 252)"><g class="pendulum">
      <line x1="0" y1="0" x2="0" y2="78" stroke="#c9a24b" stroke-width="4"/>
      <circle cx="0" cy="86" r="13" fill="#e8b64c"/><circle cx="0" cy="86" r="8" fill="#c9a24b"/>
    </g></g>
  </g>
  ${clockFace(732, 128, 44, 11, 58, false, 'A stopped clock')}
  ${clockFace(824, 168, 36, 2, 3, false, 'Another stopped clock')}
  <g fill="#c9a24b" opacity=".8">
    <circle cx="608" cy="58" r="4"/><circle cx="732" cy="68" r="3"/><circle cx="824" cy="116" r="3"/>
  </g>

  <!-- wall gears, turning slowly -->
  <g transform="translate(690 300)"><g class="gear-spin">${SYMBOLS.gear.replace('viewBox', 'data-x')}</g></g>
  <g transform="translate(758 338) scale(.72)"><g class="gear-spin rev">${SYMBOLS.gear}</g></g>
  <g transform="translate(640 352) scale(.55)"><g class="gear-spin">${SYMBOLS.gear}</g></g>

  <!-- portrait of the clockmaker -->
  <g>
    <rect x="876" y="84" width="118" height="158" rx="4" fill="#8a6d2a"/>
    <rect x="886" y="94" width="98" height="138" fill="#2c2118"/>
    <ellipse cx="935" cy="150" rx="26" ry="32" fill="#d9b48c"/>
    <path d="M908 146 q-2-40 27-44 q29 4 27 44 q-4-26-27-27 q-23 1-27 27Z" fill="#b9b2a4"/>
    <path d="M935 150 q3 8-1 13 q4 3 8 0" fill="none" stroke="#b98d5f" stroke-width="2.6"/>
    <path d="M914 176 q21 24 42 0 l5 34 q-26 13-52 0Z" fill="#cfc8b8"/>
    <path d="M924 184 q11 8 22 0" fill="none" stroke="#a39a86" stroke-width="3"/>
    <circle cx="924" cy="148" r="3" fill="#2c2118"/><circle cx="946" cy="148" r="3" fill="#2c2118"/>
    <circle cx="946" cy="148" r="10" fill="none" stroke="#c9a24b" stroke-width="2.4"/>
    <path d="M900 232 q35-26 70 0 v0 h-70Z" fill="#31456b"/>
    <rect x="876" y="84" width="118" height="158" rx="4" fill="none" stroke="#5d4718" stroke-width="3"/>
  </g>

  <!-- desk with drawer, lantern, papers -->
  <g>
    <ellipse cx="300" cy="612" rx="210" ry="20" fill="#000" opacity=".35"/>
    <rect x="128" y="452" width="330" height="20" rx="4" fill="#6b4e2c"/>
    <rect x="128" y="452" width="330" height="6" fill="#8a6a3e"/>
    <rect x="142" y="472" width="20" height="128" fill="#4a3520"/>
    <rect x="424" y="472" width="20" height="128" fill="#4a3520"/>
    <g id="drawer">
      <rect x="176" y="478" width="150" height="52" rx="4" fill="#5d4226" stroke="#3a2812" stroke-width="3"/>
      <rect x="188" y="488" width="126" height="32" rx="3" fill="none" stroke="#3a2812" stroke-width="2.4"/>
      <circle cx="251" cy="504" r="7" fill="#c9a24b"/>
    </g>
    <g id="drawer-contents" opacity="0">
      <rect x="176" y="470" width="150" height="14" fill="#2c1c0c"/>
    </g>
    <rect x="346" y="478" width="86" height="52" rx="4" fill="#54391e" stroke="#3a2812" stroke-width="3"/>
    <circle cx="389" cy="504" r="6" fill="#8a6d2a"/>
    <!-- papers, ink, spectacles -->
    <g transform="rotate(-5 300 440)"><rect x="262" y="420" width="76" height="34" fill="#f3e5c3"/>
      <path d="M270 430h58M270 438h58M270 446h38" stroke="#8a7a52" stroke-width="2.2"/></g>
    <g transform="rotate(7 372 442)"><rect x="338" y="426" width="66" height="30" fill="#e8d9ae"/>
      <circle cx="360" cy="441" r="10" fill="none" stroke="#5a4632" stroke-width="2.2"/>
      <path d="M360 434v7l5 4" stroke="#5a4632" stroke-width="2.2" fill="none"/></g>
    <rect x="414" y="428" width="17" height="24" rx="3" fill="#1c1c22"/>
    <path d="M422 428 l14-22" stroke="#e8e2d4" stroke-width="3.4" stroke-linecap="round"/>
    <!-- lantern -->
    <g id="lantern">
      <circle id="lantern-halo" class="lantern-halo" cx="196" cy="404" r="86" fill="url(#bulbGlow)" opacity="0"/>
      <path d="M182 356 a14 14 0 0 1 28 0" fill="none" stroke="#8a6d2a" stroke-width="4.4"/>
      <rect x="174" y="354" width="44" height="9" rx="3" fill="#3a2c1c"/>
      <path d="M178 363 h36 l5 66 h-46Z" fill="#241a10"/>
      <path d="M184 368 h24 l3.4 56 h-30.8Z" fill="#3d3423"/>
      <g id="lantern-flame" opacity="0">
        <ellipse class="flame" cx="196" cy="404" rx="9" ry="17" fill="#ffb84d"/>
        <ellipse class="flame" cx="196" cy="410" rx="4.6" ry="9" fill="#ffe6a8"/>
      </g>
      <path d="M178 363 l-5 66 M214 363 l5 66 M196 363 v66" stroke="#14100a" stroke-width="3.4"/>
      <rect x="168" y="429" width="56" height="10" rx="3" fill="#3a2c1c"/>
      <rect x="188" y="439" width="16" height="13" fill="#2c2118"/>
    </g>
    <!-- chair -->
    <g stroke="#3a2812" stroke-width="8" stroke-linecap="round">
      <path d="M96 600 V478 M96 506 h44 M96 542 h44"/>
      <path d="M88 600 l-8 22 M118 600 l6 22"/>
    </g>
    <rect x="84" y="588" width="66" height="13" rx="4" fill="#54391e"/>
  </g>

  <!-- iron stove, teapot, mantel shelf with music box -->
  <g>
    <rect x="576" y="314" width="252" height="14" rx="3" fill="#4a3520"/>
    <path d="M600 328 l14 22 M804 328 l-14 22" stroke="#3a2812" stroke-width="7"/>
    <g id="musicbox" transform="translate(0 -16)">
      <rect x="636" y="286" width="104" height="44" rx="5" fill="#6b3a2a"/>
      <rect x="636" y="286" width="104" height="10" fill="#8a4a34"/>
      <g id="musicbox-lid">
        <path d="M636 286 l10-34 h84 l10 34Z" fill="#7a4230"/>
        <circle cx="688" cy="268" r="11" fill="none" stroke="#c9a24b" stroke-width="3"/>
        <path d="M688 261v7l5 4" stroke="#c9a24b" stroke-width="2.6" fill="none"/>
      </g>
      <g id="musicbox-gear" opacity="0" transform="translate(664 252) scale(.8)">${ICONS.goldenGear}</g>
      <circle cx="688" cy="308" r="6" fill="#c9a24b"/>
      <rect x="734" y="300" width="10" height="16" rx="2" fill="#9aa0a8"/>
    </g>
    <g><rect x="772" y="280" width="15" height="34" rx="3" fill="#2e5a4c"/>
      <rect x="792" y="288" width="13" height="26" rx="3" fill="#7a3b2e"/>
      <ellipse cx="612" cy="302" rx="14" ry="12" fill="#31456b"/></g>
    <ellipse cx="702" cy="578" rx="104" ry="16" fill="#000" opacity=".35"/>
    <rect x="620" y="398" width="164" height="168" rx="14" fill="#23262b"/>
    <rect x="620" y="398" width="164" height="168" rx="14" fill="none" stroke="#3d4148" stroke-width="3"/>
    <rect x="688" y="344" width="28" height="58" fill="#2c2f35"/>
    <circle cx="702" cy="470" r="47" fill="#17191d" stroke="#3d4148" stroke-width="4"/>
    <g id="stove-fire">
      <ellipse class="flame" cx="702" cy="486" rx="26" ry="20" fill="#e06a2c" opacity=".9"/>
      <ellipse class="flame" cx="690" cy="492" rx="14" ry="13" fill="#ffb84d"/>
      <ellipse class="flame" cx="716" cy="490" rx="11" ry="11" fill="#ffcf7a"/>
      <path d="M668 500 h68 M676 488 h52" stroke="#3a2410" stroke-width="7" stroke-linecap="round"/>
    </g>
    <circle cx="702" cy="470" r="47" fill="none" stroke="#101215" stroke-width="7" stroke-dasharray="4 9"/>
    <path d="M640 566 v20 M764 566 v20" stroke="#17191d" stroke-width="11" stroke-linecap="round"/>
    <g id="teapot">
      <path d="M648 398 q-6-34 26-38 q34-4 42 20 q4 14-6 18Z" fill="#8a4a34"/>
      <path d="M716 384 q26-14 30 4 q-14 10-28 6Z" fill="#7a4230"/>
      <path d="M650 382 q-24-16-30 2 q12 12 28 8Z" fill="#7a4230"/>
      <path d="M664 360 q18-18 36 0" fill="none" stroke="#3a2812" stroke-width="5"/>
      <circle cx="682" cy="358" r="6" fill="#c9a24b"/>
      <path class="steam" d="M742 372 q6-12 0-22 q-6-10 0-20" fill="none" stroke="#e8e2d4" stroke-width="3.4" stroke-linecap="round"/>
      <path class="steam s2" d="M754 376 q6-12 0-22 q-6-10 0-20" fill="none" stroke="#e8e2d4" stroke-width="3" stroke-linecap="round"/>
    </g>
  </g>

  <!-- rug, loose floorboard, sleeping cat -->
  <g>
    <path d="M420 612 L918 612 L982 700 L356 700 Z" fill="#6e2f28"/>
    <path d="M448 624 L892 624 L940 690 L398 690 Z" fill="none" stroke="#c9a24b" stroke-width="3.4"/>
    <path d="M486 636 L856 636 L890 680 L452 680 Z" fill="#7d3830"/>
    <g fill="#c9a24b" opacity=".85">
      <path d="M560 658 l14-11 14 11-14 11Z"/><path d="M660 658 l14-11 14 11-14 11Z"/><path d="M760 658 l14-11 14 11-14 11Z"/>
    </g>
    <g id="floorboard">
      <path d="M806 596 L926 596 L940 622 L796 622 Z" fill="#6b4a28" stroke="#2c1c0c" stroke-width="2.6"/>
      <path d="M812 604 L922 604 M808 613 L930 613" stroke="#4a3016" stroke-width="2.2"/>
      <circle cx="820" cy="609" r="2.6" fill="#2c1c0c"/><circle cx="914" cy="609" r="2.6" fill="#2c1c0c"/>
    </g>
    <g id="key-under-board" opacity="0" transform="translate(838 590) scale(.85)">${ICONS.brassKey}</g>
    <g id="cat">
      <ellipse cx="512" cy="664" rx="66" ry="15" fill="#000" opacity=".3"/>
      <g class="cat-body">
        <ellipse cx="512" cy="646" rx="58" ry="27" fill="#3d4148"/>
        <path d="M478 628 q34-14 68 0" stroke="#2c2f35" stroke-width="6" fill="none"/>
        <circle cx="566" cy="640" r="21" fill="#454a52"/>
        <path d="M552 624 l-4-15 14 8 M578 623 l6-14 9 13" fill="#454a52"/>
        <path d="M556 642 q5 4 10 0 M572 642 q5 4 10 0" stroke="#17191d" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M566 650 q3 3 7 0" stroke="#17191d" stroke-width="2.2" fill="none"/>
      </g>
      <g transform="translate(458 656)"><path class="cat-tail" d="M0 0 q-34 4-44-18" fill="none" stroke="#3d4148" stroke-width="11" stroke-linecap="round"/></g>
      <text x="592" y="606" font-family="Georgia, serif" font-size="21" fill="#cbb98d" opacity=".85">z</text>
      <text x="606" y="590" font-size="16" fill="#cbb98d" opacity=".6" font-family="Georgia, serif">z</text>
    </g>
  </g>

  <!-- armchair -->
  <g>
    <ellipse cx="958" cy="612" rx="86" ry="15" fill="#000" opacity=".35"/>
    <path d="M902 606 V486 q0-30 30-30 h52 q30 0 30 30 v120Z" fill="#5d3550"/>
    <path d="M916 606 V496 q0-18 18-18 h48 q18 0 18 18 v110Z" fill="#6e4060"/>
    <rect x="884" y="528" width="34" height="78" rx="15" fill="#54304a"/>
    <rect x="998" y="528" width="34" height="78" rx="15" fill="#54304a"/>
    <rect x="908" y="560" width="100" height="34" rx="12" fill="#7d4a6e"/>
    <g transform="rotate(-8 958 540)"><rect x="930" y="520" width="56" height="40" rx="6" fill="#2e5a4c"/>
      <circle cx="958" cy="540" r="11" fill="none" stroke="#c9a24b" stroke-width="2.6"/></g>
    <path d="M912 606 v18 M1004 606 v18" stroke="#3a2812" stroke-width="9" stroke-linecap="round"/>
  </g>

  <!-- the door with its three locks -->
  <g>
    <rect x="1052" y="92" width="204" height="478" rx="6" fill="#2c1c0c"/>
    <g id="door-light" opacity="0">
      <rect x="1064" y="104" width="180" height="454" fill="url(#lightSpill)"/>
      <circle cx="1196" cy="196" r="34" fill="#fff3cf"/>
      <path d="M1064 470 L1120 402 L1172 442 L1210 398 L1244 432 V558 H1064Z" fill="#8a5a34" opacity=".75"/>
      <path d="M1064 512 L1148 452 L1244 500 V558 H1064Z" fill="#6b4226" opacity=".85"/>
      <g fill="#ffe9b0"><rect x="1112" y="470" width="10" height="13"/><rect x="1188" y="458" width="10" height="13"/><rect x="1150" y="500" width="10" height="13"/></g>
    </g>
    <g id="door">
      <rect x="1064" y="104" width="180" height="454" fill="url(#doorWood)"/>
      <g stroke="#3a2410" stroke-width="3">
        <line x1="1109" y1="104" x2="1109" y2="558"/><line x1="1154" y1="104" x2="1154" y2="558"/>
        <line x1="1199" y1="104" x2="1199" y2="558"/>
      </g>
      <rect x="1064" y="150" width="180" height="26" fill="#2c2f35"/>
      <rect x="1064" y="486" width="180" height="26" fill="#2c2f35"/>
      <g fill="#454a52">
        ${[1082, 1126, 1172, 1218].map((x) => `<circle cx="${x}" cy="163" r="4.4"/><circle cx="${x}" cy="499" r="4.4"/>`).join('')}
      </g>
      <g id="door-dials">
        ${[0, 1, 2].map((i) => `<circle cx="${1106 + i * 48}" cy="222" r="20" fill="#14231a" stroke="#c9a24b" stroke-width="3.4"/>
          <g id="door-dial-${i}" transform="translate(${1092 + i * 48} 208) scale(.44)">${SYMBOLS.sun}</g>`).join('')}
      </g>
      <circle cx="1216" cy="356" r="13" fill="none" stroke="#c9a24b" stroke-width="5"/>
      <rect x="1206" y="330" width="20" height="16" rx="3" fill="#8a6d2a"/>
      <circle cx="1216" cy="338" r="3.6" fill="#2c1c0c"/>
    </g>
    <g id="chain">
      <path d="M1058 300 L1250 392" stroke="#454a52" stroke-width="11" stroke-dasharray="13 7" stroke-linecap="round"/>
      <path d="M1058 392 L1250 300" stroke="#33373e" stroke-width="11" stroke-dasharray="13 7" stroke-linecap="round"/>
      <g id="padlock">
        <path d="M1140 330 v-16 a14 14 0 0 1 28 0 v16" fill="none" stroke="#9aa0a8" stroke-width="8"/>
        <rect x="1130" y="328" width="48" height="42" rx="7" fill="#c9a24b"/>
        <rect x="1130" y="328" width="48" height="42" rx="7" fill="none" stroke="#8a6d2a" stroke-width="3"/>
        <circle cx="1154" cy="346" r="6" fill="#2c1c0c"/>
        <rect x="1151" y="346" width="6" height="12" fill="#2c1c0c"/>
      </g>
    </g>
    <!-- keypad panel beside the door -->
    <g id="keypad-panel">
      <rect x="1006" y="272" width="44" height="86" rx="7" fill="#23262b" stroke="#454a52" stroke-width="2.6"/>
      <rect x="1013" y="281" width="30" height="17" rx="3" fill="#0a1f12"/>
      <circle id="keypad-light" cx="1028" cy="289.5" r="5" fill="#e0574a"/>
      <g fill="#454a52">
        ${[0, 1, 2].map((r) => [0, 1, 2].map((c) =>
          `<rect x="${1014 + c * 11}" y="${306 + r * 13}" width="8" height="9" rx="2"/>`).join('')).join('')}
      </g>
      <rect x="1014" y="345" width="28" height="8" rx="2" fill="#33373e"/>
    </g>
    <rect x="1044" y="558" width="220" height="14" rx="3" fill="#241708"/>
  </g>

  <!-- hanging bulb and its warm pool of light -->
  <g transform="translate(512 0)"><g class="bulb-sway">
    <line x1="0" y1="0" x2="0" y2="86" stroke="#14100a" stroke-width="4"/>
    <path d="M-34 128 a38 38 0 0 1 68 0Z" fill="#2e5a4c"/>
    <path d="M-34 128 a38 38 0 0 1 68 0" fill="none" stroke="#c9a24b" stroke-width="3"/>
    <circle cx="0" cy="132" r="13" fill="#ffd98a"/>
    <circle cx="0" cy="132" r="13" fill="url(#bulbGlow)"/>
  </g></g>
  <ellipse cx="600" cy="330" rx="560" ry="330" fill="url(#bulbGlow)"/>
  <g fill="#ffe6a8">
    ${[[420, 210], [560, 300], [700, 190], [820, 330], [500, 430], [940, 260], [300, 320], [760, 470]]
      .map(([x, y], i) => `<circle class="dust" style="animation-delay:${i * 1.35}s" cx="${x}" cy="${y}" r="2.4"/>`).join('')}
  </g>
  <rect width="1280" height="720" fill="url(#vignette)" pointer-events="none"/>

  <!-- hotspots: what the cursor can touch -->
  ${hotspot('window', 'Arched window', '<rect class="hit" x="92" y="66" width="172" height="338" rx="80"/>')}
  ${hotspot('coat', 'Coat on the stand', '<rect class="hit" x="8" y="168" width="92" height="226" rx="16"/>')}
  ${hotspot('bookshelf', 'Bookshelf', '<rect class="hit" x="298" y="118" width="184" height="286" rx="8"/>')}
  ${hotspot('dark-shelf', 'The dark bottom shelf', '<rect class="hit" x="298" y="404" width="184" height="136" rx="8"/>')}
  ${hotspot('clock-ticking', 'The large clock', '<circle class="hit" cx="608" cy="158" r="84"/>')}
  ${hotspot('clock-stopped', 'Two stopped clocks', '<rect class="hit" x="682" y="74" width="188" height="140" rx="18"/>')}
  ${hotspot('gears', 'Wall gears', '<rect class="hit" x="618" y="272" width="196" height="150" rx="18"/>')}
  ${hotspot('painting', 'Portrait of Elias Vane', '<rect class="hit" x="872" y="80" width="126" height="166" rx="8"/>')}
  ${hotspot('lantern', 'Oil lantern', '<rect class="hit" x="160" y="340" width="76" height="116" rx="12"/>')}
  ${hotspot('papers', 'Papers on the desk', '<rect class="hit" x="252" y="408" width="168" height="50" rx="10"/>')}
  ${hotspot('drawer', 'Desk drawer', '<rect class="hit" x="168" y="470" width="166" height="68" rx="8"/>')}
  ${hotspot('musicbox', 'Music box', '<rect class="hit" x="628" y="244" width="122" height="92" rx="10"/>')}
  ${hotspot('teapot', 'Teapot on the stove', '<rect class="hit" x="612" y="336" width="146" height="70" rx="14"/>')}
  ${hotspot('stove', 'Iron stove', '<rect class="hit" x="618" y="406" width="168" height="166" rx="16"/>')}
  ${hotspot('cat', 'Sleeping cat', '<ellipse class="hit" cx="516" cy="648" rx="86" ry="40"/>')}
  ${hotspot('floorboard', 'A floorboard by the rug', '<path class="hit" d="M792 590 L932 590 L948 628 L782 628 Z"/>')}
  ${hotspot('armchair', 'Armchair', '<rect class="hit" x="880" y="450" width="156" height="172" rx="20"/>')}
  ${hotspot('door', 'The door', '<rect class="hit" x="1060" y="100" width="188" height="462" rx="8"/>')}
  ${hotspot('keypad', 'Keypad lock', '<rect class="hit" x="1000" y="266" width="56" height="98" rx="10"/>')}
  ${hotspot('dials', 'The three symbol dials', '<rect class="hit" x="1078" y="192" width="152" height="62" rx="16"/>')}
  ${hotspot('chain', 'Chain and padlock', '<rect class="hit" x="1060" y="288" width="190" height="116" rx="16"/>')}
  </svg>`;
}
