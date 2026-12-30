/* CommonBrandDock v2 — framework-free; seven service entrances. */
(() => {
 'use strict';
 const script=document.currentScript;
 if(window.CommonBrandDock)return;
 const rootUrl=script?.src?new URL('.',script.src):new URL('.',document.baseURI);
 let instance=null;
 const e=(tag,attrs={},text)=>{const n=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text!==undefined)n.textContent=text;return n;};
 const definitions=[
  {id:'hub',name:'안심관리365',panelTitle:'공동주택 관리 통합 솔루션',sub:'공동주택 관리 통합 솔루션',href:'https://365apt.co.kr/',image:'ansim365-logo.svg',description:'전자입찰·견적비교·안전관리·실무교육·장기수선계획·AI 업무지원까지, 공동주택 관리 서비스를 한곳에서 연결하고 이용하세요.',features:['분산된 관리 서비스를 한 화면에서 확인','필요한 업무의 서비스로 바로 연결','우리단지 AI 무료 이용'],action:'전체 서비스 둘러보기'},
  {id:'ai',name:'우리단지 AI',free:true,sub:'안심365에서 무료 이용',href:'https://365apt.co.kr/?from=brand-dock-ai#ai-question',image:'everyone-ai.svg',description:'안심관리365에서 관리업무에 필요한 AI 비서를 무료로 이용하세요.',features:['민원 답변·안내문·법령·규정','시방서·계약서·사업자선정 업무 지원'],action:'무료 AI 사용해보기'},
  {id:'a2p',isNew:true,name:'A2P솔루션',sub:'아파트장터·견적비교·쇼핑',image:'a2p-logo.png',description:'입찰부터 비교견적, 관리용품 구매까지',children:[
   {name:'아파트장터',desc:'전자 입찰 자동화 플랫폼',href:'https://a2p.kr/'},
   {name:'견적비교',desc:'공사·용역·물품 비교견적',href:'https://a2pdeal.kr/',isNew:true},
   {name:'종합쇼핑몰',desc:'공동주택 관리용품 구매',pending:true}],company:true},
  {id:'safety',name:'안심 안전관리',sub:'위험성평가·체계구축',image:'ansim-logo.png',description:'우리 현장에 필요한 안전관리 서비스를 선택하세요',children:[
   {name:'위험성평가',desc:'위험요인 파악 · 평가 · 개선조치',href:'https://xn--o39aw51b7hb90dqzcpu4amjd.kr/'},
   {name:'체계구축 통합관리',desc:'안전보건 관리체계 통합관리',href:'https://aptsh.kr/'}]},
  {id:'education',name:'교육진흥원',sub:'실무교육·교육 수강권',image:'kahe-logo.png',description:'교육과정을 살펴보거나 수강권을 이용하세요',children:[
   {name:'한국공동주택교육진흥원',desc:'교육과정 안내 · 수강 신청',href:'https://www.kahe.kr/index/index.html'},
   {name:'교육 수강권 전용페이지',desc:'수강권으로 이용할 교육 살펴보기',href:'https://ticket.jjjjnate.chatgpt.site/'}]},
  {id:'jc',isNew:true,name:'장기수선계획',sub:'장충 Master · 검토·조정',href:'https://jc.nexquon.co.kr/',image:'long-term-repair-logo.webp',description:'장기수선계획 검토·조정을 고도화된 전문 프로그램과 전문 검토위원이 빠르고 정확하게 지원합니다.',features:['공사 변경과 적립계획 계산','장기수선계획서·조정 비교표 작성'],action:'장충 Master 바로가기'},
  {id:'materials',name:'자재피아',sub:'공동주택 관리용품·자재 구매',href:'https://www.jajaeapt.com/',image:'jajaepia-logo.png',description:'공동주택 관리현장에 필요한 자재와 물품을 확인하고 구매하세요.',action:'자재피아 바로가기'},
 ];
 function mount(options={}){
  if(instance)return instance;
  if(script?.dataset.homeOnly==='true'&&location.pathname!=='/')return null;
  const host=e('div',{'data-common-brand-dock':'',lang:'ko'}),shadow=host.attachShadow({mode:'open'});
  const dock=e('aside',{class:'dock','aria-label':'공동주택 관련 서비스'});
  const base=new URL(options.baseUrl||rootUrl,document.baseURI);
  const css=e('style');css.textContent=options.css||window.CommonBrandDockCSS||'';
  if(!css.textContent){const link=e('link',{rel:'stylesheet',href:new URL('brand-dock.css?v=965ccacd',base).href});shadow.append(link);dock.hidden=true;link.addEventListener('load',()=>dock.hidden=false);link.addEventListener('error',()=>{console.error('CommonBrandDock: stylesheet unavailable');instance?.destroy();});}
  const top=Math.max(8,Number(options.top??script?.dataset.top??96)||96);
  dock.style.setProperty('--dock-top',top+'px');dock.style.setProperty('--dock-left',(Number(options.left??16)||16)+'px');dock.style.setProperty('--dock-z',Number(options.zIndex)||1000);
  const rail=e('div',{class:'rail'}),title=e('div',{class:'title'},'관련 서비스');
  const collapse=e('button',{class:'collapse',type:'button','aria-label':'서비스 메뉴 접기'},'접기');
  const items=e('nav',{class:'items','aria-label':'서비스 바로가기'});rail.append(title,items,collapse);
  const launcher=e('button',{class:'launcher',type:'button','aria-expanded':'false'},'관련 서비스\n펼치기');
  dock.append(rail,launcher);shadow.append(css,dock);document.body.append(host);
  const media=matchMedia('(max-width:700px)'),hover=matchMedia('(hover:hover)');let active=null,timer=null;
  const entries=[];
  try{const key='common-brand-dock-intro-v2-slow';if(!sessionStorage.getItem(key)){dock.classList.add('intro');sessionStorage.setItem(key,'1');}}catch{dock.classList.add('intro');}
  const external=(n,href)=>{n.href=href;n.target='_blank';n.rel='noopener noreferrer';};
  function close(focus=false){clearTimeout(timer);if(!active)return;const a=active;active=null;a.panel.hidden=true;a.button.setAttribute('aria-expanded','false');if(focus)a.button.focus();}
  function position(){if(!active)return;const r=active.button.getBoundingClientRect(),p=active.panel;const w=p.getBoundingClientRect().width;const left=Math.min(innerWidth-w-12,r.right+8);p.style.left=Math.max(12,left)+'px';const h=p.getBoundingClientRect().height;p.style.top=Math.max(12,Math.min(r.top,innerHeight-h-12))+'px';}
  function open(a){clearTimeout(timer);if(active!==a){close();active=a;}a.panel.hidden=false;a.button.setAttribute('aria-expanded','true');position();}
  const delayClose=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(active&&!active.panel.matches(':hover')&&!active.button.matches(':hover')&&!active.panel.contains(shadow.activeElement))close();},260);};
  for(const brand of definitions){
   const item=e('div',{class:'item '+brand.id});item.style.setProperty('--entry-order',definitions.indexOf(brand));const button=e(brand.children?'button':'a',{class:'entry','data-brand':brand.id,...(brand.children?{type:'button','aria-expanded':'false','aria-controls':'dock-panel-'+brand.id}:{})});
   if(!brand.children)external(button,brand.href);
   if(brand.id==='hub'){
    const ns='http://www.w3.org/2000/svg';const ring=document.createElementNS(ns,'svg');
    Object.entries({class:'perimeter-light',viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true',focusable:'false'}).forEach(([k,v])=>ring.setAttribute(k,v));
    for(const [start,length,color,opacity] of [[0,24,'#71dfff',.4],[8,16,'#81f2ff',.7],[16,8,'#fff0ad',1],[21,3,'#ffffff',1]]){
     const trail=document.createElementNS(ns,'rect');Object.entries({x:'2',y:'2',width:'96',height:'96',rx:'10',pathLength:'100',fill:'none',stroke:color,'stroke-width':'4','stroke-linecap':'round','stroke-dasharray':length+' '+(100-length),'stroke-dashoffset':String(-start),'vector-effect':'non-scaling-stroke',opacity:String(opacity)}).forEach(([k,v])=>trail.setAttribute(k,v));trail.style.setProperty('--trail-start',String(-start)+'px');ring.append(trail);
    }
    button.append(ring);
   }
   const mark=e('span',{class:'mark','aria-hidden':'true'});
   const override=options.logos?.[brand.id];
   if(override||brand.image)mark.append(e('img',{src:override||new URL('assets/'+brand.image,base).href,alt:''}));
   else{const word=e('span',{class:'wordmark'},brand.word);if(brand.id==='hub')word.style.color='white';if(brand.id==='jc'){word.className='logo-pending';mark.title='장충 Master 로고 원본 적용 대기';}if(brand.wordSub)word.append(e('small',{},brand.wordSub));mark.append(word);}
   const labels={ai:'우리단지\nAI',a2p:'A2P솔루션',safety:'안심\n안전관리',jc:'장기수선\n계획'};
   button.setAttribute('aria-label',brand.name+', '+brand.sub+(brand.isNew?', 신규 서비스':''));button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','dock-panel-'+brand.id);
   const copy=e('span',{class:'copy'});copy.append(e('span',{class:'name'},labels[brand.id]||brand.name),e('span',{class:'sub'},brand.sub));if(brand.id==='ai'){const wordmark=e('span',{class:'our-ai-logo','aria-hidden':'true'});wordmark.append(e('span',{class:'our-ai-name'},'우리단지'),e('strong',{class:'our-ai-letters'},'AI'));button.append(wordmark);}else button.append(mark,copy);if(brand.free)button.append(e('span',{class:'entry-free'},'무료'));if(brand.isNew)button.append(e('span',{class:'entry-new','aria-label':'신규 서비스'},'NEW'));item.append(button);items.append(item);entries.push(button);
   const panel=e('section',{class:'flyout'+(!brand.children&&brand.id!=='hub'?' compact-flyout':''),id:'dock-panel-'+brand.id,'aria-label':brand.name+' 서비스 선택',hidden:''});
   const head=e('div',{class:'fly-head'}),headcopy=e('div');const titleRow=e('div',{class:'fly-title-row'});titleRow.append(e('div',{class:'fly-title'},brand.panelTitle||brand.name));if(brand.company){const company=e('a',{class:'company-inline','aria-label':'주식회사 에이투피솔루션 회사소개 보기 (새 창)'},'회사소개 보기');external(company,'https://a2p.co.kr/');titleRow.append(company);}headcopy.append(e('div',{class:'eyebrow'},'SERVICE DIRECTORY'),titleRow);if(brand.free)headcopy.append(e('span',{class:'free-badge'},'무료 이용'));const dismiss=e('button',{class:'close',type:'button','aria-label':'선택창 닫기'},'×');head.append(headcopy,dismiss);panel.append(head,e('p',{class:'fly-desc'},brand.description));
   if(!brand.children){
    if(brand.id==='hub'){const summary=e('div',{class:'service-summary summary-'+brand.id});const logo=e('img',{src:options.logos?.[brand.id]||new URL('assets/'+brand.image,base).href,alt:''});const points=e('ul',{class:'service-points'});for(const feature of brand.features||[])points.append(e('li',{},feature));summary.append(logo,points);panel.append(summary);}const action=e('a',{class:'service-action'},brand.action);external(action,brand.href);panel.append(action);
   }
   for(const child of brand.children||[]){const link=e(child.pending?'div':'a',{class:'choice'+(child.pending?' disabled':''),...(child.pending?{'aria-disabled':'true'}:{})});if(!child.pending)external(link,child.href);const body=e('span',{class:'choice-copy'});const heading=e('span',{class:'choice-title'});heading.append(e('strong',{},child.name));if(child.isNew)heading.append(e('span',{class:'new-badge','aria-label':'신규 서비스'},'NEW'));if(child.pending)heading.append(e('span',{class:'badge'},'서비스 준비 중'));body.append(heading,e('small',{},child.desc));if(brand.image){const logo=e('span',{class:'choice-logo','aria-hidden':'true'});logo.append(e('img',{src:options.logos?.[brand.id]||new URL('assets/'+brand.image,base).href,alt:''}));link.append(logo);}link.append(body);panel.append(link);}

   dock.append(panel);const a={button,panel};
   button.addEventListener('pointerenter',()=>{if(hover.matches)open(a);});button.addEventListener('pointerleave',delayClose);
   if(brand.children)button.addEventListener('click',()=>open(a));button.addEventListener('keydown',ev=>{if(ev.key==='ArrowRight'||ev.key==='ArrowDown'){ev.preventDefault();open(a);panel.querySelector('a')?.focus();}});
   panel.addEventListener('pointerenter',()=>clearTimeout(timer));panel.addEventListener('pointerleave',delayClose);dismiss.addEventListener('click',()=>close(true));
  }
  const outside=ev=>{if(!ev.composedPath().includes(host))close();};
  const key=ev=>{if(ev.key==='Escape'){close(true);}if(ev.key==='Tab')setTimeout(()=>{if(active&&!active.panel.contains(shadow.activeElement)&&shadow.activeElement!==active.button)close();},0);};
  const scroll=()=>close();const resize=()=>position();
  collapse.addEventListener('click',()=>{close();dock.classList.add('collapsed');dock.classList.remove('mobile-open');launcher.setAttribute('aria-expanded','false');launcher.focus();});
  launcher.addEventListener('click',()=>{dock.classList.remove('collapsed');dock.classList.add('mobile-open');launcher.setAttribute('aria-expanded','true');entries[0].focus();});
  document.addEventListener('pointerdown',outside);shadow.addEventListener('keydown',key);items.addEventListener('scroll',scroll);window.addEventListener('resize',resize);
  instance={host,definitions,destroy(){clearTimeout(timer);document.removeEventListener('pointerdown',outside);window.removeEventListener('resize',resize);host.remove();instance=null;}};return instance;
 }
 window.CommonBrandDock={mount,destroy(){instance?.destroy();}};
 const start=()=>{if(script?.dataset.auto!=='false')mount();};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
