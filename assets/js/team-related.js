/* =========================================================
   TEAM 06 · 연관 제품 (PRODUCT01~04 개인 페이지 공용)
   - 디자인 기준: TEAM06/index.html 의 '연관 제품' (dm-related.css)
   - 사용법: 페이지에 <div data-team-related data-current="번호"></div> 를 두고
             <script src="../assets/js/team-related.js"></script> 를 불러오면 끝
   - data-embed 를 붙이면 바깥 여백/폭 없이 부모 칸 안에 그대로 들어감
   - 제품 정보는 TEAM06/index.html 의 PRODUCTS 와 같게 맞춰 둠
   ========================================================= */
(function(){
  var me=document.currentScript;
  var ROOT=me&&me.src?me.src.replace(/assets\/js\/team-related\.js(\?.*)?$/,''):'../';

  var PRODUCTS=[
    {name:'스마트 AI 스크린 거울',summary:'입지 않아도, 입은 모습을 거울이 보여줍니다',img:'assets/images/product01-card.webp',fit:'cover',bg:'#EDEAE6'},
    {name:'TALKTIDE',summary:'상대의 말투와 대화의 흐름을 분석해, 흥정의 순간을 손목의 촉각으로 전달하는 AI 웨어러블 팔찌',img:'PRODUCT02/assets/images/product-rendering-main.webp',fit:'contain',bg:'#E9D7D1'},
    {name:'DONGMYO MARKET 2031',summary:'AI 기반 실시간 시장 거래 정보 분석 시스템',img:'PRODUCT03/assets/images/product-thumbnail.webp',fit:'cover',bg:'#E6DDD5'},
    {name:'AI 빈티지 디스커버리 태그',summary:'들어 올리는 순간, 물건의 가치가 보인다.',img:'PRODUCT04/assets/images/product-thumbnail.webp',fit:'cover',bg:'#EDE4DC'}
  ];
  var LINKED=[2,3,4];   /* 개인 페이지 연결 — PRODUCT01은 삭제되어 연결하지 않음 */

  var CSS=[
  '.trp{--t-text:#3D2E21;--t-sub:#7D6B5C;--t-line:#E6DCD0;--t-accent:#A2BA75;--t-accent-h:#8FA862;--t-soft:#F7EDE1;--t-ease:cubic-bezier(.22,.61,.36,1);',
  '  position:relative;display:block;background:#FFFFFF;color:var(--t-text);padding:80px 0;text-align:left;word-break:keep-all;line-height:1.5;letter-spacing:normal;text-transform:none;',
  '  font-family:"PretendardLocal","PretendardEmbed",Pretendard,"Pretendard Variable",-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;-webkit-font-smoothing:antialiased}',
  '.trp *,.trp *::before,.trp *::after{box-sizing:border-box}',
  '.trp .trp-in{max-width:1440px;margin:0 auto;padding:0 80px}',
  '.trp.trp-embed{padding:0;background:none}.trp.trp-embed .trp-in{max-width:none;padding:0}',
  '.trp .trp-head{display:flex;align-items:flex-end;justify-content:space-between;gap:24px 48px;flex-wrap:wrap;margin:0 0 48px}',
  '.trp .trp-eye{margin:0 0 16px;font-size:14px;font-weight:300;letter-spacing:.1em;text-transform:uppercase;color:var(--t-sub);line-height:1.5}',
  '.trp .trp-h2{margin:0;font-size:clamp(36px,3.6vw,58px);font-weight:600;line-height:1.15;letter-spacing:-.025em;color:var(--t-text)}',
  '.trp .trp-lead{margin:0;font-size:clamp(15px,1.15vw,18px);font-weight:300;line-height:1.7;color:var(--t-sub);text-align:right}',
  '.trp .trp-grid{position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:40px 24px;align-items:stretch;margin:0;padding:0;list-style:none}',
  '.trp .trp-card{position:relative;display:flex;flex-direction:column;margin:0;background:#FFFFFF;border:1px solid var(--t-line);border-radius:24px;padding:12px 12px 22px;box-shadow:none;',
  '  opacity:0;transform:translateY(24px);transition:opacity .8s var(--t-ease),transform .8s var(--t-ease)}',
  '.trp .trp-card.in{opacity:1;transform:none}',
  '.trp .trp-main{display:flex;flex-direction:column;flex:1;color:inherit;text-decoration:none;border:0}',
  '.trp .trp-thumb{position:relative;overflow:hidden;border-radius:16px;isolation:isolate}',
  '.trp .trp-ph{position:relative;width:100%;aspect-ratio:3/2;transition:transform .6s var(--t-ease)}',
  '.trp .trp-card:hover .trp-ph{transform:scale(1.05)}',
  '.trp .trp-chip{z-index:2;position:absolute;left:12px;top:12px;display:inline-flex;align-items:center;gap:7px;padding:6px 12px 6px 9px;border-radius:999px;',
  '  background:rgba(255,255,255,.88);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 4px 14px rgba(61,46,33,.1);',
  '  font-size:11px;font-weight:600;letter-spacing:.12em;line-height:1.4;color:var(--t-text)}',
  '.trp .trp-chip i{width:8px;height:8px;border-radius:50%;background:var(--t-accent);box-shadow:0 0 0 3px rgba(162,186,117,.3)}',
  '.trp .trp-zoom{z-index:2;position:absolute;right:16px;top:16px;width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#FFFFFF;',
  '  opacity:0;transform:translateY(-6px);transition:opacity .3s var(--t-ease),transform .3s var(--t-ease)}',
  '.trp .trp-zoom svg{width:18px;height:18px;fill:none;stroke:var(--t-text);stroke-width:1.5;stroke-linecap:round}',
  '.trp .trp-card:hover .trp-zoom,.trp .trp-card.cur .trp-zoom{opacity:1;transform:none}',
  '.trp .trp-info{flex:1;display:flex;flex-direction:column;gap:10px;margin-top:18px;padding:0 10px}',
  '.trp .trp-h3{margin:0;font-size:clamp(18px,1.45vw,22px);font-weight:600;line-height:1.35;letter-spacing:-.015em;color:var(--t-text)}',
  '.trp .trp-body{margin:0 0 14px;font-size:15px;font-weight:300;line-height:1.65;color:var(--t-sub)}',
  '.trp .trp-go{align-self:flex-start;margin-top:auto;display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 18px;border-radius:999px;',
  '  background:var(--t-text);color:#FFFFFF;font-size:14px;font-weight:500;line-height:1;transition:background .25s var(--t-ease)}',
  '.trp .trp-go .trp-arr{display:inline-block;color:inherit;font:inherit;transition:transform .35s var(--t-ease)}',
  '.trp .trp-card:hover .trp-go,.trp .trp-card.cur .trp-go{background:var(--t-accent-h)}',
  '.trp .trp-card:hover .trp-go .trp-arr{transform:translateX(3px)}',
  '.trp .trp-go.soon{background:var(--t-soft);color:var(--t-sub)}',
  '.trp div.trp-main{cursor:default}',
  /* 개인 페이지가 없는 제품(PRODUCT01): '지도에서 보기'를 '자세히 보기'와 같은 모양·위치로 */
  '.trp .trp-card.nopage .trp-info{padding-bottom:42px}',
  '.trp .trp-map.trp-map-go{left:22px;right:auto;bottom:22px;width:auto;gap:8px;padding:0 18px;border:0;border-radius:999px;background:var(--t-text);color:#FFFFFF;font-size:14px;font-weight:500;line-height:1;transition:background .25s var(--t-ease)}',
  '.trp .trp-map.trp-map-go .trp-arr{display:inline-block;transition:transform .35s var(--t-ease)}',
  '.trp .trp-card:hover .trp-map.trp-map-go{background:var(--t-accent-h);color:#FFFFFF}',
  '.trp .trp-card:hover .trp-map.trp-map-go .trp-arr{transform:translateX(3px)}',
  '.trp .trp-map{position:absolute;right:22px;bottom:22px;height:42px;display:inline-flex;align-items:center;gap:6px;padding:0 4px;background:none;border:0;',
  '  font-size:13px;font-weight:400;line-height:1;color:var(--t-sub);text-decoration:none;transition:color .25s var(--t-ease)}',
  '.trp .trp-map svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.5}',
  '.trp .trp-map:hover{color:var(--t-accent-h)}',
  '.trp a:focus-visible{outline:2px solid #667DAD;outline-offset:2px}',
  /* 이미지 빛 효과 */
  '.trp .trp-thumb::before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(120% 80% at 30% 0%,rgba(255,255,255,.38),rgba(255,255,255,0) 60%);mix-blend-mode:soft-light}',
  '.trp .trp-thumb::after{content:"";position:absolute;top:-20%;bottom:-20%;left:0;width:45%;z-index:1;pointer-events:none;',
  '  background:linear-gradient(100deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.08) 35%,rgba(255,255,255,.42) 50%,rgba(255,255,255,.08) 65%,rgba(255,255,255,0) 100%);',
  '  transform:translateX(-140%) skewX(-14deg);animation:trpShine 7s cubic-bezier(.45,0,.25,1) infinite;animation-delay:calc(var(--k,0) * 1.2s + 1s)}',
  '@keyframes trpShine{0%{transform:translateX(-140%) skewX(-14deg)}22%,100%{transform:translateX(330%) skewX(-14deg)}}',
  /* 마우스를 올린 카드만 커지고 나머지는 한 걸음 뒤로 (메인과 같음) + 지금 보는 제품은 늘 강조 */
  '@media (min-width:1025px){.trp .trp-card.cur.in{transform:scale(1.06);border-color:#D6C9B8;z-index:1}}',
  '@media (min-width:1025px) and (hover:hover){',
  '  .trp .trp-card.in{transform-origin:50% 30%;will-change:transform;transition:opacity .8s var(--t-ease),transform .7s cubic-bezier(.22,1,.36,1),filter .5s var(--t-ease)}',
  '  .trp .trp-grid:hover > .trp-card.in{transform:scale(.97);filter:saturate(.7);opacity:.6}',
  '  .trp .trp-grid:hover > .trp-card.in:hover{transform:scale(1.08);filter:none;opacity:1;z-index:2;border-color:#D6C9B8}',
  '  .trp .trp-grid > .trp-card:hover .trp-ph{transform:none}',
  '}',
  '@media (max-width:1280px){.trp .trp-map{font-size:0;gap:0;width:42px;justify-content:center;border:1px solid var(--t-line);border-radius:50%;padding:0}.trp .trp-map svg{width:18px;height:18px}}',
  '@media (max-width:1024px){.trp .trp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.trp .trp-lead{text-align:left}.trp .trp-head{flex-direction:column;align-items:flex-start}}',
  '@media (max-width:768px){.trp{padding:40px 0}.trp .trp-in{padding:0 20px}.trp .trp-head{margin-bottom:32px}.trp .trp-h2{font-size:clamp(28px,8vw,36px)}',
  '  .trp .trp-grid{grid-template-columns:1fr;gap:20px}.trp .trp-card{border-radius:20px;padding:10px 10px 18px}.trp .trp-body{font-size:14px}.trp .trp-map{right:18px;bottom:18px}.trp .trp-lead br{display:none}}',
  '@media (max-width:768px){.trp .trp-map.trp-map-go{left:20px;bottom:18px}}',
  /* [mobile] 태블릿 세로(481~768px): 카드 2열 */
  '@media (min-width:481px) and (max-width:768px){.trp .trp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
  '@media (max-width:900px),(pointer:coarse){.trp .trp-chip{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(255,255,255,.94)}}',
  '@media (prefers-reduced-motion:reduce){.trp .trp-card{opacity:1;transform:none;transition:none}.trp .trp-thumb::after{animation:none;display:none}}'
  ].join('\n');

  var PIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>';
  var ZOOM='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M11 8v6M8 11h6"/></svg>';

  function build(host){
    if(host.getAttribute('data-trp-done'))return; host.setAttribute('data-trp-done','1');
    var cur=+host.getAttribute('data-current')||0, embed=host.hasAttribute('data-embed');
    var cards='';
    for(var n=1;n<=4;n++){
      var d=PRODUCTS[n-1], no=(n<10?'0':'')+n, isCur=n===cur, on=isCur||LINKED.indexOf(n)>-1, T=on?'a':'div';
      var href=isCur?'#top':ROOT+'PRODUCT'+no+'/index.html';
      var go=isCur?'<span class="trp-go">지금 보는 제품 <span class="trp-arr" aria-hidden="true">↑</span></span>'
            :on?'<span class="trp-go">자세히 보기 <span class="trp-arr" aria-hidden="true">→</span></span>'
            :'';
      cards+='<article class="trp-card'+(isCur?' cur':'')+(on?'':' nopage')+'" style="--k:'+(n-1)+'"'+(isCur?' aria-current="page"':'')+'>'
        +'<'+T+(on?' href="'+href+'"':'')+' class="trp-main"'+(isCur?' data-trp-top':'')+'>'
        +'<div class="trp-thumb"><div class="trp-ph" role="img" aria-label="'+d.name+'" style="background:'+d.bg+' url(\''+ROOT+d.img+'\') center/'+d.fit+' no-repeat"></div>'
        +'<span class="trp-chip"><i aria-hidden="true"></i>PRODUCT '+no+'</span><span class="trp-zoom">'+ZOOM+'</span></div>'
        +'<div class="trp-info"><h3 class="trp-h3">'+d.name+'</h3><p class="trp-body">'+d.summary+'</p>'+go+'</div>'
        +'</'+T+'>'
        +(on?'<a class="trp-map" href="'+ROOT+'index.html#map" aria-label="PRODUCT '+no+' 상세 지도에서 위치 보기">'+PIN+'지도에서 보기</a>'
            :'<a class="trp-map trp-map-go" href="'+ROOT+'index.html#map" aria-label="PRODUCT '+no+' 상세 지도에서 위치 보기">지도에서 보기 <span class="trp-arr" aria-hidden="true">→</span></a>')
        +'</article>';
    }
    host.classList.add('trp'); if(embed)host.classList.add('trp-embed');
    host.innerHTML='<div class="trp-in">'
      +'<div class="trp-head"><div><p class="trp-eye">Related Products — 2030 동묘시장의 AI</p><h2 class="trp-h2">연관 제품</h2></div>'
      +'<p class="trp-lead">지도 속 초록 파라솔 네 곳에 놓인 제품들이에요. <br>시장의 어떤 순간을 바꾸는지 하나씩 자세히 살펴보세요.</p></div>'
      +'<div class="trp-grid">'+cards+'</div></div>';

    var top=host.querySelector('[data-trp-top]');
    if(top)top.addEventListener('click',function(e){e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});});

    var list=[].slice.call(host.querySelectorAll('.trp-card'));
    list.forEach(function(c,i){
      c.style.transitionDelay=(i*.12)+'s';
      c.addEventListener('transitionend',function(e){if(e.propertyName==='opacity'&&c.classList.contains('in'))c.style.transitionDelay='';});
    });
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.15,rootMargin:'0px 0px -40px 0px'});
      list.forEach(function(c){io.observe(c);});
    }else list.forEach(function(c){c.classList.add('in');});
  }

  function init(){
    if(!document.getElementById('trp-style')){
      var s=document.createElement('style'); s.id='trp-style'; s.textContent=CSS; document.head.appendChild(s);
    }
    [].forEach.call(document.querySelectorAll('[data-team-related]'),build);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init); else init();
})();
