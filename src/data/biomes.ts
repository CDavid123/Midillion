// The scenery. Each biome has a sky (top and bottom colour), four hill layers from far to near, a ground colour
// and an accent. Midillion's own palettes.

export type PropKind =
  | 'pine' | 'round-tree' | 'palm' | 'cactus' | 'rock' | 'acacia' | 'reed' | 'mesa' | 'volcano'
  | 'bush' | 'flowers' | 'mushroom' | 'bones' | 'iceblock' | 'deadtree' | 'termite' | 'boulder' | 'fern'
  | 'windmill' | 'cabin' | 'pyramid' | 'igloo' | 'temple' | 'lavafall' | 'baobab' | 'stilthut' | 'arch';
export type BackdropKind = 'hills' | 'peaks' | 'dunes' | 'cone' | 'mesas' | 'canopy';
export type GroundKind = 'flowers' | 'pebbles' | 'lava' | 'puddles' | 'drifts' | 'cracks' | 'roots';
export type FaunaKind = 'deer' | 'camel' | 'fox' | 'heron' | 'sheep' | 'antelope';
export type ParticleKind = 'snow' | 'embers' | 'dust' | 'pollen' | 'fireflies';

export type Biome = {
  id: string;
  name: string;
  sky: readonly [string, string];
  layers: readonly [string, string, string, string];
  ground: string;
  accent: string;
  /** Scenery standing on the hills: the kinds that appear, a dark and a light colour for them, and whether they carry snow. */
  props: readonly PropKind[];
  flora: readonly [string, string];
  snow?: boolean;
  /** Drifting things in the air, and whether light rays fall through the scene. */
  particles: ParticleKind;
  rays?: boolean;
  /** How dramatic the biome is, 0 (calm plains) to 5 (volcano). A day's route goes from calm to dramatic. */
  interest: number;
  /** The far skyline, the one-off landmark, what lies on the ground, the animals on the hills, and the sun (height as a share of the screen, size, colour). */
  backdrop: BackdropKind;
  landmark: PropKind;
  groundDetail: GroundKind;
  fauna: FaunaKind;
  sun: {y: number; r: number; color: string};
};

export const BIOMES: readonly Biome[] = [
  {id: 'plains', name: 'Plains', sky: ['#a8d8f0', '#e8f6ff'], layers: ['#bfe0a0', '#a6d08a', '#8cc070', '#6fa85a'], ground: '#4f8a3a', accent: '#ffe066', props: ['round-tree', 'bush', 'flowers', 'round-tree'], flora: ['#2f7a3a', '#5fb060'], particles: 'pollen', interest: 0, backdrop: 'hills', landmark: 'windmill', groundDetail: 'flowers', fauna: 'sheep', sun: {y: 0.17, r: 7, color: '#fff1b8'}},
  {id: 'forest', name: 'Forest', sky: ['#9fd8e8', '#e6f4d2'], layers: ['#7fb59a', '#4f9a76', '#2f7a56', '#1c5a40'], ground: '#2a3d22', accent: '#f2c94c', props: ['pine', 'round-tree', 'mushroom', 'pine', 'fern', 'bush'], flora: ['#1f5a3a', '#4f9f66'], particles: 'pollen', rays: true, interest: 1, backdrop: 'peaks', landmark: 'cabin', groundDetail: 'roots', fauna: 'deer', sun: {y: 0.16, r: 6, color: '#fff3c4'}},
  {id: 'desert', name: 'Desert', sky: ['#f6c177', '#fbe6b8'], layers: ['#e8b27a', '#d99a5c', '#c47f45', '#a8632f'], ground: '#8f4f26', accent: '#2e86ab', props: ['cactus', 'rock', 'bones', 'cactus', 'boulder', 'deadtree'], flora: ['#2f6b3b', '#6fae62'], particles: 'dust', interest: 3, backdrop: 'dunes', landmark: 'pyramid', groundDetail: 'cracks', fauna: 'camel', sun: {y: 0.14, r: 10, color: '#fff0c0'}},
  {id: 'tundra', name: 'Tundra', sky: ['#b9d4e8', '#eef6fb'], layers: ['#cfe3ef', '#a9c8dd', '#86abc6', '#5f88a8'], ground: '#e9f1f7', accent: '#d9482b', props: ['pine', 'rock', 'iceblock', 'boulder', 'deadtree'], flora: ['#2f5f55', '#f2f8ff'], snow: true, particles: 'snow', interest: 2, backdrop: 'peaks', landmark: 'igloo', groundDetail: 'drifts', fauna: 'fox', sun: {y: 0.22, r: 5, color: '#f4fbff'}},
  {id: 'jungle', name: 'Jungle', sky: ['#7bd3c4', '#d1f0b4'], layers: ['#58b368', '#2f9a54', '#1c7a46', '#0f5a36'], ground: '#10402a', accent: '#ff6f91', props: ['palm', 'round-tree', 'fern', 'palm', 'bush', 'flowers'], flora: ['#0e6a3a', '#38b86a'], particles: 'pollen', rays: true, interest: 4, backdrop: 'canopy', landmark: 'temple', groundDetail: 'roots', fauna: 'heron', sun: {y: 0.15, r: 7, color: '#fffbd0'}},
  {id: 'volcano', name: 'Volcano', sky: ['#5a2a3a', '#e0743f'], layers: ['#7a3a3a', '#5e2a2f', '#432026', '#2c151b'], ground: '#1d0f13', accent: '#ffd166', props: ['volcano', 'rock', 'deadtree', 'boulder', 'bones'], flora: ['#2a1a1f', '#ff7a2a'], particles: 'embers', interest: 5, backdrop: 'cone', landmark: 'lavafall', groundDetail: 'lava', fauna: 'fox', sun: {y: 0.3, r: 11, color: '#ff9a5a'}},
  {id: 'savanna', name: 'Savanna', sky: ['#f9d776', '#fff1c2'], layers: ['#d8b86a', '#bf9a4c', '#9f7a35', '#7d5a24'], ground: '#5e4318', accent: '#3a7d44', props: ['acacia', 'rock', 'termite', 'bush', 'acacia', 'deadtree'], flora: ['#6b5a20', '#a8963c'], particles: 'dust', interest: 2, backdrop: 'hills', landmark: 'baobab', groundDetail: 'pebbles', fauna: 'antelope', sun: {y: 0.2, r: 12, color: '#fff2b0'}},
  {id: 'swamp', name: 'Swamp', sky: ['#a8c7a0', '#dbe8c4'], layers: ['#7f9f7a', '#5f8466', '#476a52', '#2e4d3d'], ground: '#22362c', accent: '#e0a458', props: ['reed', 'round-tree', 'deadtree', 'mushroom', 'reed', 'fern'], flora: ['#2f4f3a', '#86a876'], particles: 'fireflies', rays: true, interest: 3, backdrop: 'canopy', landmark: 'stilthut', groundDetail: 'puddles', fauna: 'heron', sun: {y: 0.18, r: 6, color: '#f4f6d0'}},
  {id: 'canyon', name: 'Canyon', sky: ['#f4a28c', '#fbd9b8'], layers: ['#d98068', '#c0654f', '#a14c3c', '#7e362b'], ground: '#5e251f', accent: '#3d6d8f', props: ['mesa', 'cactus', 'boulder', 'deadtree', 'rock', 'bones'], flora: ['#7e362b', '#c86a52'], particles: 'dust', interest: 4, backdrop: 'mesas', landmark: 'arch', groundDetail: 'cracks', fauna: 'antelope', sun: {y: 0.16, r: 9, color: '#ffe6c0'}},
];
