/* UI Hardware Store embed. Drop components or whole page templates into any site.
   <div data-ui-component="NAV-01" data-color="blue" data-mode="dark"></div>
   <div data-ui-page="saas"></div>
   <script src="https://webstore.solutions/embed.js" defer></script> */
(function(){
  var S=document.currentScript||document.querySelector('script[src*="embed.js"]');
  var BASE=(S&&S.src?S.src.replace(/embed\.js(\?.*)?$/,''):'')+'api/';
  var BENCH={light:{bg:'#F7F8FA',card:'#FFFFFF',ink:'#111827',muted:'#667085',line:'#D5DBE3'},dark:{bg:'#11171D',card:'#1A222B',ink:'#E8EDF2',muted:'#93A0AE',line:'#2C3843'}};
  var NAMES={yellow:0,blue:1,red:2,green:3,violet:4,orange:5,graphite:6};
  var BASECSS=':host{display:block}*,*::before,*::after{box-sizing:border-box}.slot{width:100%;display:flex;justify-content:center}.fitbox{overflow:hidden;margin:0 auto}.frame{transform-origin:0 0}button,input,select,textarea{font:inherit;color:inherit}h1,h2,h3,h4,h5,h6{font-family:inherit}';
  var RAD={sharp:2,soft:8,round:16};
  var cache={},meta=null;
  function get(u){return cache[u]||(cache[u]=fetch(u).then(function(r){if(!r.ok)throw new Error(r.status+' '+u);return r.json()}))}
  function getMeta(){return meta||(meta=get(BASE+'index.json'))}
  function theme(o,m){
    var c=(o.color||'').toLowerCase(),acc=m.themeDefaults.color,ink=m.themeDefaults.ink;
    if(/^#[0-9a-f]{6}$/.test(c)){acc=c;var n=parseInt(c.slice(1),16),l=(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255));ink=l>150?'#141E27':'#FFFFFF'}
    else if(c in NAMES){var b=m.colors[NAMES[c]];acc=b.accent;ink=b.ink}
    var r=o.radius in RAD?RAD[o.radius]:(isFinite(+o.radius)&&o.radius!==''&&o.radius!=null?+o.radius:m.themeDefaults.radius);
    var mode=o.mode==='dark'?'dark':'light',b2=BENCH[mode];
    return {'--p':acc,'--pi':ink,'--r':r+'px','--bg':b2.bg,'--card':b2.card,'--ink':b2.ink,'--muted':b2.muted,'--line':b2.line};
  }
  function mount(host,comp,vars,bare){
    var root=host.shadowRoot||host.attachShadow({mode:'open'}),w=comp.fitWidth,css=Object.keys(vars).map(function(k){return k+':'+vars[k]}).join(';');
    var inner=w?'<div class="fitbox"><div class="frame" style="width:'+w+'px">'+comp.html+'</div></div>':'<div class="slot">'+comp.html+'</div>';
    var sec=document.createElement('section');sec.style.cssText=css+';padding:'+(bare?(vars['--bg']===BENCH.dark.bg?'12px':0):'24px')+';background:'+(bare&&vars['--bg']!==BENCH.dark.bg?'transparent':'var(--bg)')+';color:var(--ink)';
    sec.innerHTML='<style>'+BASECSS+comp.css+'</style>'+inner;
    root.appendChild(sec);
    root.addEventListener('submit',function(e){e.preventDefault()});
    if(w){var fr=sec.querySelector('.frame'),bx=sec.querySelector('.fitbox');
      var ap=function(){var hw=host.clientWidth||w;
        if(w>=600&&hw>=w){fr.style.width='100%';fr.style.transform='none';bx.style.height='';bx.style.width='';return}
        fr.style.width=w+'px';var s=Math.min(1,Math.max(.2,hw/w));fr.style.transform='scale('+s+')';bx.style.height=Math.ceil(fr.offsetHeight*s)+'px';bx.style.width=Math.ceil(w*s)+'px'};
      ap();if(window.ResizeObserver)new ResizeObserver(ap).observe(host)}
  }
  function opts(el){var d=el.dataset;return {color:d.color||'',mode:d.mode||'',radius:d.radius==null?'':d.radius}}
  function renderEl(el){
    var codes=el.dataset.uiComponent,page=el.dataset.uiPage,o=opts(el);
    return getMeta().then(function(m){
      var vars=theme(o,m);
      if(codes)return Promise.all(codes.split(',').map(function(c){return get(BASE+'components/'+c.trim()+'.json')})).then(function(cs){
        cs.forEach(function(c){var h=document.createElement('div');el.appendChild(h);mount(h,c,vars,true)})});
      if(page)return get(BASE+'templates/'+page+'.json').then(function(t){
        return Promise.all(t.components.map(function(c){return get(BASE+'components/'+c+'.json')})).then(function(cs){
          cs.forEach(function(c){var h=document.createElement('div');el.appendChild(h);mount(h,c,vars,false)})})});
    }).then(function(){el.setAttribute('data-ui-ready','1')}).catch(function(e){el.setAttribute('data-ui-error',String(e.message||e));if(window.console)console.error('[ui-embed]',e)});
  }
  function scan(root){(root||document).querySelectorAll('[data-ui-component]:not([data-ui-ready]):not([data-ui-error]),[data-ui-page]:not([data-ui-ready]):not([data-ui-error])').forEach(function(el){if(!el.__uiBusy){el.__uiBusy=1;renderEl(el)}})}
  window.UIHardware={base:BASE,catalog:getMeta,component:function(c){return get(BASE+'components/'+c+'.json')},template:function(t){return get(BASE+'templates/'+t+'.json')},
    render:function(el,spec){if(typeof el==='string')el=document.querySelector(el);if(spec.component)el.dataset.uiComponent=spec.component;if(spec.page)el.dataset.uiPage=spec.page;['color','mode','radius'].forEach(function(k){if(spec[k]!=null)el.dataset[k]=spec[k]});el.innerHTML='';el.removeAttribute('data-ui-ready');el.removeAttribute('data-ui-error');el.__uiBusy=0;scan(el.parentNode||document)},scan:scan};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){scan()});else scan();
})();
