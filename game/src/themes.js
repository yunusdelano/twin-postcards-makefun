// Twin Postcards: Archipelago Atlas — the 24 fictional postcard scenes.
// Every place is invented; each theme carries its own sky/sea/land palette,
// a backdrop "kind" (which layered landscape the artwork draws) and a pool
// of object types that belong in that place.

export const TYPE_ZONE = {
  kite: 'sky', balloon: 'sky', bird: 'sky', lantern: 'sky', flag: 'sky',
  palm: 'mid', pine: 'mid', banyan: 'mid', house: 'mid', stiltHouse: 'mid',
  lighthouse: 'mid', windmill: 'mid', marketStall: 'mid', templeGate: 'mid',
  pagoda: 'mid', fountain: 'mid', signpost: 'mid', umbrella: 'mid',
  sailboat: 'low', canoe: 'low', ferry: 'low', train: 'low', bicycle: 'low',
  cart: 'low', crab: 'low', turtle: 'low', cat: 'low', goat: 'low',
  barrel: 'low', crate: 'low', jar: 'low', anchor: 'low', buoy: 'low',
  shell: 'low', flower: 'low', mushroom: 'low', fish: 'low', teapot: 'low',
};

export const OBJECT_TYPES = Object.keys(TYPE_ZONE);

// sky: [top, horizon] gradient. sea/land: lower bands. accent: UI + roofs.
export const THEMES = [
  { id: 'harbor', name: 'Coral Harbor', place: 'Port Sagu', kind: 'harbor', sky: ['#7ec8e3', '#ffe3b3'], sea: '#1d7a8c', land: '#e8c98a', accent: '#d9534f', sun: [540, 78], pool: ['sailboat', 'ferry', 'lighthouse', 'palm', 'house', 'kite', 'bird', 'barrel', 'crate', 'buoy', 'flag', 'canoe', 'cat', 'lantern'] },
  { id: 'floating-market', name: 'Floating Market', place: 'Kala River', kind: 'river', sky: ['#a8d8ea', '#fff3c4'], sea: '#3a9ad9', land: '#8fbf6f', accent: '#e67e22', sun: [96, 70], pool: ['canoe', 'marketStall', 'umbrella', 'jar', 'crate', 'palm', 'lantern', 'bird', 'flower', 'teapot', 'cat', 'flag', 'stiltHouse'] },
  { id: 'lighthouse-point', name: 'Lighthouse Point', place: 'Cape Lontar', kind: 'cliff', sky: ['#5b8dd9', '#f7c8a0'], sea: '#155e75', land: '#7a9e5f', accent: '#c0392b', sun: [560, 110], pool: ['lighthouse', 'sailboat', 'pine', 'house', 'bird', 'buoy', 'anchor', 'shell', 'crab', 'flag', 'kite', 'barrel'] },
  { id: 'rice-terraces', name: 'Rice Terraces', place: 'Uma Steps', kind: 'terraces', sky: ['#8fd0f0', '#eaf7c8'], sea: '#7fc8a9', land: '#5da85c', accent: '#b7791f', sun: [120, 66], pool: ['stiltHouse', 'palm', 'goat', 'cart', 'kite', 'bird', 'flower', 'mushroom', 'signpost', 'umbrella', 'jar', 'banyan'] },
  { id: 'kite-festival', name: 'Kite Festival', place: 'Windy Padang', kind: 'meadow', sky: ['#6fb7e8', '#ffe9c9'], sea: '#a8d08d', land: '#79b657', accent: '#8e44ad', sun: [320, 60], pool: ['kite', 'balloon', 'bird', 'flag', 'umbrella', 'bicycle', 'cat', 'flower', 'marketStall', 'lantern', 'cart', 'banyan'] },
  { id: 'coastal-railway', name: 'Coastal Railway', place: 'Tanjung Line', kind: 'railway', sky: ['#87b5d6', '#ffd9a8'], sea: '#2a7f9e', land: '#c9a86a', accent: '#34495e', sun: [540, 72], pool: ['train', 'signpost', 'palm', 'house', 'sailboat', 'bird', 'crate', 'barrel', 'bicycle', 'flag', 'lantern', 'goat'] },
  { id: 'spice-garden', name: 'Spice Garden', place: 'Nutmeg Hollow', kind: 'garden', sky: ['#9fd8c9', '#fff0b8'], sea: '#6ab04c', land: '#4e8d4e', accent: '#a0522d', sun: [100, 76], pool: ['banyan', 'flower', 'mushroom', 'jar', 'teapot', 'cat', 'bird', 'marketStall', 'umbrella', 'cart', 'lantern', 'palm'] },
  { id: 'fishing-village', name: 'Fishing Village', place: 'Batu Karang', kind: 'harbor', sky: ['#f2a65a', '#ffe8c2'], sea: '#20708c', land: '#dcb87e', accent: '#1f6f5b', sun: [90, 120], pool: ['stiltHouse', 'canoe', 'fish', 'crab', 'barrel', 'crate', 'anchor', 'buoy', 'cat', 'lantern', 'palm', 'flag'] },
  { id: 'volcano-lake', name: 'Volcano Lake', place: 'Lake Api', kind: 'volcano', sky: ['#7a9cc6', '#f5d7a1'], sea: '#3d8fa8', land: '#6f9e63', accent: '#922b21', sun: [550, 66], pool: ['canoe', 'pine', 'house', 'bird', 'fish', 'turtle', 'flower', 'signpost', 'kite', 'goat', 'mushroom'] },
  { id: 'night-bazaar', name: 'Night Bazaar', place: 'Pasar Malam Ria', kind: 'bazaar', sky: ['#2c3e70', '#7a4a7e'], sea: '#4a3a6b', land: '#5b4a7a', accent: '#f1c40f', sun: [548, 72], night: true, pool: ['lantern', 'marketStall', 'teapot', 'jar', 'flag', 'cat', 'umbrella', 'bicycle', 'crate', 'balloon', 'signpost', 'flower'] },
  { id: 'mangrove', name: 'Mangrove Maze', place: 'Sungai Bakau', kind: 'river', sky: ['#a3d9b1', '#f2f7c8'], sea: '#2e7d6b', land: '#4e7a45', accent: '#e67e22', sun: [320, 62], pool: ['canoe', 'banyan', 'bird', 'turtle', 'fish', 'crab', 'mushroom', 'flower', 'stiltHouse', 'lantern', 'jar'] },
  { id: 'temple-gate', name: 'Temple Gate', place: 'Pura Angin', kind: 'temple', sky: ['#f7b267', '#fde8c8'], sea: '#8fbf6f', land: '#6fa85c', accent: '#7d3c1a', sun: [320, 84], pool: ['templeGate', 'pagoda', 'lantern', 'flower', 'cat', 'bird', 'umbrella', 'jar', 'signpost', 'banyan', 'flag'] },
  { id: 'pearl-divers', name: 'Pearl Divers Bay', place: 'Teluk Mutiara', kind: 'bay', sky: ['#63c7d8', '#e0f7e8'], sea: '#14819e', land: '#eed9a4', accent: '#d3547a', sun: [110, 68], pool: ['canoe', 'sailboat', 'turtle', 'fish', 'shell', 'crab', 'buoy', 'palm', 'umbrella', 'anchor', 'bird'] },
  { id: 'windmill-isle', name: 'Windmill Isle', place: 'Pulau Angin', kind: 'meadow', sky: ['#8ecae6', '#fff3c4'], sea: '#219ebc', land: '#90be6d', accent: '#bc4749', sun: [540, 70], pool: ['windmill', 'house', 'goat', 'cart', 'flower', 'kite', 'bird', 'bicycle', 'barrel', 'flag', 'mushroom'] },
  { id: 'tea-highlands', name: 'Tea Highlands', place: 'Bukit Teh', kind: 'terraces', sky: ['#a8c8e8', '#eef7d8'], sea: '#7fb069', land: '#55883f', accent: '#6a4c2f', sun: [96, 64], pool: ['house', 'pine', 'teapot', 'cart', 'goat', 'bird', 'flower', 'signpost', 'umbrella', 'kite', 'mushroom'] },
  { id: 'coral-reef', name: 'Coral Reef Shallows', place: 'Karang Warna', kind: 'reef', sky: ['#7fd4e8', '#d8f7e8'], sea: '#0e7c9c', land: '#f0dca8', accent: '#e85d75', sun: [320, 58], pool: ['fish', 'turtle', 'shell', 'crab', 'buoy', 'canoe', 'palm', 'umbrella', 'bird', 'anchor', 'flower'] },
  { id: 'old-town', name: 'Old Town Lane', place: 'Kota Tua Mini', kind: 'town', sky: ['#92b4d8', '#fdebd0'], sea: '#b8a888', land: '#c9b088', accent: '#9c4221', sun: [548, 74], pool: ['house', 'bicycle', 'lantern', 'marketStall', 'cat', 'signpost', 'flag', 'crate', 'teapot', 'flower', 'cart'] },
  { id: 'waterfall', name: 'Waterfall Camp', place: 'Curug Sembilan', kind: 'waterfall', sky: ['#8fd0e0', '#e8f7d8'], sea: '#35a0b8', land: '#4e8d5a', accent: '#2a6f97', sun: [100, 66], pool: ['pine', 'banyan', 'house', 'mushroom', 'flower', 'turtle', 'bird', 'jar', 'signpost', 'cat', 'kite'] },
  { id: 'salt-flats', name: 'Salt Flat Mirrors', place: 'Garam Putih', kind: 'flats', sky: ['#a8d0f0', '#fde8d8'], sea: '#cfe8f0', land: '#f2e8d8', accent: '#c46a3a', sun: [320, 70], pool: ['windmill', 'cart', 'goat', 'kite', 'bird', 'barrel', 'signpost', 'house', 'flag', 'bicycle', 'flower'] },
  { id: 'bamboo-bridge', name: 'Bamboo Bridge', place: 'Jembatan Bambu', kind: 'river', sky: ['#9fd8b8', '#f7f0c8'], sea: '#3a9a8c', land: '#5d9e57', accent: '#8a6d2f', sun: [540, 68], pool: ['banyan', 'canoe', 'bicycle', 'goat', 'bird', 'flower', 'lantern', 'jar', 'cat', 'mushroom', 'stiltHouse'] },
  { id: 'lantern-festival', name: 'Lantern Festival', place: 'Sungai Lentera', kind: 'bazaar', sky: ['#3a3a72', '#b85c7a'], sea: '#2a4a7a', land: '#4a3a5e', accent: '#ffb347', sun: [92, 70], night: true, pool: ['lantern', 'canoe', 'flag', 'marketStall', 'teapot', 'cat', 'bird', 'flower', 'umbrella', 'balloon', 'jar'] },
  { id: 'coffee-port', name: 'Coffee Port', place: 'Pelabuhan Kopi', kind: 'harbor', sky: ['#c8a87a', '#fde8c8'], sea: '#5a7a8c', land: '#a8885e', accent: '#5d3a1a', sun: [548, 96], pool: ['ferry', 'crate', 'barrel', 'cart', 'house', 'sailboat', 'cat', 'flag', 'lantern', 'bicycle', 'signpost'] },
  { id: 'orchid-cliff', name: 'Orchid Cliff', place: 'Tebing Anggrek', kind: 'cliff', sky: ['#a8c8f0', '#fde8f0'], sea: '#2a7a9e', land: '#6a9e6a', accent: '#b03a7a', sun: [110, 72], pool: ['flower', 'pine', 'bird', 'kite', 'house', 'goat', 'mushroom', 'shell', 'sailboat', 'umbrella', 'cat'] },
  { id: 'starlight-pier', name: 'Starlight Pier', place: 'Dermaga Bintang', kind: 'pier', sky: ['#232a5e', '#5e4a8a'], sea: '#1d3a6b', land: '#3a3358', accent: '#ffd166', sun: [540, 66], night: true, pool: ['lighthouse', 'sailboat', 'lantern', 'buoy', 'anchor', 'cat', 'fish', 'flag', 'barrel', 'crate', 'bird'] },
];

export const PALETTES = [
  ['#d9534f', '#f2b138', '#2a9d8f', '#4361ee', '#e76f51', '#7b5ea7'],
  ['#e63946', '#f4a261', '#2a9d8f', '#264653', '#e9c46a', '#bc6c25'],
  ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#f15bb5'],
  ['#c75146', '#ead2ac', '#4281a4', '#48a9a6', '#e4b363', '#7a6c5d'],
];
