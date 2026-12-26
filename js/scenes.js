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

  d2: uid => sky(uid, '#4aa8dc', '#ffe3a6')
    + '<circle cx="318" cy="46" r="24" fill="#fff4c9"/><path d="M0 118c70-52 150-60 230-28s120 20 170 4v86H0z" fill="#8cb7a0"/>'
    + each([[14,96,40,34],[60,78,38,48],[104,66,42,54],[152,70,36,56],[194,84,44,48],[244,98,38,40],[288,100,46,40],[340,92,50,46]], ([x,y,w,h], i) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${['#fff8ea','#f7d9c4','#fdeeb8','#e3f0f7'][i % 4]}"/><path d="M${x - 4} ${y}l${w / 2 + 4}-15 ${w / 2 + 4} 15z" fill="#d8653f"/><rect x="${x + 8}" y="${y + 11}" width="8" height="12" fill="#3f7ca3"/><rect x="${x + w - 16}" y="${y + 11}" width="8" height="12" fill="#3f7ca3"/>`)
    + '<path d="M0 138h400v42H0z" fill="#d9c9ac"/><path d="M0 168h400" stroke="#8f7f66" stroke-width="3"/><path d="M190 96l14-12" stroke="#40342a" stroke-width="2"/>'
    + '<rect x="146" y="100" width="106" height="62" rx="9" fill="#ffc62b"/><rect x="146" y="136" width="106" height="8" fill="#fff8ea"/>'
    + each([154,178,202,226], x => `<rect x="${x}" y="109" width="18" height="21" rx="3" fill="#28506b"/>`) + each([168,230], x => `<circle cx="${x}" cy="163" r="8" fill="#40342a"/>`),

  d3: uid => sky(uid, '#5f8fc7', '#f6cfc0')
    + '<path d="M0 126l50-42 30 18 46-54 30 34 26-62 18 30 14-38 26 62 30-24 40 50 40-22 50 48v54H0z" fill="#8590b5"/>'
    + '<path d="M182 20l18 30 14-38 26 62-16-8-12 18-14-20-14 14-10-10z" fill="#fff"/><path d="M126 48l30 34-14 2-12-10-14 14-8-20zM310 100l-40-50-16 14 14 6 6 14 14-2z" fill="#f4f6ff"/>'
    + '<path d="M0 142c60-26 120-22 190-8s140 10 210-12v58H0z" fill="#35655c"/><path d="M96 180c10-26 70-34 128-32s96 14 104 32z" fill="#7cc4d6"/><path d="M150 164h70M190 172h80" stroke="#d8f1f5" stroke-width="3" stroke-linecap="round"/>'
    + '<path d="M44 168l28-40 28 40z" fill="#ff8a3d"/><path d="M72 128l10 40H62z" fill="#7a3414"/>'
    + each([[340,150],[362,142],[384,152],[14,154]], ([x,y]) => `<path d="M${x} ${y - 30}l11 34h-22z" fill="#1f463f"/>`),

  d4: uid => sky(uid, '#24506e', '#ffb37a')
    + '<circle cx="86" cy="104" r="22" fill="#fff0c4"/><path d="M0 118h400v20H0z" fill="#4b5664"/><path d="M0 128h400" stroke="#ffd23f" stroke-width="3" stroke-dasharray="22 16"/>'
    + '<g transform="rotate(-9 230 74)"><path d="M112 78c0-12 14-18 34-18h130c22 0 42 8 50 20-8 8-26 12-50 12H146c-20 0-34-4-34-14z" fill="#fff"/><path d="M116 72L98 34h22l28 28z" fill="#ff6b57"/><path d="M196 80h50l-34 42h-20z" fill="#cdd7e2"/><path d="M296 66h16l10 9h-26z" fill="#24506e"/>'
    + each([164,182,200,218,236,254,272], x => `<rect x="${x}" y="67" width="8" height="9" rx="3" fill="#24506e"/>`) + '</g>'
    + each([0,133,266,396], x => `<rect x="${x}" width="6" height="146" fill="#1d2329"/>`)
    + '<path d="M0 144h400v36H0z" fill="#1d2329"/>' + each([30,78,126,250,298,346], x => `<rect x="${x}" y="138" width="40" height="22" rx="6" fill="#ffd23f"/><rect x="${x}" y="158" width="40" height="8" rx="3" fill="#b98f14"/>`)
};

let n = 0;
export const sceneSvg = id => `<svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[id](`sky${n++}`)}</svg>`;
