(function(){
  var DATA=null, state={q:'',company:'',stage:'',type:''};
  var $=function(id){return document.getElementById(id)};
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function hi(s){
    return esc(s).replace(/(\$?\d[\d,.]*(?:\s?[-\u2013]\s?\$?\d[\d,.]*)?\s?(?:%|x|k|M|B|million|billion|times)?\+?)/g,'<b>$1</b>');
  }
  function readURL(){
    var p=new URLSearchParams(location.search);
    state.q=p.get('q')||''; state.company=p.get('company')||'';
    state.stage=p.get('stage')||''; state.type=p.get('type')||'';
    $('q').value=state.q; $('company').value=state.company;
    $('stage').value=state.stage; $('type').value=state.type;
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
    html+='<div class="card-top"><h2>'+esc(e.company)+'</h2>';
    html+='<span class="chip stage">'+esc(e.stage_label)+'</span>';
    html+='<span class="chip type">'+esc(e.type)+'</span></div>';
    html+='<p class="tac">'+esc(e.tactic)+'</p>';
    if(e.result) html+='<p class="res">'+hi(e.result)+'</p>';
    html+='<p class="who">'+esc(e.person)+', '+esc(e.role)+'</p>';
    html+='<a class="src" href="'+esc(e.source_url)+'" target="_blank" rel="noopener">'+esc(e.episode)+' &middot; '+esc(e.date)+'</a>';
    html+='</article>';
    return html;
  }
  function render(){
    var rows=DATA.entries.filter(match);
    $('list').innerHTML=rows.map(card).join('');
    $('empty').hidden=rows.length>0;
    $('showing').textContent=rows.length+' of '+DATA.count+' tactics';
    $('counter').textContent=rows.length+' tactics';
    var active=state.q||state.company||state.stage||state.type;
    $('clear').hidden=!active;
    writeURL();
  }
  function fill(){
    var cos=Array.from(new Set(DATA.entries.map(function(e){return e.company}))).sort(function(a,b){return a.localeCompare(b)});
    $('company').innerHTML='<option value="">All</option>'+cos.map(function(c){
      return '<option value="'+esc(c)+'"'+(c===state.company?' selected':'')+'>'+esc(c)+'</option>'}).join('');
    $('type').innerHTML='<option value="">All</option>'+DATA.types.map(function(t){
      return '<option value="'+t+'"'+(t===state.type?' selected':'')+'>'+t+'</option>'}).join('');
    $('footline').textContent='Compiled from '+DATA.episodes+' episode transcripts of Lenny\'s Podcast. No number appears unless the guest said it.';
  }
  function bind(){
    $('q').addEventListener('input',function(){state.q=this.value.trim();render()});
    ['company','stage','type'].forEach(function(k){
      $(k).addEventListener('change',function(){state[k]=this.value;render()});
    });
    $('clear').addEventListener('click',function(){
      state={q:'',company:'',stage:'',type:''};
      $('q').value='';$('company').value='';$('stage').value='';$('type').value='';
      render();
    });
  }
  fetch('data.json').then(function(r){return r.json()}).then(function(d){
    DATA=d; readURL(); fill(); bind(); render();
  }).catch(function(err){
    $('list').innerHTML='<p class="empty">Could not load data.json.</p>';
    console.error(err);
  });
})();
