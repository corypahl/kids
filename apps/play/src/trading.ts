export type Rarity = 'common' | 'rare' | 'ultra';
export type Fidget = { id: string; name: string; icon: string; color: string; rarity: Rarity; points: number };
export const fidgets: Fidget[] = [
  { id:'pops', name:'Rainbow Popper', icon:'🌈', color:'#f6c55f', rarity:'common', points:1 },
  { id:'spinner', name:'Star Spinner', icon:'⭐', color:'#ffb8c7', rarity:'common', points:1 },
  { id:'squish', name:'Cloud Squishy', icon:'☁️', color:'#bbdefe', rarity:'common', points:1 },
  { id:'cube', name:'Jelly Cube', icon:'🧊', color:'#b5dddb', rarity:'common', points:1 },
  { id:'slime', name:'Grape Slime', icon:'🍇', color:'#cbb9fd', rarity:'rare', points:2 },
  { id:'paw', name:'Kitty Paw', icon:'🐾', color:'#ffbfca', rarity:'rare', points:2 },
  { id:'unicorn', name:'Unicorn Squeeze', icon:'🦄', color:'#e4c5ff', rarity:'rare', points:2 },
  { id:'dino', name:'Dino Pop', icon:'🦕', color:'#bbf2c4', rarity:'rare', points:2 },
  { id:'galaxy', name:'Galaxy Putty', icon:'🌌', color:'#b9bff9', rarity:'ultra', points:3 },
  { id:'dragon', name:'Dragon Squishy', icon:'🐉', color:'#fac39f', rarity:'ultra', points:3 },
  { id:'gem', name:'Crystal Popper', icon:'💎', color:'#b7eafa', rarity:'ultra', points:3 },
  { id:'mermaid', name:'Mermaid Tail', icon:'🧜', color:'#a6eedf', rarity:'ultra', points:3 },
];

const STARTER = ['pops', 'spinner', 'squish', 'cube'];
export function readCollection(child: string): string[] {
  try {
    const item: unknown = JSON.parse(localStorage.getItem('kids-play-fidgets-' + child) || 'null');
    if (Array.isArray(item)) {
      const allowed = new Set(fidgets.map(f => f.id));
      const ids = [...new Set(item.filter((x): x is string => typeof x === 'string' && allowed.has(x)))].slice(0, 12);
      if (ids.length) return ids;
    }
  } catch { /* invalid local draft */ }
  return STARTER;
}
export function saveCollection(child: string, ids: string[]) {
  try { localStorage.setItem('kids-play-fidgets-' + child, JSON.stringify(ids)); } catch { /* storage unavailable */ }
}
export function chooseOffer(owned: string[], offering: string): Fidget | null {
  const options = fidgets.filter(f => !owned.includes(f.id) && f.id !== offering);
  return options.length ? options[Math.floor(Math.random() * options.length)] : null;
}
