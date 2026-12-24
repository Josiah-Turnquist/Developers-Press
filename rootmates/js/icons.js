/* Hand drawn icons for tools and menus. All are 64 by 64. */
(function (G) {
  'use strict';
  const K = '#33190f', line = `stroke="${K}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"`;
  const svg = body => `<svg viewBox="0 0 64 64" aria-hidden="true"><g ${line} fill="none">${body}</g></svg>`;
  const f = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const plain = (d, fill) => `<path d="${d}" fill="${fill}" stroke="none"/>`;
  G.icons = {
    finger: svg(f('M17 22h30v14q0 9-9 9H26q-9 0-9-9z', '#7ccb48') + f('M17 28v26q0 6 5.5 6t5.5-6V34z', '#7ccb48') + f('M28 32v9q0 5 4 5t4-5v-9zM36 32v8q0 5 4 5t4-5v-8zM44 30v7q0 4 3 4t3-4v-9l-3-3z', '#93dd5c') + f('M15 6h34v14q-17 5-34 0z', '#ffcf45') + plain('M20 9h5v8l-5-.6z', '#ffeaa0')),
    water: svg('<path d="M44 26q15-8 15 8 0 12-14 14"/>' + `<path d="M44 26q15-8 15 8 0 12-14 14" stroke="#2f9ab8" stroke-width="0"/>` + f('M25 40L10 25l-4 4 15 23z', '#48b6d3') + f('M3 27l10-10 4 5L7 32z', '#a6e4f0') + f('M22 26h24l3 28q-15 6-30 0z', '#48b6d3') + plain('M27 30h5l1 21-6-1z', '#a6e4f0') + `<ellipse cx="34" cy="26" rx="12" ry="4.5" fill="#2f86a3"/>` + '<path d="M24 24q2-16 12-15 8 1 9 14"/>'),
    food: svg(f('M20 24h24q5 3 5 9v21q0 6-6 6H21q-6 0-6-6V33q0-6 5-9z', '#fff6dc') + f('M15 36h34v15H15z', '#7ccb48') + f('M24 12h16v12H24z', '#f0684f') + f('M27 5h10v7H27z', '#ffcf45') + f('M25 48q-1-10 14-10 0 10-14 10z', '#fffbe8')),
    snip: svg(f('M29 33L14 5q-5 9 6 27z', '#dfe8ec') + f('M35 33L50 5q5 9-6 27z', '#c3d0d6') + `<circle cx="18" cy="49" r="9.5" fill="#f0684f"/><circle cx="46" cy="49" r="9.5" fill="#f0684f"/><circle cx="18" cy="49" r="3.6" fill="#fff1cf"/><circle cx="46" cy="49" r="3.6" fill="#fff1cf"/>` + f('M24 41l8-12 8 12-4 4-4-6-4 6z', '#f0684f') + `<circle cx="32" cy="34" r="2" fill="${K}"/>`),
    spray: svg(f('M20 30h22q6 5 6 13v11q0 6-6 6H22q-6 0-6-6V42q0-8 4-12z', '#9fdcf2') + f('M17 44h30v10q0 5-5 5H22q-5 0-5-5z', '#8fd16a') + f('M24 21h14v9H24z', '#ffcf45') + f('M14 8h26q8 2 8 11l-8 2H22l-3-5h-5z', '#f0684f') + f('M8 9h6v7H8z', '#ffcf45') + f('M38 21q0 6 6 9', 'none') + plain('M23 35q-3 3-3 7h4q0-4 3-7z', '#fff')),
    trowel: svg(f('M22 30h20q3 14-10 30-13-16-10-30z', '#cfdbe0') + plain('M30 34h4v18l-2 3-2-3z', '#fff') + f('M29 20h6v11h-6z', '#93a3aa') + f('M26 4q6-3 12 0l-1 17H27z', '#e4904a') + '<path d="M27 13h10"/>'),
    glove: svg(f('M20 27h24l-3 23H23z', '#d9743f') + f('M17 20h30v8H17z', '#f09a63') + f('M32 20q-13-1-13-14 13 0 13 14zM32 20Q31 8 45 5q1 14-13 15z', '#7ccb48') + f('M14 47L4 55l10 7v-4h36v4l10-7-10-8v5H14z', '#ffcf45')),
    shop: svg(f('M10 28h44v30H10z', '#fff1cf') + f('M34 36h13v22H34z', '#e4904a') + f('M16 36h12v11H16z', '#9fdcf2') + f('M8 8h48l4 17q-5 7-9.3 0-4.7 7-9.4 0-4.6 7-9.3 0-4.7 7-9.4 0-4.6 7-9.3 0Q9 32 4 25z', '#f0684f') + f('M22.5 8h9.500v17q-5 7-9.4 0-2 3-4 0zM42 8h5l3.7 17q-4.7 7-9.4 0z', '#fff6dc')),
    book: svg(f('M32 15Q20 7 5 11v41q15-4 27 4 12-8 27-4V11q-15-4-27 4z', '#fff6dc') + '<path d="M32 15v41"/>' + f('M12 38q-1-15 14-16 1 16-14 16z', '#7ccb48') + '<path d="M39 24q6-3 13-2M39 33q6-3 13-2M39 42q6-3 13-2" stroke-width="3"/>'),
    today: svg(f('M10 12h44v46H10z', '#e4a45c') + f('M16 19h32v33H16z', '#fff6dc') + f('M23 6h18v11H23z', '#cfdbe0') + '<path d="M21 35l8 8 14-16" stroke="#3f9b37" stroke-width="6"/>'),
    gear: svg(f('M27 5h10l2 8 5 2 7-4 7 7-4 7 2 5 8 2v10l-8 2-2 5 4 7-7 7-7-4-5 2-2 8H27l-2-8-5-2-7 4-7-7 4-7-2-5-8-2V32l8-2 2-5-4-7 7-7 7 4 5-2z', '#c3d0d6').replace('/>', ' transform="translate(5.5 5.5) scale(.83)"/>') + '<circle cx="32" cy="34" r="8.5" fill="#fff6dc"/>'),
    coin: svg('<circle cx="32" cy="32" r="26" fill="#ffc52e"/><circle cx="32" cy="32" r="17.5" fill="#ffe88a" stroke="none"/>' + f('M22 43q-4-22 21-22 1 23-21 22z', '#5cb340')),
    streak: svg(f('M33 4q3 10 12 18 9 9 9 20 0 18-22 18T10 42q0-10 8-17 1 6 5 8 0-18 10-29z', '#ff8a2b') + f('M23 50q-3-19 18-21 3 21-18 21z', '#8ed64f') + '<path d="M20 55l12-14" stroke-width="3"/>'),
    star: svg(f('M32 4l8.5 18 19.5 2.5-14.3 13.700L49.4 58 32 48.3 14.6 58l3.7-19.800L4 24.5 23.5 22z', '#ffcf45')),
    rain: svg(f('M6 16h52v11q-6 5 0 10v11H6V37q6-5 0-10z', '#9fdcf2') + f('M32 20q9 10 9 16t-9 6.500q-9-.5-9-6.500t9-16z', '#3b97cf') + '<path d="M50 20v24" stroke-dasharray="1 7"/>'),
    soil: svg(f('M14 12h36l4 44q-22 7-44 0z', '#c98a4b') + f('M14 12q18 7 36 0l-2-7q-16 5-32 0z', '#e4a45c') + f('M16 27h32l2 20q-18 5-36 0z', '#fff6dc') + f('M25 43q-2-13 14-13 1 14-14 13z', '#7ccb48')),
    jar: svg(f('M16 16h32q6 6 6 14v22q0 7-7 7H17q-7 0-7-7V30q0-8 6-14z', '#d9f3f7') + plain('M12 34h40v18q0 5-5 5H17q-5 0-5-5z', '#6ec1da') + f('M15 6h34v10H15z', '#fff6dc') + '<path d="M32 26v14m0 0l-8 11m8-11v13m0-13l8 11" stroke="#fff6dc" stroke-width="4"/>'),
    pencil: svg(f('M10 54l4-15L42 9q4-3 9 2t2 9L25 50z', '#ffcf45') + f('M10 54l4-15 11 11z', '#fff1cf')),
    close: svg('<path d="M16 16l32 32M48 16L16 48" stroke-width="8"/>'),
    sound: svg(f('M8 24h12l16-13v42L20 40H8z', '#ffcf45') + '<path d="M44 23q6 9 0 18M51 15q12 17 0 34"/>'),
    mute: svg(f('M8 24h12l16-13v42L20 40H8z', '#d8cbb4') + '<path d="M44 25l13 14M57 25L44 39"/>'),
    medal: svg(f('M18 4h12l6 22H26zM46 4H34l-6 22h10z', '#f0684f') + '<circle cx="32" cy="41" r="19" fill="#ffcf45"/>' + f('M24 49q-3-17 16-18 2 19-16 18z', '#7ccb48')),
    lock: svg(f('M12 28h40v30H12z', '#e4a45c') + '<path d="M20 28V18q0-12 12-12t12 12v10"/><circle cx="32" cy="41" r="4" fill="#33190f"/><path d="M32 43v7"/>'),
    moon: svg(f('M42 6q-22 2-22 25t24 26Q12 65 7 36 6 8 42 6z', '#ffe88a')),
    lamp: svg(f('M8 22h48v12H8z', '#e9eef0') + f('M13 34h38v7H13z', '#fff3a0') + '<path d="M20 22V6M44 22V6M18 48l-3 9M32 48v10M46 48l3 9"/>')
  };
})(globalThis.Rootmates = globalThis.Rootmates || {});
