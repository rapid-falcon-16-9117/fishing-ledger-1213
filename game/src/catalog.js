// Lantern Ledger catalog: every countable thing in the lake lives here —
// 12 species, 4 baits, 3 fishing spots, 6 shop upgrades, 5 day quests.

export const SPECIES_TABLE = [
  { id: 'minnow',   name: 'Pebble Minnow',   rarity: 'Common',    kg: [0.1, 0.4],  coinsPerKg: 18,  hue: '#9fd8e8', spots: [0, 1, 2], baits: [0, 1, 2, 3], fight: 0.15 },
  { id: 'perch',    name: 'Lantern Perch',   rarity: 'Common',    kg: [0.4, 1.2],  coinsPerKg: 26,  hue: '#f2c14e', spots: [0, 1],    baits: [0, 1, 2],    fight: 0.30 },
  { id: 'dace',     name: 'Silver Dace',     rarity: 'Common',    kg: [0.3, 0.9],  coinsPerKg: 24,  hue: '#cfd8dc', spots: [0, 2],    baits: [0, 2, 3],    fight: 0.28 },
  { id: 'trout',    name: 'Ember Trout',     rarity: 'Uncommon',  kg: [0.8, 2.4],  coinsPerKg: 44,  hue: '#e8763a', spots: [1, 2],    baits: [1, 2, 3],    fight: 0.48 },
  { id: 'koi',      name: 'Ember Koi',       rarity: 'Rare',      kg: [2.0, 5.2],  coinsPerKg: 72,  hue: '#ff7043', spots: [0, 1],    baits: [2, 3],       fight: 0.62 },
  { id: 'pike',     name: 'Reed Pike',       rarity: 'Uncommon',  kg: [1.5, 4.5],  coinsPerKg: 48,  hue: '#7cb342', spots: [0, 2],    baits: [1, 3],       fight: 0.66 },
  { id: 'catfish',  name: 'Mudbell Catfish', rarity: 'Uncommon',  kg: [2.5, 7.0],  coinsPerKg: 40,  hue: '#8d6e63', spots: [2],       baits: [0, 3],       fight: 0.58 },
  { id: 'moonfish', name: 'Moonscale Bream', rarity: 'Rare',      kg: [1.2, 3.0],  coinsPerKg: 84,  hue: '#b39ddb', spots: [1, 2],    baits: [2, 3],       fight: 0.55 },
  { id: 'sturgeon', name: 'Old Ledger Sturgeon', rarity: 'Epic',  kg: [6.0, 14.0], coinsPerKg: 96,  hue: '#546e7a', spots: [2],       baits: [3],          fight: 0.88 },
  { id: 'glass',    name: 'Glass Eel',       rarity: 'Rare',      kg: [0.6, 1.8],  coinsPerKg: 110, hue: '#80deea', spots: [1],       baits: [2],          fight: 0.70 },
  { id: 'sunfish',  name: 'Dawn Sunfish',    rarity: 'Uncommon',  kg: [0.5, 1.6],  coinsPerKg: 52,  hue: '#ffd54f', spots: [0, 1],    baits: [0, 1, 2],    fight: 0.40 },
  { id: 'wraith',   name: 'Wraith Carp',     rarity: 'Legendary', kg: [4.0, 9.5],  coinsPerKg: 180, hue: '#4a148c', spots: [1, 2],    baits: [3],          fight: 0.95 },
];

export const BAIT_SHELF = [
  { name: 'Worm',        price: 0,   lure: 1.0, note: 'free, honest' },
  { name: 'Cricket',     price: 6,   lure: 1.3, note: 'perch love it' },
  { name: 'Glow Moth',   price: 14,  lure: 1.7, note: 'rare fish rise' },
  { name: 'Golden Corn', price: 30,  lure: 2.3, note: 'legends sniff' },
];

export const FISHING_SPOTS = [
  { name: 'Willow Dock',  depth: 'shallow 2m', sky: ['#ffd9a0', '#ff9e7d'], water: ['#2e8b9a', '#14586b'], sunY: 150 },
  { name: 'Lantern Cove', depth: 'mid 6m',     sky: ['#f7b267', '#c65d7b'], water: ['#27708c', '#0f4258'], sunY: 205 },
  { name: 'Deep Ledger',  depth: 'deep 14m',   sky: ['#5b6abf', '#2c2a5e'], water: ['#1b4f72', '#0a2e44'], sunY: 120 },
];

export const SHOP_UPGRADES = [
  { id: 'rod2',    name: 'Bamboo Rod II',   price: 180, effect: '+25% reel power' },
  { id: 'rod3',    name: 'Carbon Rod III',  price: 520, effect: '+60% reel power' },
  { id: 'line',    name: 'Braided Line',    price: 240, effect: 'tension forgives' },
  { id: 'lantern', name: 'Bright Lantern',  price: 150, effect: 'rare fish +40%' },
  { id: 'basket',  name: 'Big Basket',      price: 120, effect: 'log holds 24' },
  { id: 'boots',   name: 'Dawn Boots',      price: 90,  effect: 'day starts 05:30' },
];

export const DAY_QUESTS = [
  { text: 'Catch 5 fish before noon',      reward: 60 },
  { text: 'Land a fish over 3 kg',         reward: 90 },
  { text: 'Find 3 different species',      reward: 80 },
  { text: 'Earn 300 coins in one day',     reward: 120 },
  { text: 'Catch a Rare or better fish',   reward: 150 },
];

export function rarityColor(rarity) {
  return { Common: '#b0bec5', Uncommon: '#81c784', Rare: '#64b5f6', Epic: '#ba68c8', Legendary: '#ffd54f' }[rarity] || '#fff';
}

export function priceOfCatch(species, kilograms) {
  return Math.round(species.coinsPerKg * kilograms);
}
