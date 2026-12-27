// O cartão-postal da viagem: foto do lugar, ou da viagem, ou a bandeira.
import { TRIP_PHOTOS } from './archetypes.js';
import { flagImg } from './flags.js';

export function sceneSvg({ city, id, flag }) {
  const photo = TRIP_PHOTOS[city] ?? TRIP_PHOTOS[id];
  return photo ? `<img src="${photo}" alt="" width="960" height="432">` : flagImg(flag, 'scene-flag');
}
