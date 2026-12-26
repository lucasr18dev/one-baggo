// Um cartão-postal por destino: dá sentido à mala e marca cada dia na memória.
// Fotos no recorte padrão de 400×180, com até 960×432 para telas de alta densidade.
// Um imprevisto pode ter foto própria (chave = id do imprevisto); sem ela, vale a do destino.
export const PHOTOS = {
  d1: 'img/scenes/d1.webp',
  d2: 'img/scenes/d2.webp',
  d3: 'img/scenes/d3.webp',
  d4: 'img/scenes/d4.webp'
};

export const sceneSvg = (dayId, tenId) => `<img src="${PHOTOS[tenId] ?? PHOTOS[dayId]}" alt="" width="960" height="432">`;
