const LIMIT=7000;
async function transform(bytes, mode) {
  if (!globalThis.CompressionStream || !globalThis.DecompressionStream) throw new Error('このブラウザは共有に対応していません');
  const stream=new Blob([bytes]).stream().pipeThrough(mode==='zip'?new CompressionStream('gzip'):new DecompressionStream('gzip'));
  const reader=stream.getReader(), chunks=[]; let size=0;
  for (;;) {const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>(mode==='zip'?LIMIT:200000)){await reader.cancel();throw new Error('リストが大きすぎます')}chunks.push(value)}
  const output=new Uint8Array(size);let offset=0;for(const chunk of chunks){output.set(chunk,offset);offset+=chunk.length}return output;
}
export async function createLink(category, list) {
  const data={category:category.name,list:list.name,items:list.items.map(({title,note,url,createdAt})=>({title,note,url,createdAt}))};
  const bytes=await transform(new TextEncoder().encode(JSON.stringify(data)),'zip');
  let binary='';for(const b of bytes)binary+=String.fromCharCode(b);
  const encoded=btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const url=location.origin+location.pathname+'#share='+encoded;
  if(url.length>LIMIT) throw new Error('リストが大きすぎるためリンクを作成できません。項目やメモを減らしてください。');
  return url;
}
export async function readLink() {
  if(!location.hash.startsWith('#share='))return null;
  const value=location.hash.slice(7);
  if(!value || value.length>LIMIT || !/^[A-Za-z0-9_-]+$/.test(value))throw new Error('無効な共有リンクです');
  const binary=atob(value.replace(/-/g,'+').replace(/_/g,'/'));
  const data=JSON.parse(new TextDecoder().decode(await transform(Uint8Array.from(binary,c=>c.charCodeAt(0)),'unzip')));
  if(typeof data.category!=='string'||typeof data.list!=='string'||!Array.isArray(data.items)||data.items.length>1000||data.items.some(x=>!x||typeof x.title!=='string'||(x.note!=null&&typeof x.note!=='string')||(x.url!=null&&typeof x.url!=='string')))throw new Error('無効な共有リンクです');
  return data;
}
