// Bandeiras (country-flag-icons, MIT) e a cor da tela tirada delas. Recebe só o código do país, ex.: 'br'.
const LIB = 'https://cdn.jsdelivr.net/npm/country-flag-icons@1.6.20/3x2/';

const flagUrl = code => `${LIB}${code.toUpperCase()}.svg`;
export const flagImg = (code, cls = 'flag') => `<img class="${cls}" src="${flagUrl(code)}" alt="" onerror="this.remove()">`;

// Matiz (0 a 359) que mais aparece nos pixels RGBA, ou null se tudo for branco, preto ou cinza.
export function mainHue(pixels) {
  const area = new Array(360).fill(0);
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = pixels.slice(i, i + 3);
    const max = Math.max(r, g, b), span = max - Math.min(r, g, b);
    if (span < 60) continue;
    const h = max === r ? (g - b) / span : max === g ? 2 + (b - r) / span : 4 + (r - g) / span;
    const hue = Math.round(h * 60 + 360) % 360;
    // Vermelho vale metade: é a cor do aviso de erro, então a outra cor da bandeira tem preferência.
    area[hue] += hue < 20 || hue > 335 ? .5 : 1;
  }
  const best = area.indexOf(Math.max(...area));
  return area[best] ? best : null;
}

const hues = new Map();
async function readHue(code) {
  const svg = await (await fetch(flagUrl(code))).text();
  const img = new Image();
  // Sem largura e altura no SVG, há navegador que desenha um canvas vazio.
  img.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg', '<svg width="60" height="40"'));
  await img.decode();
  const ctx = Object.assign(document.createElement('canvas'), { width: 60, height: 40 }).getContext('2d');
  ctx.drawImage(img, 0, 0, 60, 40);
  return mainHue(ctx.getImageData(0, 0, 60, 40).data);
}

let wearing = null;
// Só a matiz vem da bandeira; claro e escuro ficam no CSS, para o texto branco ser sempre legível.
export async function wearFlag(code) {
  if (wearing === code) return;
  wearing = code;
  if (!hues.has(code)) hues.set(code, await readHue(code).catch(() => null)); // sem internet, fica a cor atual
  const hue = hues.get(code);
  if (wearing !== code || hue === null) return;
  document.body.style.setProperty('--hue', hue);
  document.body.classList.add('flagged');
}
