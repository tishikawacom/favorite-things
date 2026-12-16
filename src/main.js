import './style.css';
import './hierarchy.css';
import './polish.css';
import Sortable from 'sortablejs';
import { createSync } from './sync.js';
import { icon, iconName, names } from './icons.js';
import { createLink, readLink } from './share.js';

const seed={active:'グルメ',categories:[{name:'グルメ',emoji:'🍽️',activeSub:'ピザ',subcategories:[{name:'ピザ',items:[]},{name:'焼肉',items:[]}]},{name:'映画',emoji:'🎬',activeSub:'お気に入り',subcategories:[{name:'お気に入り',items:[{title:'花束みたいな恋をした',note:'日常のディテールが好き。'},{title:'リトル・ミス・サンシャイン',note:'家族で旅をするロードムービー。'}]}]}]};
function normalize(value){
  if(!value || !Array.isArray(value.categories)) return structuredClone(seed);
  const copy=structuredClone(value);
  for(const c of copy.categories){
    if(!Array.isArray(c.subcategories)) {
      c.subcategories=[{name:'お気に入り',items:Array.isArray(c.items)?c.items:[]}];
      delete c.items;
    }
    for(const s of c.subcategories) if(!Array.isArray(s.items)) s.items=[];
    if(!c.subcategories.some(s=>s.name===c.activeSub)) c.activeSub=c.subcategories[0]?.name||'';
  }
  if(!copy.categories.some(c=>c.name===copy.active)) copy.active=copy.categories[0]?.name||'';
  return copy;
}
let stored;try{stored=JSON.parse(localStorage.getItem('favory-data'))}catch{}
let data=normalize(stored),dialog=null;
const app=document.querySelector('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sync=createSync({getData:()=>data,setData:value=>{data=normalize(value);dialog=null;render()},fallback:()=>structuredClone(seed)});
const save=()=>sync.save(data);
const cat=()=>data.categories.find(c=>c.name===data.active);
const sub=()=>cat()?.subcategories.find(s=>s.name===cat().activeSub);
const safeUrl=s=>{try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
function thumbnail(x){const image=safeUrl(x.image);if(image)return image;try{const u=new URL(x.url),id=u.hostname==='youtu.be'?u.pathname.slice(1):u.hostname.endsWith('youtube.com')?u.searchParams.get('v'):null;return id&&/^[\w-]{11}$/.test(id)?`https://i.ytimg.com/vi/${id}/hqdefault.jpg`:''}catch{return ''}}
function dateLabel(x){if(!x.createdAt)return '追加日時 不明';const date=new Date(x.createdAt);return Number.isNaN(date.valueOf())?'追加日時 不明':'追加 '+new Intl.DateTimeFormat('ja-JP',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(date)}
function render(){
 const c=cat(),s=sub();
 app.innerHTML=`<main class="app"><header><div><span class="logo">favory<span class="logo-icon">${icon('star')}</span></span><p>MY RANKING</p></div></header>
 <section class="headline"><div><p class="eyebrow">COLLECTION</p><h1>好きなもの</h1></div><span class="count">${data.categories.length} categories</span></section>
 <p class="group-label">大カテゴリー</p><div class="categories">${data.categories.map(x=>`<button class="category ${x===c?'active':''}" data-category="${esc(x.name)}">${icon(iconName(x.emoji))}${esc(x.name)}<small>${x.subcategories.length}</small></button>`).join('')}<button class="category add-cat" id="add-category-rail" aria-label="大カテゴリーを追加">＋</button></div>
 ${c?`<div class="sub-heading"><div><p class="group-label">中カテゴリー</p><h2>${icon(iconName(c.emoji))} ${esc(c.name)}</h2></div><button class="round more" id="edit-category" aria-label="大カテゴリーを編集">•••</button></div><div class="subcategories">${c.subcategories.map(x=>`<button class="sub-category ${x===s?'active':''}" data-sub="${esc(x.name)}">${esc(x.name)} <small>${x.items.length}</small></button>`).join('')}<button class="sub-category add-sub" id="add-sub">＋ 追加</button></div>
 ${s?`<section class="ranking"><div class="ranking-heading"><div><p class="eyebrow">YOUR RANKING</p><h2>${esc(s.name)}</h2><p class="sub">${s.items.length} items</p></div><div class="ranking-actions"><button class="round more" id="share-list" aria-label="リストを共有">${icon('share')}</button><button class="round more" id="edit-sub" aria-label="中カテゴリーを編集">•••</button></div></div><div class="guide"><span>${icon('grip')}</span> つまんで並べ替え <span class="guide-right">タップで詳細</span></div><div id="list" class="list">${s.items.map((x,i)=>card(x,i)).join('')}</div>${!s.items.length?'<div class="empty">まだアイテムがありません</div>':''}<button class="add-item" id="add-item"><span>＋</span> 好きなものを追加</button></section>`:'<div class="empty">中カテゴリーを追加してください</div>'}`:'<div class="empty">大カテゴリーを追加してください</div>'}<footer>favory <span class="logo-icon">${icon('star')}</span></footer></main>${dialog?form():''}`;
 bind();
}
function card(x,i){const image=thumbnail(x),url=safeUrl(x.url);return `<article class="card-wrap" data-index="${i}"><div class="flip-card"><div class="face front"><button class="handle" aria-label="並べ替え">${icon('grip')}</button><span class="number">${String(i+1).padStart(2,'0')}</span><button class="card-open" data-flip aria-expanded="false"><span class="item-title">${esc(x.title)}</span><span class="item-sub">${esc(dateLabel(x))}</span></button><button class="flip-button" data-flip aria-label="詳細を見る">${icon('flip')}</button></div><div class="face back"><button class="back-body" data-flip aria-label="カードを戻す"><span class="back-label">MEMO <span>${icon('flip')}</span></span><strong>${esc(x.title)}</strong><span class="memo">${esc(x.note||'メモはありません')}</span><span class="item-date">${esc(dateLabel(x))}</span></button>${image?`<img class="thumb" src="${esc(image)}" alt="" referrerpolicy="no-referrer" onerror="this.hidden=true">`:''}<div class="back-actions">${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">リンクを開く</a>`:''}<button data-edit="${i}">編集</button><button data-delete="${i}">削除</button></div></div></div></article>`}
function form(){
 const type=dialog.type,editing=dialog.index!==undefined,item=type==='category'?(editing?cat():{}):type==='sub'?(editing?sub():{}):(editing?sub().items[dialog.index]:{}),label=type==='category'?'大カテゴリー':type==='sub'?'中カテゴリー':'アイテム';
 return `<div class="overlay" id="overlay"><form class="sheet" id="form"><div class="sheet-top"><button type="button" class="cancel" id="cancel">キャンセル</button><strong>${label}${editing?'を編集':'を追加'}</strong><button class="save" type="submit">保存</button></div><label>名前<input name="title" required maxlength="100" value="${esc(type==='item'?item.title:item.name)}" placeholder="名前を入力"></label>${type==='category'?`<label>アイコン<select name="emoji">${Object.entries(names).map(([key,name])=>`<option value="${key}" ${key===iconName(item.emoji)?'selected':''}>${name}</option>`).join('')}</select></label>`:type==='item'?`<label>メモ<textarea name="note" rows="4" placeholder="メモを入力">${esc(item.note)}</textarea></label><label>リンク<input name="url" type="url" value="${esc(item.url)}" placeholder="https://"></label><label>画像URL <small>任意</small><input name="image" type="url" value="${esc(item.image)}" placeholder="https://"></label><p class="form-hint">YouTubeは自動でサムネイルを表示します。Googleマップなどは画像URLを追加できます。</p>`:''}${editing?`<button type="button" class="delete" id="delete">${label}を削除</button>`:''}</form></div>`;
}
function bind(){
 document.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{data.active=b.dataset.category;save();render()});
 document.querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{cat().activeSub=b.dataset.sub;save();render()});
 document.querySelectorAll('#add-category,#add-category-rail').forEach(b=>b.onclick=()=>{dialog={type:'category'};render()});
 document.querySelector('#edit-category')?.addEventListener('click',()=>{dialog={type:'category',index:0};render()});
 document.querySelector('#add-sub')?.addEventListener('click',()=>{dialog={type:'sub'};render()});
 document.querySelector('#edit-sub')?.addEventListener('click',()=>{dialog={type:'sub',index:0};render()});
 document.querySelector('#add-item')?.addEventListener('click',()=>{dialog={type:'item'};render()});
 document.querySelector('#share-list')?.addEventListener('click',openShare);
 document.querySelectorAll('[data-flip]').forEach(b=>b.onclick=()=>{const wrap=b.closest('.card-wrap');wrap.classList.toggle('flipped');wrap.querySelector('.card-open').setAttribute('aria-expanded',String(wrap.classList.contains('flipped')))});
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{dialog={type:'item',index:+b.dataset.edit};render()});
 document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>remove('item',+b.dataset.delete));
 const list=document.querySelector('#list');if(list)Sortable.create(list,{animation:220,handle:'.handle',ghostClass:'ghost',delay:120,delayOnTouchOnly:true,touchStartThreshold:4,onEnd:e=>{if(e.oldIndex===e.newIndex)return;const [x]=sub().items.splice(e.oldIndex,1);sub().items.splice(e.newIndex,0,x);save();render()}});
 document.querySelector('#cancel')?.addEventListener('click',()=>{dialog=null;render()});
 document.querySelector('#overlay')?.addEventListener('click',e=>{if(e.target.id==='overlay'){dialog=null;render()}});
 document.querySelector('#delete')?.addEventListener('click',()=>remove(dialog.type,dialog.index));
 document.querySelector('#form')?.addEventListener('submit',submit);
}
function remove(type,index){const message=type==='category'?'大カテゴリーとその中のすべてのデータを削除しますか？':type==='sub'?'中カテゴリーとその中のアイテムを削除しますか？':'このアイテムを削除しますか？';if(!confirm(message))return;if(type==='category'){data.categories=data.categories.filter(x=>x!==cat());data.active=data.categories[0]?.name||''}else if(type==='sub'){cat().subcategories=cat().subcategories.filter(x=>x!==sub());cat().activeSub=cat().subcategories[0]?.name||''}else sub().items.splice(index,1);dialog=null;save();render()}
function submit(e){
 e.preventDefault();const f=new FormData(e.target),name=f.get('title').trim();if(!name)return;
 const editing=dialog.index!==undefined;
 if(dialog.type==='category'){
   if(data.categories.some(x=>x.name===name&&(!editing||x!==cat()))){alert('同じ名前の大カテゴリーがあります');return}
   if(editing){cat().name=name;cat().emoji=f.get('emoji').trim()||'✦'}else data.categories.push({name,emoji:f.get('emoji').trim()||'✦',activeSub:'',subcategories:[]});data.active=name;
 }else if(dialog.type==='sub'){
   if(cat().subcategories.some(x=>x.name===name&&(!editing||x!==sub()))){alert('同じ名前の中カテゴリーがあります');return}
   if(editing)sub().name=name;else cat().subcategories.push({name,items:[]});cat().activeSub=name;
 }else{
   const item={title:name,note:f.get('note').trim(),url:f.get('url').trim(),image:f.get('image').trim()};
   if(editing)Object.assign(sub().items[dialog.index],item);else sub().items.push({...item,createdAt:new Date().toISOString()});
 }
 dialog=null;save();render();
}
async function openShare(){
 const overlay=document.createElement('div');overlay.className='overlay';
 overlay.innerHTML='<section class="sheet share-sheet"><div class="sheet-top"><button class="cancel" type="button">閉じる</button><strong>リストを共有</strong><span></span></div><p>このリストの名前・順位・メモ・リンク・追加日時を含む、閲覧専用のリンクを作成します。リンクを知っている人は誰でも見られます。</p><p>リンクは作成時点の内容です。後の変更は反映されず、作成後に無効化できません。</p><button class="share-create" type="button">リンクを作成</button><div class="share-result" hidden><label>共有リンク<textarea readonly rows="3"></textarea></label><button class="share-copy" type="button">リンクをコピー</button><button class="share-native" type="button">共有する</button><p class="share-message" role="status"></p></div></section>';
 document.body.append(overlay);const close=()=>overlay.remove();overlay.querySelector('.cancel').onclick=close;overlay.onclick=e=>{if(e.target===overlay)close()};
 const create=overlay.querySelector('.share-create'),result=overlay.querySelector('.share-result'),message=overlay.querySelector('.share-message'),field=overlay.querySelector('textarea');
 create.onclick=async()=>{create.disabled=true;try{field.value=await createLink(cat(),sub());result.hidden=false;create.hidden=true}catch(error){alert(error.message)}finally{create.disabled=false}};
 overlay.querySelector('.share-copy').onclick=async()=>{try{await navigator.clipboard.writeText(field.value);message.textContent='コピーしました'}catch{field.focus();field.select();message.textContent='リンクを選択しました。コピーしてください'}};
 const native=overlay.querySelector('.share-native');native.hidden=!navigator.share;native.onclick=async()=>{try{await navigator.share({title:sub().name,url:field.value})}catch(error){if(error.name!=='AbortError')message.textContent='共有できませんでした。リンクをコピーしてください'}};
}
function showShared(shared){
 const rows=shared.items.map((x,i)=>{const url=safeUrl(x.url);return `<article class="shared-item"><span class="number">${String(i+1).padStart(2,'0')}</span><div><strong>${esc(x.title)}</strong>${x.note?`<p>${esc(x.note)}</p>`:''}<small>${esc(dateLabel(x))}</small>${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">リンクを開く</a>`:''}</div></article>`}).join('');
 app.innerHTML=`<main class="app shared-view"><header><div><span class="logo">favory<span class="logo-icon">${icon('star')}</span></span><p>SHARED RANKING</p></div></header><section class="headline"><div><p class="eyebrow">${esc(shared.category)}</p><h1>${esc(shared.list)}</h1></div><span class="count">${shared.items.length} items</span></section><p class="shared-note">共有時点のリストです</p><div class="shared-list">${rows||'<p class="empty">アイテムはありません</p>'}</div><a class="shared-home" href="${esc(location.pathname)}">自分のリストを開く</a></main>`;
}
function splash(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||sessionStorage.getItem('favory-intro'))return;
 sessionStorage.setItem('favory-intro','1');const el=document.createElement('div');el.className='splash';el.setAttribute('aria-hidden','true');el.innerHTML=`<div class="splash-symbol">${icon('star')}</div><div class="splash-title">favory</div><div class="splash-caption">MY RANKING</div>`;document.body.append(el);setTimeout(()=>el.remove(),1600);
}
async function start(){
 try{const shared=await readLink();if(shared){showShared(shared);return}}catch{app.innerHTML='<main class="app"><p class="empty">共有リンクを読み込めませんでした。</p><a href="/">自分のリストを開く</a></main>';return}
 render();sync.mount();splash();
}
start();
