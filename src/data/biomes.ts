// The scenery. Each biome has a sky (top and bottom colour), four hill layers from far to near, a ground colour
// and an accent. Midillion's own palettes.

export type Biome = {
  id: string;
  name: string;
  sky: readonly [string, string];
  layers: readonly [string, string, string, string];
  ground: string;
  accent: string;
};

export const BIOMES: readonly Biome[] = [
  {id: 'forest', name: 'Forest', sky: ['#9fd8e8', '#e6f4d2'], layers: ['#7fb59a', '#4f9a76', '#2f7a56', '#1c5a40'], ground: '#2a3d22', accent: '#f2c94c'},
  {id: 'desert', name: 'Desert', sky: ['#f6c177', '#fbe6b8'], layers: ['#e8b27a', '#d99a5c', '#c47f45', '#a8632f'], ground: '#8f4f26', accent: '#2e86ab'},
  {id: 'tundra', name: 'Tundra', sky: ['#b9d4e8', '#eef6fb'], layers: ['#cfe3ef', '#a9c8dd', '#86abc6', '#5f88a8'], ground: '#e9f1f7', accent: '#d9482b'},
  {id: 'jungle', name: 'Jungle', sky: ['#7bd3c4', '#d1f0b4'], layers: ['#58b368', '#2f9a54', '#1c7a46', '#0f5a36'], ground: '#10402a', accent: '#ff6f91'},
  {id: 'volcano', name: 'Volcano', sky: ['#5a2a3a', '#e0743f'], layers: ['#7a3a3a', '#5e2a2f', '#432026', '#2c151b'], ground: '#1d0f13', accent: '#ffd166'},
  {id: 'savanna', name: 'Savanna', sky: ['#f9d776', '#fff1c2'], layers: ['#d8b86a', '#bf9a4c', '#9f7a35', '#7d5a24'], ground: '#5e4318', accent: '#3a7d44'},
  {id: 'swamp', name: 'Swamp', sky: ['#a8c7a0', '#dbe8c4'], layers: ['#7f9f7a', '#5f8466', '#476a52', '#2e4d3d'], ground: '#22362c', accent: '#e0a458'},
  {id: 'canyon', name: 'Canyon', sky: ['#f4a28c', '#fbd9b8'], layers: ['#d98068', '#c0654f', '#a14c3c', '#7e362b'], ground: '#5e251f', accent: '#3d6d8f'},
];
