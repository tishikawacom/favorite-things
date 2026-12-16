import './style.css';

const icons = {
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24"><path d="m12 3 .85 4.15L17 8l-4.15.85L12 13l-.85-4.15L7 8l4.15-.85L12 3ZM18.5 13l.55 2.45L21.5 16l-2.45.55L18.5 19l-.55-2.45L15.5 16l2.45-.55.55-2.45Z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
  dots: '<svg viewBox="0 0 24 24"><circle cx="8" cy="6" r="1.3"/><circle cx="16" cy="6" r="1.3"/><circle cx="8" cy="12" r="1.3"/><circle cx="16" cy="12" r="1.3"/><circle cx="8" cy="18" r="1.3"/><circle cx="16" cy="18" r="1.3"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM15 3v5h4M9 13h6M9 17h6"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24"><path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4V4Z"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></svg>',
};

const initial = {
  active: '映画',
  categories: [
    { name: '映画', emoji: '🎬', color: 'violet', items: [
      { title: '花束みたいな恋をした', note: '何度観ても、日常のディテールに心がほどける。' },
      { title: 'リトル・ミス・サンシャイン', note: '家族で旅をするロードムービー。音楽も大好き。' },
      { title: 'グランド・ブダペスト・ホテル', note: '色彩と小物の世界観をずっと眺めていたい。' },
      { title: 'her／世界でひとつの彼女', note: '静かな余韻が残る。' },
      { title: 'パターソン', note: '' },
    ]},
    { name: 'カフェ', emoji: '☕', color: 'peach', items: [{title:'Kissa 1900',note:'クリームソーダが好き。'}, {title:'FUGLEN',note:''}, {title:'喫茶 宝石箱',note:''}] },
    { name: '音楽', emoji: '♫', color: 'blue', items: [{title:'Lamp',note:'雨の日に聴きたい。'}, {title:'mitsume',note:''}, {title:'Cero',note:''}] },
    { name: '本', emoji: '✦', color: 'yellow', items: [{title:'夜は短し歩けよ乙女',note:''}, {title:'さみしい夜にはペンを持て',note:''}] },
  ]
};

let state = JSON.parse(localStorage.getItem('favory-data') || 'null') || initial;
let selected = null;
let sheetMode = null;
const app = document.querySelector('#app');

const esc = (s) => String(s).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const save = () => localStorage.setItem('favory-data', JSON.stringify(state));
const current = () => state.categories.find(c => c.name === state.active) || state.categories[0];
const icon = (name) => icons[name] || '';

function render() {
  const cat = current();
  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <button class="icon-btn soft" aria-label="メニュー">${icon('menu')}</button>
        <div class="brand"><span>favory</span><i></i></div>
        <div class="top-actions"><button class="icon-btn soft" aria-label="ハイライト">${icon('sparkle')}</button><button class="avatar">m</button></div>
      </header>
      <main>
        <section class="intro">
          <div><p class="eyebrow">MY LITTLE ARCHIVE</p><h1>好きなものを、<br><em>好きな順</em>に。</h1></div>
          <p class="intro-copy">気分が動いた瞬間を、<br>あなたらしい順番で残そう。</p>
        </section>
        <section class="category-section">
          <div class="section-head"><h2>カテゴリー</h2><button id="add-category" class="text-button">新しくつくる ${icon('plus')}</button></div>
          <div class="category-rail" id="category-rail">
            ${state.categories.map(c => `<button class="category-card ${c.name === cat.name ? 'active' : ''} ${c.color}" data-category="${esc(c.name)}"><span class="cat-emoji">${c.emoji}</span><strong>${esc(c.name)}</strong><small>${c.items.length} items</small><span class="cat-arrow">${icon('arrow')}</span></button>`).join('')}
            <button class="new-card" id="new-card">${icon('plus')}<span>カテゴリーを追加</span></button>
          </div>
        </section>
        <section class="ranking-section">
          <div class="ranking-top">
            <div><p class="eyebrow">RANKING / ${esc(cat.name).toUpperCase()}</p><h2>${cat.emoji} ${esc(cat.name)} の好きなもの</h2></div>
            <div class="segmented" role="group"><button class="active">ランキング</button><button id="list-mode">リスト</button></div>
          </div>
          <p class="hint"><span>${icon('dots')}</span> カードをドラッグして、好きな順番に並べよう</p>
          <div class="ranking-grid" id="ranking-grid">
            ${cat.items.map((item, i) => itemCard(item, i)).join('')}
            <button class="add-item-card" id="add-item"><span>${icon('plus')}</span><strong>好きなものを追加</strong><small>タイトルだけでもOK</small></button>
          </div>
        </section>
        <section class="footnote"><span class="rule"></span><p>好きなものは、変わっていい。</p><span class="rule"></span></section>
      </main>
      <nav class="bottom-nav"><button class="nav-item active">${icon('grid')}<span>コレクション</span></button><button class="nav-item">${icon('heart')}<span>お気に入り</span></button><button class="nav-item">${icon('bookmark')}<span>あとで</span></button><button class="nav-item">${icon('chart')}<span>ふりかえる</span></button></nav>
      <div class="fab-wrap"><div class="fab-menu" id="fab-menu"><button data-fab="item">${icon('note')} 好きなもの</button><button data-fab="category">${icon('grid')} カテゴリー</button></div><button class="fab" id="fab" aria-label="追加">${icon('plus')}</button></div>
    </div>
    ${sheetMode ? sheet() : ''}
    ${selected ? detailCard() : ''}
    <div class="toast" id="toast"></div>`;
  bind();
}

function itemCard(item, i) {
  const rank = i + 1;
  return `<article class="rank-card rank-${rank}" draggable="true" data-index="${i}" tabindex="0">
    <div class="rank-num">${String(rank).padStart(2,'0')}</div><button class="drag-handle" aria-label="ドラッグ">${icon('dots')}</button>
    <div class="rank-content"><span class="mini-label">${rank === 1 ? 'TOP FAVORITE' : `NO. ${rank}`}</span><h3>${esc(item.title)}</h3>${item.note ? `<p>${esc(item.note)}</p>` : '<p class="empty-note">メモを追加できます</p>'}</div>
    <span class="open-detail">${icon('arrow')}</span>
  </article>`;
}

function detailCard() {
  const item = current().items[selected];
  return `<div class="modal-backdrop" id="detail-backdrop"><article class="detail-card"><button class="close" data-close>${icon('close')}</button><span class="detail-rank">${String(selected + 1).padStart(2,'0')} / ${current().items.length}</span><h2>${esc(item.title)}</h2><div class="detail-line"></div><label>MEMO<textarea id="note-field" placeholder="好きな理由、思い出、また触れたいこと…">${esc(item.note || '')}</textarea></label><div class="detail-actions"><button class="standard-button ghost" data-close>閉じる</button><button class="standard-button primary" id="save-note">${icon('check')} 保存する</button></div></article></div>`;
}

function sheet() {
  const isCat = sheetMode === 'category';
  return `<div class="modal-backdrop" id="sheet-backdrop"><section class="sheet"><button class="close" data-close>${icon('close')}</button><p class="eyebrow">NEW ${isCat ? 'CATEGORY' : 'FAVORITE'}</p><h2>${isCat ? '新しいカテゴリー' : '好きなものを追加'}</h2><p class="sheet-desc">${isCat ? 'テーマは自由。あとからいつでも変えられます。' : `「${esc(current().name)}」に追加します。`}</p><label>名前<input id="entry-name" autofocus placeholder="${isCat ? '例：旅先、香り、ゲーム' : '例：おばけキャロット'}"></label>${!isCat ? '<label>ひとことメモ <span>任意</span><textarea id="entry-note" placeholder="好きな理由など"></textarea></label>' : '<div class="emoji-pick"><span>アイコン</span><div>' + ['✦','☕','🎬','♫','✿','⌂','◌','★'].map((e,i)=>`<button class="emoji-choice ${i===0?'selected':''}" data-emoji="${e}">${e}</button>`).join('') + '</div></div>'}<button class="standard-button primary full" id="submit-entry">追加する ${icon('arrow')}</button></section></div>`;
}

function bind() {
  document.querySelectorAll('[data-category]').forEach(b => b.onclick = () => { state.active = b.dataset.category; selected = null; save(); render(); });
  document.querySelectorAll('#add-category,#new-card').forEach(b => b.onclick = () => { sheetMode = 'category'; render(); });
  document.querySelector('#add-item').onclick = () => { sheetMode = 'item'; render(); };
  document.querySelector('#fab').onclick = () => document.querySelector('#fab-menu').classList.toggle('show');
  document.querySelectorAll('[data-fab]').forEach(b => b.onclick = () => { sheetMode = b.dataset.fab === 'category' ? 'category' : 'item'; render(); });
  document.querySelectorAll('.rank-card').forEach(card => {
    card.onclick = e => { if (!e.target.closest('.drag-handle')) { selected = Number(card.dataset.index); render(); }};
    card.onkeydown = e => { if (e.key === 'Enter') { selected = Number(card.dataset.index); render(); }};
    card.ondragstart = e => { card.classList.add('dragging'); e.dataTransfer.setData('text/plain', card.dataset.index); };
    card.ondragend = () => card.classList.remove('dragging');
    card.ondragover = e => { e.preventDefault(); card.classList.add('drag-over'); };
    card.ondragleave = () => card.classList.remove('drag-over');
    card.ondrop = e => { e.preventDefault(); card.classList.remove('drag-over'); const from=Number(e.dataTransfer.getData('text/plain')); const to=Number(card.dataset.index); if(from!==to){ const [m]=current().items.splice(from,1); current().items.splice(to,0,m); save(); render(); showToast('ランキングを更新しました'); }};
  });
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { selected = null; sheetMode = null; render(); });
  document.querySelector('#detail-backdrop')?.addEventListener('click', e => { if(e.target.id === 'detail-backdrop'){ selected = null; render(); }});
  document.querySelector('#sheet-backdrop')?.addEventListener('click', e => { if(e.target.id === 'sheet-backdrop'){ sheetMode = null; render(); }});
  document.querySelectorAll('.emoji-choice').forEach(b=>b.onclick=()=>{document.querySelectorAll('.emoji-choice').forEach(x=>x.classList.remove('selected'));b.classList.add('selected')});
  document.querySelector('#submit-entry')?.addEventListener('click', () => { const name=document.querySelector('#entry-name').value.trim(); if(!name) return showToast('名前を入力してください'); if(sheetMode==='category'){state.categories.push({name,emoji:document.querySelector('.emoji-choice.selected').dataset.emoji,color:['peach','blue','yellow','violet'][state.categories.length%4],items:[]});state.active=name}else{current().items.push({title:name,note:document.querySelector('#entry-note').value.trim()})} save(); sheetMode=null;render();showToast('追加しました'); });
  document.querySelector('#save-note')?.addEventListener('click', () => { current().items[selected].note = document.querySelector('#note-field').value.trim(); save(); selected=null; render(); showToast('メモを保存しました'); });
}
function showToast(message){ setTimeout(()=>{const t=document.querySelector('#toast'); if(t){t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}},40); }
render();
