// Shared choices and colors.

export const THEMES = {
  sky:    { label: 'Sky',    ar: 'سماء',  rim: '#3aa8f0', rim2: '#ffd23f', accent: '#2b7bd6', soft: '#e3f3ff' },
  mint:   { label: 'Mint',   ar: 'نعناع', rim: '#2cc6a0', rim2: '#ff8a65', accent: '#14967a', soft: '#ddf8f0' },
  coral:  { label: 'Coral',  ar: 'مرجان', rim: '#ff7b6b', rim2: '#3aa8f0', accent: '#e0574a', soft: '#ffe9e4' },
  sun:    { label: 'Sun',    ar: 'شمس',   rim: '#ffbf1f', rim2: '#2cc6a0', accent: '#d69200', soft: '#fff5d6' },
  saudi:  { label: 'Green',  ar: 'أخضر',  rim: '#0f8a4a', rim2: '#ffffff', accent: '#006c35', soft: '#e0f4e8' },
};

export const BUTTERFLY_COLORS = {
  orange: { label: 'Orange', ar: 'برتقالي', a: '#ff8a1f', b: '#ffc14d' },
  blue:   { label: 'Blue',   ar: 'أزرق',   a: '#2f8cff', b: '#8fd0ff' },
  pink:   { label: 'Pink',   ar: 'وردي',   a: '#ff5fa2', b: '#ffb3d1' },
  purple: { label: 'Purple', ar: 'بنفسجي', a: '#8a5cf6', b: '#c9b3ff' },
  yellow: { label: 'Yellow', ar: 'أصفر',   a: '#ffc400', b: '#fff08a' },
};

// Every tile set uses color names a child knows.
export const NAMED = {
  Red: '#f2303a', Orange: '#ff8200', Yellow: '#ffcc00', Green: '#12b05a', Blue: '#1f8fff',
  Purple: '#8a4dff', Pink: '#ff4fa3', White: '#f4f7fb',
};
export const NAMED_AR = {
  Red: 'أحمر', Orange: 'برتقالي', Yellow: 'أصفر', Green: 'أخضر', Blue: 'أزرق', Purple: 'بنفسجي', Pink: 'وردي', White: 'أبيض',
};

export const TILE_SETS = {
  rainbow: { label: 'Rainbow', ar: 'قوس قزح', names: ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple'] },
  ocean:   { label: 'Ocean',   ar: 'بحر',     names: ['Blue', 'Green', 'White', 'Purple'] },
  candy:   { label: 'Candy',   ar: 'حلوى',    names: ['Pink', 'Yellow', 'Blue', 'Purple'] },
  saudi:   { label: 'Green',   ar: 'أخضر',    names: ['Green', 'White', 'Yellow', 'Orange'] },
};

export function tileColorName(set, n) {
  const s = TILE_SETS[set] || TILE_SETS.rainbow;
  return s.names[(n - 1) % s.names.length];
}

export const DEFAULT_CHOICES = {
  name: '',
  park: '',
  theme: 'sky',
  butterfly: 'orange',
  tiles: 'rainbow',
  why: {},
};

export const KIDS = [
  { id: 'sara', name: 'Sara', shirt: '#ff7eb6', skin: '#f3c49b', hair: '#5a3825', girl: true },
  { id: 'omar', name: 'Omar', shirt: '#3aa8f0', skin: '#c98d5f', hair: '#2b1c14', wheelchair: true },
  { id: 'adam', name: 'Adam', shirt: '#ffb31f', skin: '#e9b48a', hair: '#7a4a24', cap: '#2fbf71' },
];
