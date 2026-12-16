const paths={
  star:'<path d="m12 2 2.5 6.7L21 12l-6.5 3.3L12 22l-2.5-6.7L3 12l6.5-3.3L12 2Z"/>',
  food:'<path d="M5 3v6a3 3 0 0 0 6 0V3M8 3v18M18 3c-3 3-3 8 0 9v9M18 3v9"/>',
  film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5M16 4v5M8 15h8"/>',
  music:'<path d="M10 18V5l9-2v13M10 8l9-2"/><circle cx="7" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>',
  coffee:'<path d="M4 6h13v8a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V6ZM17 8h1a3 3 0 1 1 0 6h-1M3 21h16"/>',
  book:'<path d="M12 6c-3-3-6-3-9-2v14c3-1 6-1 9 2m0-14c3-3 6-3 9-2v14c-3-1-6-1-9 2m0-14v14"/>',
  heart:'<path d="M20.8 5.3a5.3 5.3 0 0 0-7.5 0L12 6.6l-1.3-1.3a5.3 5.3 0 0 0-7.5 7.5L12 21l8.8-8.2a5.3 5.3 0 0 0 0-7.5Z"/>',
  share:'<path d="M12 16V3m-4 4 4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  grip:'<circle cx="8" cy="5" r="1"/><circle cx="16" cy="5" r="1"/><circle cx="8" cy="12" r="1"/><circle cx="16" cy="12" r="1"/><circle cx="8" cy="19" r="1"/><circle cx="16" cy="19" r="1"/>',
  flip:'<path d="M5 15a7 7 0 0 0 12 2M19 9a7 7 0 0 0-12-2M16 17h2v-2M8 7H6v2"/>'
};
const legacy={'🍽️':'food','🍽':'food','🎬':'film','♫':'music','☕':'coffee','📚':'book','📖':'book','♥':'heart','❤️':'heart'};
export const names={star:'きらめき',food:'グルメ',film:'映画',music:'音楽',coffee:'カフェ',book:'本',heart:'お気に入り'};
export function iconName(value){return paths[value]&&names[value]?value:legacy[value]||'star'}
export function icon(value){return `<svg class="app-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[value]||paths.star}</svg>`}
