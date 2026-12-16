const CLIENT_ID = '327521197874-aqltg1d35fjk153a50pqg0hvkbnaninn.apps.googleusercontent.com';
const GUEST = 'favory-data';

export function createSync({getData, setData, fallback}) {
  let token = null, user = null, version = 0, busy = false, dirty = false, paused = false;
  let panel, status, googleButton, logout;
  const accountKey = id => 'favory-account-' + id;
  const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const setStatus = message => { if (status) status.textContent = message; };
  const storeAccount = () => localStorage.setItem(accountKey(user), JSON.stringify({data:getData(),version,dirty}));
  async function api(method, body) {
    const response = await fetch('/api/ranking', {method, headers:{Authorization:'Bearer '+token, ...(body?{'Content-Type':'application/json'}:{})}, ...(body?{body:JSON.stringify(body)}:{})});
    if (!response.ok) { const error = new Error('HTTP '+response.status); error.status=response.status; throw error; }
    return response.json();
  }
  async function flush() {
    if (!user || !token || !dirty || busy || paused) return;
    busy=true; setStatus('同期中…');
    const snapshot=JSON.stringify(getData());
    try {
      const result=await api('PUT',{data:JSON.parse(snapshot),version});
      version=result.version;
      dirty=JSON.stringify(getData())!==snapshot;
      storeAccount();
      setStatus(dirty?'同期中…':'同期済み');
    } catch (error) {
      paused=true; storeAccount();
      setStatus(error.status===409?'他の端末で変更されました。同期を停止しました':'同期できません。再ログインしてください');
    } finally {busy=false}
    if (dirty && !paused) void flush();
  }
  async function signedIn(response) {
    if (!response.credential) return;
    token=response.credential;
    setStatus('確認中…');
    try {
      const remote=await api('GET');
      user=remote.user; version=remote.version;
      const local=read(accountKey(user));
      googleButton.hidden=true; logout.hidden=false;
      if (local?.dirty) {
        setData(local.data); dirty=true;
        if (local.version!==remote.version) {
          paused=true; version=local.version;
          setStatus('他の端末で変更されました。この端末の未同期データを保持しています');
          return;
        }
      } else if (remote.data) {
        dirty=false; setData(remote.data); storeAccount();
      } else {
        const guest=read(GUEST);
        const useGuest=guest && confirm('このブラウザのランキングをアカウントに引き継ぎますか？');
        setData(useGuest?guest:fallback()); dirty=true; storeAccount();
      }
      paused=false;
      if (dirty) void flush(); else setStatus('同期済み');
    } catch {
      token=null; user=null; setStatus('ログインできません。Googleの設定をご確認ください');
    }
  }
  return {
    save(data) {
      if (!user) {localStorage.setItem(GUEST,JSON.stringify(data));return}
      dirty=true; storeAccount(); void flush();
    },
    mount() {
      panel=document.createElement('aside');panel.className='account-area';
      panel.innerHTML='<button class="account-toggle" aria-label="アカウント" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.3"/><path d="M5 20c0-4 2.8-6 7-6s7 2 7 6"/></svg></button><div class="account-popover" hidden><span id="sync-status" role="status">ログインすると端末間で同期できます</span><div id="google-login"></div><button id="logout" hidden>ログアウト</button></div>';
      document.body.append(panel);status=panel.querySelector('#sync-status');googleButton=panel.querySelector('#google-login');logout=panel.querySelector('#logout');
      const toggle=panel.querySelector('.account-toggle'),popover=panel.querySelector('.account-popover');
      toggle.onclick=()=>{popover.hidden=!popover.hidden;toggle.setAttribute('aria-expanded',String(!popover.hidden))};
      document.addEventListener('click',e=>{if(!panel.contains(e.target)){popover.hidden=true;toggle.setAttribute('aria-expanded','false')}});
      logout.onclick=()=>{
        if (busy) {alert('同期が終わるまでお待ちください');return}
        if (dirty && !confirm('未同期の変更はこの端末に保持されます。ログアウトしますか？')) return;
        token=null;user=null;dirty=false;paused=false;version=0;
        window.google?.accounts.id.disableAutoSelect();googleButton.hidden=false;logout.hidden=true;
        setData(read(GUEST)||fallback());setStatus('ログインすると端末間で同期できます');
      };
      let attempts=0;
      const init=()=>{if(window.google?.accounts?.id){window.google.accounts.id.initialize({client_id:CLIENT_ID,callback:signedIn});window.google.accounts.id.renderButton(googleButton,{theme:'outline',size:'medium',text:'signin_with',locale:'ja'});}else if(attempts++<50)setTimeout(init,200);else setStatus('Googleログインを読み込めませんでした')};
      init();
    }
  };
}
