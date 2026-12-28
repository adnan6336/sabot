import { MODES, Mode } from './sim'; import { LARGE, PITCH, SMALL } from './mapdata';
/** battlefields that take turns in a game */
export const turns = (m: Mode): string[] => MODES[m].on === 'ball' ? [...PITCH] : [...SMALL];
/** all that can be chosen for it */
export const places = (m: Mode): string[] => MODES[m].on === 'ball' ? [...PITCH] : MODES[m].on === 'small' ? [...SMALL] : [...SMALL, ...LARGE];
/** the wanted battlefield, if the game can be played there */
export const fits = (m: Mode, map?: string | null): string | undefined => map && places(m).includes(map) ? map : undefined;
