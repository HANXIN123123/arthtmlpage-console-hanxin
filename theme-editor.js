import {defaults,zones,createTheme,applyTheme} from './theme-engine.js?v=1';

const panel=document.getElementById('page-theme');
const paid='이 기능은 유료 추가 기능입니다';
const project='artmug-hanxin2', database='https://artmug-hanxin2-default-rtdb.firebaseio.com';
const page='https://hanxin123123.github.io/arthtmlpage-main2-hanxin/';
let generation=0;
function connected(){
  const main=latestData['main-page'];
  return fbState.connected && fbState.projectId===project && fbState.databaseURL===database
    && main?.projectId===project && main.linked!==false && main.url?.replace(/\/?$/,'/')===page;
}
function message(text){
  const p=document.createElement('p');
  p.className='th-card th-message';
  p.textContent=text;
  panel.replaceChildren(p);
}
async function refresh(){
  const id=++generation, version=connectionVersion, auth=authenticationVersion;
  panel.replaceChildren();
  if(!panel.classList.contains('active') || !authState.email)return;
  const current=()=>id===generation && version===connectionVersion && auth===authenticationVersion;
  message('권한을 확인하고 있습니다…');
  try{
    const allowed=await consoleHistory.canTheme();
    if(!current())return;
    if(!allowed){message(paid);return;}
    if(!connected()){message('개요에서 테마를 지원하는 한신 2번 메인페이지를 연결해 주세요.');return;}
    const token=await ensureFreshToken();
    if(!current()||!connected())return;
    const res=await fetch(database+'/theme.json',{cache:'no-store',headers:{Authorization:'Bearer '+token,'X-Firebase-ETag':'true'}});
    if(!res.ok||!res.headers.get('etag'))throw Error();
    const value=await res.json();
    if(current()&&connected())editor(value,res.headers.get('etag'),current);
  }catch{if(current())message('테마를 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.');}
}
window.themeEditor={refresh};
refresh();

const palettes={
  '바이올렛':defaults,
  '로즈':{...defaults,accent:'#b83270',end:'#d04878',page:'#ffeaf1',pageEnd:'#fffafd',line:'#f5d4e2',ink:'#432439',muted:'#82586c'},
  '오션':{...defaults,accent:'#195bbb',end:'#087e89',page:'#def5fc',pageEnd:'#f6faff',line:'#c8e2ee',ink:'#19324a',muted:'#49657c'}
};
const colors={accent:'강조색',end:'강조 끝색',page:'배경색',pageEnd:'배경 끝색',surface:'카드 배경',line:'테두리',ink:'본문 글자',muted:'보조 글자',onAccent:'버튼 글자'};
const example="@font-face {\n  font-family: 'PixelFull13';\n  src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2612021131@13/13/PixelKkwakchan13.woff2') format('woff2');\n  font-weight: 400;\n  font-display: swap;\n}";
function editor(saved,etag,current){
  const t={...defaults,...saved?.settings};
  // Static structure only. Values from the database are assigned using DOM properties.
  panel.innerHTML=`
    <div class="th-card th-header">
      <div><h2>아트머그 커미션 페이지 테마</h2>
        <a href="https://artmug.kr/index.php?channel=view&uid=54223" target="_blank" rel="noopener noreferrer">디자인 한신 · 54223 ↗</a>
        <span class="th-state"></span>
      </div>
      <div class="th-switches">
        <label class="th-switch"><input type="checkbox" role="switch" id="th-enabled" aria-label="테마 적용"><i></i>테마 적용 <b></b></label>
        <label class="th-switch"><input type="checkbox" role="switch" id="th-edit"><i></i>테마 수정 시작</label>
      </div>
    </div>
    <div class="th-card th-target">
      <h3 id="th-target-title">테마 적용 대상</h3>
      <div class="th-choices" role="radiogroup" aria-labelledby="th-target-title">
        <label><input type="radio" name="th-device" value="both"><span>PC와 모바일 모두</span></label>
        <label><input type="radio" name="th-device" value="pc"><span>PC만</span></label>
        <label><input type="radio" name="th-device" value="mobile"><span>모바일만</span></label>
        <label><input type="radio" name="th-device" value="none"><span>적용 안 함</span></label>
      </div>
      <p class="th-info" role="status"></p>
    </div>
    <form hidden novalidate>
      <fieldset>
        <div class="th-layout">
          <div class="th-stack">
            <section class="th-card">
              <h3>색상과 배경</h3>
              <div class="th-presets"></div>
              <div class="th-options">
                <label><input type="checkbox" name="gradient"> 강조 그라데이션</label>
                <label><input type="checkbox" name="wash"> 배경 그라데이션</label>
              </div>
              <label class="th-angle">강조 각도 <input type="range" name="angle" min="0" max="360"><output></output></label>
              <div class="th-colors"></div>
            </section>
            <section class="th-card">
              <h3>마우스 포인터</h3>
              <select name="cursor" aria-label="마우스 포인터">
                <option value="default">시스템 기본</option><option value="star">별</option>
                <option value="heart">하트</option><option value="custom">이미지 주소</option>
              </select>
              <label class="th-url">이미지 주소 · 32×32 권장<input type="url" name="cursorUrl" placeholder="https://…/cursor.png"></label>
            </section>
            <section class="th-card th-fonts">
              <h3>영역별 웹폰트</h3>
              <p>영역을 열고 @font-face 한 개를 붙여 넣으세요. 비워 두면 기본 글꼴을 사용합니다.</p>
              <p>HTTPS로 공개된 WOFF2, WOFF, TTF, OTF 파일을 지원합니다. 외부 로딩과 웹 사용이 허용된 폰트를 사용하세요.</p>
            </section>
          </div>
          <aside class="th-card th-preview">
            <h3>미리보기</h3>
            <iframe sandbox="allow-same-origin" title="커미션 테마 미리보기"></iframe>
            <p>선택한 기기의 아트머그와 메인페이지에 적용됩니다.</p>
          </aside>
        </div>
        <div class="th-actions">
          <span role="status" aria-live="polite"></span>
          <button type="button" class="th-reset">초기화</button>
          <button class="th-save" type="submit">저장 및 적용하기</button>
        </div>
      </fieldset>
    </form>`;
  const find=s=>panel.querySelector(s), form=find('form'),field=find('fieldset'),toggle=find('#th-edit');
  const enabled=find('#th-enabled'), badge=find('.th-switch b'), info=find('.th-info');
  const preview=find('iframe'),status=find('.th-actions [role=status]'),state=find('.th-state'),save=find('.th-save');
  const control=k=>form.elements.namedItem(k);
  const choices=Array.from(panel.querySelectorAll('[name="th-device"]'));
  const labels={both:'PC와 모바일 모두',pc:'PC만',mobile:'모바일만'};
  // OFF remembers the last target. Unpublished themes use the selection on first save.
  let lastTarget=Object.hasOwn(labels,saved?.target)?saved.target:'both';
  let initial='both';
  function showSwitch(){
    const selected=saved?(saved.enabled===true?lastTarget:'none'):initial;
    const on=selected!=='none';
    for(const input of choices)input.checked=input.value===selected;
    enabled.checked=!!saved&&on;
    enabled.disabled=!saved;
    badge.textContent=enabled.checked?'ON':'OFF';
    state.textContent=!saved?'기본 테마':on?labels[selected]+' 적용 중':'기본 테마 · 설정 보관 중';
    info.textContent=!saved?'처음 저장할 때 선택한 대상에 적용됩니다.':on?
      '대상을 바꾸면 마지막으로 저장한 테마가 바로 적용됩니다. 편집 중인 변경 사항은 저장할 때 반영됩니다.':
      '두 페이지 모두 기본 디자인입니다. ON으로 바꾸면 이전 대상('+labels[lastTarget]+')에 다시 적용됩니다.';
    find('.th-preview p').textContent=on?'저장 시 적용 대상 · '+labels[selected]:'저장해도 공개 페이지는 기본 디자인을 유지합니다.';
  }
  function selectTarget(key){
    if(busy){showSwitch();return;}
    const on=key!=='none';
    const target=on?key:lastTarget;
    if(!saved){
      initial=key;
      lastTarget=target;
      showSwitch();
      return;
    }
    commit({...saved,enabled:on,target},true);
  }
  showSwitch();
  for(const input of choices)input.onchange=()=>{if(input.checked)selectTarget(input.value)};
  enabled.onchange=()=>selectTarget(enabled.checked?lastTarget:'none');
  toggle.onchange=()=>{form.hidden=!toggle.checked;if(toggle.checked)draw()};
  for(const [name,preset] of Object.entries(palettes)){
    const b=document.createElement('button');
    b.type='button';b.textContent=name;
    b.style.setProperty('--chip','linear-gradient(120deg,'+preset.accent+','+preset.end+')');
    b.onclick=()=>{for(const k of Object.keys(colors))t[k]=preset[k];t.gradient=t.wash=true;t.angle=preset.angle;fill();draw()};
    find('.th-presets').append(b);
  }
  for(const [key,title] of Object.entries(colors)){
    const row=document.createElement('div');
    row.innerHTML='<label>'+title+'<input type="color" name="'+key+'"></label><input type="text" maxlength="7" name="'+key+'Hex" aria-label="'+title+' HEX" spellcheck="false">';
    find('.th-colors').append(row);
  }
  for(const [key,title] of Object.entries(zones)){
    const d=document.createElement('details');
    d.innerHTML='<summary>'+title+'<small></small></summary><textarea rows="6" spellcheck="false" maxlength="3000" name="'+key+'" aria-label="'+title+' 웹폰트"></textarea>';
    d.querySelector('textarea').placeholder=example;
    find('.th-fonts').append(d);
  }
  function fill(){
    for(const key of [...Object.keys(defaults),...Object.keys(zones)]){
      const el=control(key);
      if(el.type==='checkbox')el.checked=t[key];
      else el.value=t[key]??'';
      if(Object.hasOwn(colors,key))control(key+'Hex').value=t[key];
    }
  }
  function notice(s,bad=false){status.textContent=s;status.classList.toggle('th-error',bad)}
  function draw(){
    if(!current())return;
    find('output').textContent=t.angle+'°';
    find('.th-angle').hidden=!t.gradient;
    find('.th-url').hidden=t.cursor!=='custom';
    for(const [k,show] of [['end',t.gradient],['pageEnd',t.wash]])control(k).parentElement.parentElement.hidden=!show;
    for(const key of Object.keys(zones))control(key).parentElement.querySelector('small').textContent=t[key]?.trim()?'사용 중':'기본';
    try{
      const theme=createTheme(t);
      if(preview.contentDocument?.head)applyTheme(theme,'artmug',preview.contentDocument);
      notice('');save.disabled=false;
      return theme;
    }catch(e){notice(e.message,true);save.disabled=true}
  }
  form.oninput=event=>{
    const el=event.target,key=el.name;
    if(!key)return;
    if(key.endsWith('Hex')){
      const k=key.slice(0,-3);
      t[k]=el.value;
      if(/^#[\da-f]{6}$/i.test(t[k]))control(k).value=t[k];
    }else{
      t[key]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;
      if(el.type==='color')control(key+'Hex').value=el.value;
      if(key==='gradient'&&!t.gradient)t.end=control('end').value;
      if(key==='wash'&&!t.wash)t.pageEnd=control('pageEnd').value;
    }
    draw();
  };
  preview.onload=()=>{if(!form.hidden)draw()};
  preview.srcdoc=`<!doctype html><html lang="ko"><meta charset="utf-8">
    <style>*{box-sizing:border-box}body{margin:0;font:14px/1.65 sans-serif;color:#333}#topUtil{font-size:12px;padding:13px;color:white;background:#f80}#topUtil b{font-size:16px;margin-right:16px}
    #goods_head,#cont_qna,#cont_after{margin:15px 13px;padding:17px;background:white;border:1px solid #eee;border-radius:13px}
    .goods_title{font-size:20px;font-weight:bold;margin:3px 0 9px}#goodsOrder{margin-top:16px;display:flex;gap:6px}button{font:inherit;flex:1;font-weight:bold;padding:10px 0;border:1px solid;border-radius:8px}
    .s_title{font-weight:bold;font-size:16px}.orange{color:darkorange}#cont_qna,#cont_after{font-size:13px}
    .s_title{margin:0 0 6px}.btn_order{background:#f80;color:white}</style>
    <div id="wrapBody"><div id="topUtil"><b>ARTMUG</b>이용안내　이용후기</div>
    <div id="goods_head"><div class="orange">디자인 한신</div><div class="goods_title">움짤 프로필 디자인</div>나만의 특별한 프로필을 만들어 보세요.
    <div id="goodsOrder"><button class="btn_qna">작가 문의</button><button class="btn_order">주문하기</button></div></div>
    <div id="cont_qna"><div class="s_title">작가에게 문의</div>일정과 작업 범위를 알려 주세요.</div>
    <div id="cont_after"><div class="s_title">이용후기</div>색감과 디테일이 정말 마음에 들어요!</div></div></html>`;
  fill();
  let busy=false;
  async function commit(value,switchOnly=false){
    if(busy||!current()||!connected())return;
    busy=field.disabled=toggle.disabled=enabled.disabled=true;
    for(const input of choices)input.disabled=true;
    info.textContent='저장 중…';
    notice('');
    try{
      const token=await ensureFreshToken();
      const allowed=await consoleHistory.canTheme();
      if(!current())return;
      if(!allowed){message(paid);return;}
      if(!connected())throw Error('연결된 프로젝트를 확인해 주세요.');
      const res=await fetch(database+'/theme.json',{method:'PUT',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','If-Match':etag,'X-Firebase-ETag':'true'},body:JSON.stringify(value)});
      if(!current())return;
      if(res.status===412)throw Error('다른 곳에서 테마가 바뀌었습니다. 새로고침 후 다시 편집해 주세요.');
      if(!res.ok)throw Error('저장하지 못했습니다. 프로젝트 권한을 확인해 주세요.');
      etag=res.headers.get('etag');
      saved=value;
      lastTarget=saved?.target??'both';
      initial='both';
      showSwitch();
      if(value){
        latestData.theme=value;
        if(!switchOnly)notice(value.enabled?'테마를 적용했습니다.':'설정을 저장했습니다. 현재 OFF 상태입니다.');
        else if(!form.hidden)draw();
      }else{
        delete latestData.theme;
        state.textContent='기본 테마';
        Object.assign(t,defaults);for(const k of Object.keys(zones))t[k]='';
        fill();save.disabled=false;toggle.checked=false;form.hidden=true;
        applyTheme(null,'artmug',preview.contentDocument);
      }
      if(!etag)await refresh();
    }catch(e){
      if(current()){
        showSwitch();
        info.textContent=e.message||'다시 시도해 주세요.';
        if(!switchOnly)notice(info.textContent,true);
      }
    }
    finally{
      busy=field.disabled=toggle.disabled=false;
      enabled.disabled=!saved;
      for(const input of choices)input.disabled=false;
    }
  }
  form.onsubmit=e=>{e.preventDefault();const theme=draw();if(theme)commit({...theme,enabled:saved?saved.enabled===true:initial!=='none',target:lastTarget})};
  find('.th-reset').onclick=()=>{if(confirm('저장한 테마를 지우고 아트머그 기본 주황색과 메인페이지 원래 디자인으로 되돌릴까요?'))commit(null)};
}
