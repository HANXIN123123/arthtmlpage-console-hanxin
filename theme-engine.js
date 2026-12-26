// Both documents independently compile the same allowlisted settings.
// Only matching generated CSS is used. Never interpret database values as HTML or JS.
export const defaults = {
  accent:'#7036ce', end:'#a04cdb', gradient:true, angle:118,
  page:'#f2ecff', pageEnd:'#fffbff', wash:true, surface:'#ffffff',
  ink:'#302346', muted:'#716180', onAccent:'#ffffff', line:'#e4d7f4',
  cursor:'default', cursorUrl:''
};
export const zones = {body:'기본 본문',nav:'상단 메뉴',title:'제목 · 작가명',button:'버튼',question:'문의',review:'이용후기'};
const fontError='@font-face 한 개에 font-family와 HTTPS 폰트 파일 주소를 넣어 주세요.';
function fileUrl(value,pattern){
  if(typeof value!=='string'||value.length>1500||!/^https:\/\/[^\s"'(){}<>\\;]+$/i.test(value)) throw Error('파일의 HTTPS 주소를 확인해 주세요.');
  const url=new URL(value);
  if(url.username||url.password||!pattern.test(url.pathname)) throw Error('지원하는 파일 주소를 입력해 주세요.');
  return url.href;
}
function webfont(source,zone){
  if(!source)return '';
  const block=source.length<=3000 && /^@font-face\s*\{([^{}]+)\}\s*;?$/i.exec(source.trim());
  if(!block)throw Error(fontError);
  const fields=new Map();
  for(const pair of block[1].split(';')){
    if(!pair.trim())continue;
    const at=pair.indexOf(':'),key=pair.slice(0,at).trim().toLowerCase();
    if(!['font-family','src','font-weight','font-style','font-display'].includes(key)||fields.has(key))throw Error(fontError);
    fields.set(key,pair.slice(at+1).trim());
  }
  const name=/^(['"]?)([\p{L}\p{N}_ .-]{1,80})\1$/u.exec(fields.get('font-family')||'');
  const src=/^url\(\s*(['"]?)(https:\/\/[^'")\s]+)\1\s*\)(?:\s*format\(\s*['"]?(?:woff2?|truetype|opentype)['"]?\s*\))?$/i.exec(fields.get('src')||'');
  const weight=fields.get('font-weight')||'400';
  if(!src||!name||!/^(normal|bold|[1-9]00( [1-9]00)?)$/.test(weight))throw Error(fontError);
  const url=fileUrl(src[2],/\.(woff2?|ttf|otf)$/i);
  return '@font-face{font-family:"am-'+zone+'-'+name[2]+'";src:url("'+url+'");font-weight:'+weight+';font-display:swap}';
}
function colors(t){
  const paint=t.gradient?'linear-gradient('+t.angle+'deg,'+t.accent+','+t.end+')':t.accent;
  const bg=t.wash?'linear-gradient(145deg,'+t.page+','+t.pageEnd+') fixed':t.page;
  return {paint,bg};
}
export function createTheme(input){
  const t={};
  for(const [k,d] of Object.entries(defaults)){
    const v=input[k]??d;
    if(typeof v!==typeof d || (String(d).startsWith('#')&&!/^#[0-9a-f]{6}$/i.test(v)))throw Error('색상 값을 확인해 주세요.');
    t[k]=v;
  }
  if(!Number.isInteger(t.angle)||t.angle<0||t.angle>360)throw Error('각도는 0~360으로 입력해 주세요.');
  if(!['default','star','heart','custom'].includes(t.cursor))throw Error('포인터를 선택해 주세요.');
  if(t.cursor==='custom')t.cursorUrl=fileUrl(t.cursorUrl,/\.(png|cur|webp)$/i);
  else t.cursorUrl='';
  const {paint,bg}=colors(t);
  const rule=(selector,fields)=>selector+'{'+Object.entries(fields).map(([k,v])=>k+':'+v+'!important').join(';')+'}\n';
  const accent={background:paint,color:t.onAccent,'border-color':t.accent};
  const card={background:t.surface,color:t.ink,'border-color':t.line};
  const base=rule('body',{background:bg,color:t.ink});
  const soft='color-mix(in srgb,'+t.accent+' 8%,'+t.surface+')';
  let common='';
  if(t.cursor!=='default'){
    const shape=t.cursor==='star'?'M12 1L15 9L23 9L17 14L19 23L12 18L5 23L7 14L1 9L9 9Z':'M12 22C-5 11 3 -3 12 6C21 -3 29 11 12 22Z';
    const img=t.cursor==='custom'?t.cursorUrl:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><path fill="'+t.accent+'" stroke="white" stroke-width="1.5" d="'+shape+'"/></svg>');
    common+=rule('html body,html body *:not(input,textarea,[contenteditable=true])',{cursor:'url("'+img+'") '+(t.cursor==='custom'?'0 0':'12 12')+',auto'});
  }
  let artmug=base
    +rule('body.sub #header,body.sub #top_menu,body.sub .btn2,body.sub .btn2 a',accent)
    +rule('body.sub #goodsName,body.sub #writerInfo,body.sub #wrInfo,body.sub #wrInfo_detail,body.sub #select_option,body.sub #goodsMoreInfo,body.sub #goodsInfo,body.sub #goodsDetail',card)
    +rule('body.sub .btn1,body.sub .btn1 a',{background:t.surface,color:t.accent,'border-color':t.accent})
    +rule('body.sub #totalPrice,body.sub .orange,body.sub .add_price,body.sub .tPrice,body.sub .folder_link',{color:t.accent})
    +rule('body.sub .gName,body.sub .nic_name,body.sub .brief,body.sub .item_val',{color:t.ink})
    +rule('#wrapBody,.subContent,#detailViews,.detailinfo,.showcontent,#footer',{background:'transparent',color:t.ink})
    +rule('#topUtil,#goodsOrder .btn_order,.btn2,.sBtn2,.ssBtn2,.badge,.searchBtn a,#paging2 .selected,#paging3 .selected',accent)
    +rule('#topUtil .menuTop,#topUtil .siteWidth>a,#topUtil .topbtn1,#topUtil .topbtn2,#topUtil .cnt_bbs,#goodsOrder .btn_order *',{color:t.onAccent})
    +rule('#goods_head,#rightInfo,#profile,#goodsInfo,#goodsOrder,#goodsOrder .payment,#cont_qna table,#cont_after table,#list_qna td,#list_after td,#copyArea,.caution',card)
    +rule('#goods_head .goods_title,#goods_head .goods_title a,#profile .nic_name,#profile .brief,#goodsInfo dd,#goodsOrder .goodsTitle_op,#goodsOrder .goodsText,#cont_qna a:not(.sBtn1),#cont_after a,#cont_after .arterContent',{color:t.ink})
    +rule('#wrapBody .orange,#wrapBody .lorange,#receive_Y,#goodsOrder .totalPrice,#goodsOrder .totals,#cont_qna .s_title,#cont_after .s_title,#cont_qna .answer_per,#profile .after a,#goodsOrder .add_price',{color:t.accent,'border-color':t.accent})
    +rule('#goodsOrder .btn_qna,#cont_qna .sBtn1,#profile .contact,#goodsOrder .addBtn,#receive_Y',{background:t.surface,color:t.accent,'border-color':t.accent})
    +rule('#cont_qna .listTh,#cont_after .listTh,#goodsOrder .opBox1,#list_qna td.qcontent:hover,#list_after tr:hover>td',{background:soft,color:t.ink,'border-color':t.line})
    +rule('#wrapBody .gray,#goodsOrder .guide,#copyArea .copyText',{color:t.muted})
    +rule('#cont_after td,#cont_qna td,#goodsOrder .orderline,#rightInfo,#profile,#goodsInfo,#footer',{ 'border-color':t.line });
  let main=base
    +rule(':root',{'--main':t.accent,'--main-dark':t.accent,'--main-light':t.gradient?t.end:t.accent,'--accent':t.gradient?t.end:t.accent,'--accent2':t.gradient?t.end:t.accent,'--main-pale':soft,'--main-pale2':soft,'--bg':t.page,'--text':t.ink,'--text-sub':t.muted,'--border':t.line,'--white':t.surface})
    +rule('.topnav,.main-acc-item,.main-acc-header,.main-acc-body,.profile-sheet,.form-card,.estimate-card,.review-card,.notice-step,.section-bg,.calendar-grid,.inquiry-dialog,.mob-menu,.about-hero-banner',card)
    +rule('.main-acc-header.open,.step-circle,.portfolio-cat-tabs,.est-cat-header,.hero-eyebrow,.about-motto,.cal-day.today',{background:soft,color:t.accent,'border-color':t.line})
    +rule('.hero-cta,.pf-tab-btn.active,.topnav-menu a:last-child,.notice-alert,.usage-table th,.form-copy-btn,.copy-btn,.btn-copy,.form-submit,.pf-type-btn.active,.est-add-btn',accent)
    +rule('.hero-name em,.deadline-banner strong',{background:t.gradient?paint:'linear-gradient('+t.accent+','+t.accent+')','background-clip':'text','-webkit-background-clip':'text','-webkit-text-fill-color':'transparent'})
    +rule('.profile-name,.main-acc-title,.review-card-text,.hero-name,.topnav-menu a:not(:last-child),.about-motto,.notice-step h4',{color:t.ink})
    +rule('.hero-tagline,.about-count,.about-count span,.form-card h3,.estimate-card h3,.topnav-logo,.receipt-total,.calendar-month,.main-acc-icon',{color:t.accent})
    +rule('.hero-desc,.about-intro,.about-subtitle,.deadline-banner small,.review-card-top,.notice-step p',{color:t.muted});
  const targets={
    body:['body,body :where(div,span,p,a,li,dt,dd,td,th,ol,button,input,select,textarea,label,small,strong,em,h1,h2,h3,h4):not(.fa,[class*="fa-"])','body,body :where(div,span,p,a,li,td,th,button,input,select,textarea,label,small,strong,em,h1,h2,h3,h4):not(.fa)'],
    nav:['#topUtil,#top_menu','#topnav,.topnav,.mob-menu'],
    title:['#goodsName .gName,#wrInfo .nic_name,#goods_head .goods_title,#profile .nic_name,#cont_qna .s_title,#cont_after .s_title','.hero-name,.main-acc-title,.section-title,.profile-name,.deadline-banner,.about-motto'],
    question:['#cont_qna','.form-card,.inquiry-dialog'],
    review:['#cont_after','.review-card'],
    button:['body.sub .btn1,body.sub .btn2,#wrapBody :is(button,.btn_order,.btn_qna,.sBtn1,.sBtn2,.addBtn,.contact)','#hero .hero-cta,body button,.pf-tab-btn,.btn-copy']
  };
  for(const [zone,[outer,inner]] of Object.entries(targets)){
    const source=input[zone]??'';
    if(typeof source!=='string'||source.length>3000)throw Error(fontError);
    t[zone]=source.trim();
    if(!t[zone])continue;
    let face;
    try{face=webfont(t[zone],zone)}catch(e){throw Error(zones[zone]+' · '+e.message)}
    common+=face+'\n';
    const font={'font-family':face.match(/font-family:("[^"]+")/)[1]+',sans-serif'};
    const set=sel=>rule(zone==='body'?sel:':is('+sel+'),:is('+sel+') *:not(.fa,[class*="fa-"],i,svg)',font);
    artmug+=set(outer);main+=set(inner);
  }
  return {version:1,enabled:true,settings:t,code:{artmug:common+artmug,main:common+main}};
}
export function applyTheme(value,area,doc=document){
  const id='hanxin-commission-theme';
  let css='';
  if(value?.version===1 && value.enabled===true && value.settings){
    try{
      const generated=createTheme(value.settings).code[area];
      if(generated && generated===value.code?.[area])css=generated;
    }catch{}
  }
  const current=doc.getElementById(id);
  if(!css){current?.remove();return false;}
  const style=current||doc.createElement('style');
  style.id=id;
  style.textContent=css;
  if(!current)doc.head.append(style);
  return true;
}
