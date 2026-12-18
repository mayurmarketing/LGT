(function(){
  var DATA=null;
  var state={q:'',company:'',stage:'',type:''};
  var DD={
    company:{items:[]},
    stage:{items:[{v:'',t:'All'},{v:'0-1',t:'0 to 1'},{v:'1-10',t:'1 to 10'},{v:'10-100',t:'10 to 100'}]},
    type:{items:[]}
  };
  var active={company:-1,stage:-1,type:-1};
  var $=function(id){return document.getElementById(id)};
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function hi(s){
    return esc(s).replace(/(\$?\d[\d,.]*(?:\s?[-\u2013]\s?\$?\d[\d,.]*)?\s?(?:%|x|k|M|B|million|billion|times)?\+?)/g,'<b>$1</b>');
  }
  function readURL(){
    var p=new URLSearchParams(location.search);
    state.q=p.get('q')||''; state.company=p.get('company')||'';
    state.stage=p.get('stage')||''; state.type=p.get('type')||'';
    $('q').value=state.q;
  }
  function writeURL(){
    var p=new URLSearchParams();
    ['q','company','stage','type'].forEach(function(k){ if(state[k]) p.set(k,state[k]) });
    var qs=p.toString();
    history.replaceState(null,'',location.pathname+(qs?'?'+qs:'')+location.hash);
  }
  function match(e){
    if(state.company && e.company!==state.company) return false;
    if(state.stage && e.stage!==state.stage) return false;
    if(state.type && e.type!==state.type) return false;
    if(state.q){
      var hay=(e.company+' '+e.person+' '+e.role+' '+e.type+' '+e.stage_label+' '+e.tactic+' '+e.result+' '+e.episode).toLowerCase();
      var words=state.q.toLowerCase().split(/\s+/).filter(Boolean);
      for(var i=0;i<words.length;i++){ if(hay.indexOf(words[i])===-1) return false }
    }
    return true;
  }
  function card(e){
    var html='<article class="card">';
    var name=e.page?'<a href="'+esc(e.page)+'">'+esc(e.company)+'</a>':esc(e.company);
    html+='<div class="card-top"><h2>'+name+'</h2>';
    html+='<span class="chip stage">'+esc(e.stage_label)+'</span>';
    html+='<span class="chip type">'+esc(e.type)+'</span></div>';
    html+='<p class="tac">'+esc(e.tactic)+'</p>';
    if(e.result) html+='<p class="res">'+hi(e.result)+'</p>';
    html+='<p class="who">'+esc(e.person)+', '+esc(e.role)+'</p>';
    html+='<div class="card-foot">';
    if(e.page) html+='<a class="btn" href="'+esc(e.page)+'">Read full summary <span class="arw">&rarr;</span></a>';
    html+='<a class="src" href="'+esc(e.source_url)+'" target="_blank" rel="noopener">'+esc(e.episode)+' &middot; '+esc(e.date)+'</a>';
    html+='</div>';
    html+='</article>';
    return html;
  }
  function labelFor(key){
    var items=DD[key].items;
    for(var i=0;i<items.length;i++){ if(items[i].v===state[key]) return items[i].t }
    return 'All';
  }
  function paint(key){
    $('val-'+key).textContent=labelFor(key);
    var panel=$('panel-'+key);
    panel.innerHTML=DD[key].items.map(function(it,i){
      var sel=it.v===state[key];
      return '<li class="dd-opt" role="option" id="opt-'+key+'-'+i+'" data-i="'+i+'" data-v="'+esc(it.v)+'"'+
             ' aria-selected="'+(sel?'true':'false')+'"'+(i===active[key]?' data-active="true"':'')+'>'+esc(it.t)+'</li>';
    }).join('');
  }
  function setActive(key,i){
    var items=DD[key].items;
    if(!items.length) return;
    active[key]=Math.max(0,Math.min(items.length-1,i));
    var panel=$('panel-'+key);
    Array.prototype.forEach.call(panel.children,function(el,idx){
      if(idx===active[key]) el.setAttribute('data-active','true'); else el.removeAttribute('data-active');
    });
    var el=panel.children[active[key]];
    if(el){
      $('btn-'+key).setAttribute('aria-activedescendant',el.id);
      var top=el.offsetTop, bottom=top+el.offsetHeight;
      if(top<panel.scrollTop) panel.scrollTop=top;
      else if(bottom>panel.scrollTop+panel.clientHeight) panel.scrollTop=bottom-panel.clientHeight;
    }
  }
  function isOpen(key){ return !$('panel-'+key).hidden }
  function openDD(key){
    Object.keys(DD).forEach(function(k){ if(k!==key) closeDD(k) });
    $('panel-'+key).hidden=false;
    $('btn-'+key).setAttribute('aria-expanded','true');
    document.querySelector('.sel[data-dd="'+key+'"]').setAttribute('data-open','true');
    var idx=0;
    DD[key].items.forEach(function(it,i){ if(it.v===state[key]) idx=i });
    setActive(key,idx);
  }
  function closeDD(key){
    var panel=$('panel-'+key);
    if(!panel) return;
    panel.hidden=true;
    $('btn-'+key).setAttribute('aria-expanded','false');
    $('btn-'+key).removeAttribute('aria-activedescendant');
    document.querySelector('.sel[data-dd="'+key+'"]').removeAttribute('data-open');
  }
  function closeAll(){ Object.keys(DD).forEach(closeDD) }
  function choose(key,v){
    state[key]=v;
    paint(key);
    closeDD(key);
    $('btn-'+key).focus();
    render();
  }
  function render(){
    var rows=DATA.entries.filter(match);
    $('list').innerHTML=rows.map(card).join('');
    $('empty').hidden=rows.length>0;
    $('showing').textContent=rows.length+' of '+DATA.count+' tactics';
    $('counter').textContent=rows.length+' tactics';
    var isActive=state.q||state.company||state.stage||state.type;
    $('clear').hidden=!isActive;
    writeURL();
  }
  function fill(){
    var cos=Array.from(new Set(DATA.entries.map(function(e){return e.company}))).sort(function(a,b){return a.localeCompare(b)});
    DD.company.items=[{v:'',t:'All'}].concat(cos.map(function(c){return {v:c,t:c}}));
    DD.type.items=[{v:'',t:'All'}].concat(DATA.types.map(function(t){return {v:t,t:t}}));
    Object.keys(DD).forEach(paint);
    $('footline').textContent='Compiled from '+DATA.episodes+' episode transcripts of Lenny\'s Podcast. No number appears unless the guest said it.';
  }
  function bind(){
    $('q').addEventListener('input',function(){state.q=this.value.trim();render()});
    Object.keys(DD).forEach(function(key){
      var btn=$('btn-'+key), panel=$('panel-'+key);
      btn.addEventListener('click',function(ev){
        ev.stopPropagation();
        if(isOpen(key)) closeDD(key); else openDD(key);
      });
      btn.addEventListener('keydown',function(ev){
        var k=ev.key, n=DD[key].items.length;
        if(k==='ArrowDown'){ ev.preventDefault(); if(!isOpen(key)) openDD(key); else setActive(key,active[key]+1) }
        else if(k==='ArrowUp'){ ev.preventDefault(); if(!isOpen(key)) openDD(key); else setActive(key,active[key]-1) }
        else if(k==='Home'&&isOpen(key)){ ev.preventDefault(); setActive(key,0) }
        else if(k==='End'&&isOpen(key)){ ev.preventDefault(); setActive(key,n-1) }
        else if(k==='Enter'||k===' '){
          if(isOpen(key)){ ev.preventDefault(); var it=DD[key].items[active[key]]; if(it) choose(key,it.v) }
          else if(k==='Enter'){ ev.preventDefault(); openDD(key) }
        }
        else if(k==='Escape'){ if(isOpen(key)){ ev.preventDefault(); closeDD(key) } }
        else if(k==='Tab'){ closeDD(key) }
      });
      panel.addEventListener('click',function(ev){
        var li=ev.target.closest('.dd-opt');
        if(!li) return;
        choose(key,li.getAttribute('data-v'));
      });
      panel.addEventListener('mousemove',function(ev){
        var li=ev.target.closest('.dd-opt');
        if(li) setActive(key,parseInt(li.getAttribute('data-i'),10));
      });
    });
    document.addEventListener('click',function(ev){
      if(!ev.target.closest('.sel')) closeAll();
    });
    document.addEventListener('keydown',function(ev){
      if(ev.key==='Escape'){ Object.keys(DD).forEach(function(k){ if(isOpen(k)){ closeDD(k); $('btn-'+k).focus() } }) }
    });
    $('clear').addEventListener('click',function(){
      state={q:'',company:'',stage:'',type:''};
      $('q').value=''; Object.keys(DD).forEach(paint);
      render();
    });
  }
  fetch('data-v3.json').then(function(r){return r.json()}).then(function(d){
    DATA=d;
    var want=new URLSearchParams(location.search).get('open');
    readURL(); fill(); bind(); render();
    if(want && DD[want]) openDD(want);
  }).catch(function(err){
    $('list').innerHTML='<p class="empty">Could not load data.json.</p>';
    console.error(err);
  });
})();
