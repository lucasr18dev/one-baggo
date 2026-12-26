// Um cartão-postal por destino: dá sentido à mala e marca cada dia na memória.
const each = (list, fn) => list.map(fn).join('');
const sky = (id, a, b) => `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="180" fill="url(#${id})"/>`;

const ART = {
  d1: uid => sky(uid, '#33285c', '#c0638f')
    + each([[0,90,40],[44,70,34],[84,100,40],[128,60,30],[250,76,36],[292,54,42],[340,88,60]], ([x,y,w]) => `<rect x="${x}" y="${y}" width="${w}" height="120" fill="#6b4a86"/>`)
    + '<path d="M204 18l5 40 9 46 22 62h-16l-16-34h-8l-16 34h-16l22-62 9-46z" fill="#ff7a4d"/><path d="M196 74h16l2 9h-20zM187 108h34l3 10h-40z" fill="#fff1dc"/>'
    + each([[0,120,62],[70,132,52],[282,124,50],[338,112,62]], ([x,y,w]) => `<rect x="${x}" y="${y}" width="${w}" height="70" fill="#2a2150"/>`
      + each([0,1,2,3,4,5], i => `<rect x="${x + 9 + (i % 3) * 15}" y="${y + 10 + (i > 2) * 16}" width="8" height="9" fill="${i % 4 ? '#ffd27a' : '#5b4b8f'}"/>`))
    + '<rect y="164" width="400" height="16" fill="#1d1740"/><path d="M130 150a26 26 0 0 1 52 0z" fill="#ffd23f"/><path d="M156 150v20" stroke="#fff1dc" stroke-width="3"/>'
    + each(Array.from({ length: 34 }, (_, i) => [(i * 67) % 400, (i * 41) % 150]), ([x,y]) => `<path d="M${x} ${y}l-5 16" stroke="#d9d2ff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>`),

  d2: uid => sky(uid, '#2f9fd0', '#ffe3a6')
    + '<circle cx="312" cy="48" r="24" fill="#fff4c9"/><path d="M0 124h400v56H0z" fill="#3fb5b0"/>'
    + '<path d="M22 126c-4-40 4-84 26-92 24-6 34 30 40 92zM104 126c0-26 8-54 24-56 18 0 22 28 26 56zM336 126c0-44 8-78 28-82 20 0 28 36 30 82z" fill="#5f8f7a"/>'
    + '<path d="M30 62c2-16 10-28 18-28 14-4 24 8 30 30-8-6-14 4-22 0s-16 6-26-2zM110 92c4-14 10-22 18-22 10 0 16 8 19 20-8 4-28-4-37 2zM342 78c4-22 12-34 22-34 12 0 20 12 24 32-12-6-34 8-46 2z" fill="#35655c"/>'
    + '<path d="M0 158c70-12 130 10 210 0s130-10 190 2v20H0z" fill="#f2d9a0"/>'
    + '<path d="M120 122c18 22 40 26 80 26h50c26 0 46-14 60-48-18 20-34 26-60 26h-60c-34 0-54 2-70-4z" fill="#8a4b2a"/><path d="M126 130c40 6 120 4 166-6" stroke="#ffc62b" stroke-width="4" fill="none"/>'
    + '<path d="M168 126V96M232 126V96" stroke="#40342a" stroke-width="3"/><path d="M156 98c10-14 78-14 88 0z" fill="#ff6b57"/>'
    + each([['#ff6b57', 0], ['#ffd23f', 5], ['#fff8ea', 10]], ([c, y]) => `<path d="M${304 - y * .5} ${108 + y}l12 4" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`)
    + each([[30, 140], [84, 148], [330, 142], [366, 150]], ([x, y]) => `<path d="M${x} ${y}h20" stroke="#d8f1f5" stroke-width="3" stroke-linecap="round"/>`),

  d3: uid => sky(uid, '#5f8fc7', '#f6cfc0')
    + '<path d="M0 126l50-42 30 18 46-54 30 34 26-62 18 30 14-38 26 62 30-24 40 50 40-22 50 48v54H0z" fill="#8590b5"/>'
    + '<path d="M182 20l18 30 14-38 26 62-16-8-12 18-14-20-14 14-10-10z" fill="#fff"/><path d="M126 48l30 34-14 2-12-10-14 14-8-20zM310 100l-40-50-16 14 14 6 6 14 14-2z" fill="#f4f6ff"/>'
    + '<path d="M0 142c60-26 120-22 190-8s140 10 210-12v58H0z" fill="#35655c"/><path d="M96 180c10-26 70-34 128-32s96 14 104 32z" fill="#7cc4d6"/><path d="M150 164h70M190 172h80" stroke="#d8f1f5" stroke-width="3" stroke-linecap="round"/>'
    + '<path d="M44 168l28-40 28 40z" fill="#ff8a3d"/><path d="M72 128l10 40H62z" fill="#7a3414"/>'
    + each([[340,150],[362,142],[384,152],[14,154]], ([x,y]) => `<path d="M${x} ${y - 30}l11 34h-22z" fill="#1f463f"/>`),

  d4: uid => sky(uid, '#4aa8dc', '#ffe3a6')
    + '<circle cx="318" cy="46" r="24" fill="#fff4c9"/><path d="M0 118c70-52 150-60 230-28s120 20 170 4v86H0z" fill="#8cb7a0"/>'
    + each([[14,96,40,34],[60,78,38,48],[104,66,42,54],[152,70,36,56],[194,84,44,48],[244,98,38,40],[288,100,46,40],[340,92,50,46]], ([x,y,w,h], i) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${['#fff8ea','#f7d9c4','#fdeeb8','#e3f0f7'][i % 4]}"/><path d="M${x - 4} ${y}l${w / 2 + 4}-15 ${w / 2 + 4} 15z" fill="#d8653f"/><rect x="${x + 8}" y="${y + 11}" width="8" height="12" fill="#3f7ca3"/><rect x="${x + w - 16}" y="${y + 11}" width="8" height="12" fill="#3f7ca3"/>`)
    + '<path d="M0 138h400v42H0z" fill="#d9c9ac"/><path d="M0 168h400" stroke="#8f7f66" stroke-width="3"/><path d="M190 96l14-12" stroke="#40342a" stroke-width="2"/>'
    + '<rect x="146" y="100" width="106" height="62" rx="9" fill="#ffc62b"/><rect x="146" y="136" width="106" height="8" fill="#fff8ea"/>'
    + each([154,178,202,226], x => `<rect x="${x}" y="109" width="18" height="21" rx="3" fill="#28506b"/>`) + each([168,230], x => `<circle cx="${x}" cy="163" r="8" fill="#40342a"/>`)
};

let n = 0;
export const sceneSvg = id => `<svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[id](`sky${n++}`)}</svg>`;
