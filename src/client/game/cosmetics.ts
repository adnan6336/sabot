/** paint schemes, patterns, emblems: index order is part of the network format */
export interface Paint { id: string; name: string; c: [string, string, string, string]; lvl: number; price: number }
export const PAINTS: Paint[] = [
  { id: 'olive', name: 'Service olive', c: ['a3b35e', '6f8746', 'd3c283', '47563c'], lvl: 1, price: 0 }, { id: 'desert', name: 'Desert tan', c: ['eec07c', 'c98f58', 'fadfa6', '8d6244'], lvl: 1, price: 0 },
  { id: 'winter', name: 'Winter white', c: ['f4f7fb', 'b9c6da', 'ffffff', '7f90ae'], lvl: 1, price: 0 }, { id: 'forest', name: 'Forest', c: ['6fa45a', '437047', 'c9a46a', '31493a'], lvl: 2, price: 200 },
  { id: 'urban', name: 'Urban grey', c: ['a9b2c4', '717c96', 'd9dfea', '474f66'], lvl: 3, price: 250 }, { id: 'steppe', name: 'Steppe', c: ['d3c26e', '9b9350', 'efe2a0', '66633f'], lvl: 4, price: 300 },
  { id: 'clay', name: 'Red clay', c: ['e0815c', 'a9553f', 'f4b088', '6e3a35'], lvl: 5, price: 350 }, { id: 'night', name: 'Night blue', c: ['6a86c6', '45599c', 'a6bde8', '303c70'], lvl: 6, price: 450 },
  { id: 'sage', name: 'Sage', c: ['a9c49a', '76987a', 'd6e5c3', '4c6656'], lvl: 7, price: 450 }, { id: 'sand', name: 'Pale sand', c: ['f6dfae', 'd1b07c', 'fff2d0', '947a58'], lvl: 8, price: 500 },
  { id: 'asphalt', name: 'Asphalt', c: ['6b7186', '474c60', '969db3', '2e3144'], lvl: 9, price: 600 }, { id: 'rust', name: 'Primer red', c: ['d9604a', '97403c', 'f08f6e', '5c2c33'], lvl: 10, price: 700 },
  { id: 'sea', name: 'Coastal', c: ['5fb3b6', '37808d', 'a5dcd6', '275564'], lvl: 11, price: 700 }, { id: 'ochre', name: 'Ochre', c: ['f0b23f', 'bf7f2f', 'ffd97f', '7c5230'], lvl: 12, price: 800 },
  { id: 'bone', name: 'Bone', c: ['efe6d3', 'bdae98', 'fffaf0', '7d7066'], lvl: 14, price: 900 }, { id: 'parade', name: 'Parade green', c: ['3f9a68', '26644e', '7cc98b', 'ffd35c'], lvl: 16, price: 1200 },
];
export interface Pattern { id: string; name: string; skin: boolean; layer: number; scale: number; lvl: number; price: number; how?: string }
export const PATTERNS: Pattern[] = [
  { id: 'solid', name: 'Single colour', skin: false, layer: 0, scale: .16, lvl: 1, price: 0 }, { id: 'woodland', name: 'Woodland', skin: false, layer: 1, scale: .16, lvl: 1, price: 0 }, { id: 'digital', name: 'Digital', skin: false, layer: 2, scale: .16, lvl: 2, price: 250 }, { id: 'tiger', name: 'Tiger stripe', skin: false, layer: 3, scale: .16, lvl: 3, price: 300 },
  { id: 'splinter', name: 'Splinter', skin: false, layer: 4, scale: .16, lvl: 4, price: 350 }, { id: 'bands', name: 'Desert bands', skin: false, layer: 5, scale: .14, lvl: 1, price: 0 }, { id: 'brush', name: 'Winter brush', skin: false, layer: 6, scale: .15, lvl: 5, price: 400 }, { id: 'dazzle', name: 'Dazzle', skin: false, layer: 7, scale: .13, lvl: 7, price: 700 },
  { id: 'hex', name: 'Hex scale', skin: false, layer: 8, scale: .18, lvl: 8, price: 700 }, { id: 'blocks', name: 'City blocks', skin: false, layer: 9, scale: .15, lvl: 9, price: 800 }, { id: 'fleck', name: 'Flecktarn', skin: false, layer: 10, scale: .17, lvl: 10, price: 900 }, { id: 'contour', name: 'Contour lines', skin: false, layer: 11, scale: .15, lvl: 12, price: 1100 },
  { id: 'truckart', name: 'Truck art', skin: true, layer: 0, scale: .22, lvl: 1, price: 0, how: 'Win 5 battles' }, { id: 'frost', name: 'Hoarfrost', skin: true, layer: 4, scale: .20, lvl: 1, price: 0, how: 'Reach a 3-day streak' }, { id: 'ruin', name: 'Weathered ruin', skin: true, layer: 5, scale: .20, lvl: 1, price: 0, how: 'Block 50,000 damage' },
  { id: 'damascus', name: 'Damascus steel', skin: true, layer: 2, scale: .22, lvl: 1, price: 0, how: 'Destroy 100 tanks' }, { id: 'dragon', name: 'Dragon scale', skin: true, layer: 1, scale: .22, lvl: 1, price: 0, how: 'Earn 10 Ace medals' }, { id: 'kintsugi', name: 'Kintsugi', skin: true, layer: 3, scale: .22, lvl: 1, price: 0, how: 'Reach level 20' },
];
export const EMBLEMS = ['None', 'Snow leopard', 'Markhor', 'Scorpion', 'Falcon', 'Cobra', 'Crossed sabres', 'Gauntlet', 'Wolf', 'Shark', 'Spade', 'Compass', 'Bull', 'Phoenix', 'Knight', 'Winged dagger', 'Bear'];
export const EMBLEM_LVL = [1, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
/** how each tank leaves the workshop: paint and pattern, free on that tank */
export const FACTORY: Record<string, [number, number]> = { warden: [0, 1], borzoi: [1, 5], rampart: [6, 4], specter: [7, 2], kestrel: [12, 3], jackal: [13, 5], viper: [4, 8], halberd: [3, 6] };
/** cos = [paint, pattern, emblem (0 none), number, -, -] */
export const TEAM_COL = ['#7fb2d9', '#ff5b3a'];
