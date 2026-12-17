(()=>{
"use strict";
// Only the model supplies answers. Every illustration is optional.
function makeUI(root,media,artActions,options) {
  const base=(options && options.base)||'assets/checkup77/media/';
  const one=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
  const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const paths={
    back:'M20 12H4m7-7-7 7 7 7', arrow:'M9 5l7 7-7 7', check:'M4 13l5 5L20 6',
    tip:'M9 18h6M10 21h4M9 15c0-2-3-2.5-3-7a6 6 0 0 1 12 0c0 4.5-3 5-3 7',
    pad:'M8 5H5v16h14V5h-3M9 3h6v4H9zM9 13l2 2 4-5',
    mute:'M3 9h3l6-5v16l-6-5H3zM16 10l5 5m0-5-5 5',
    sound:'M3 9h3l6-5v16l-6-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
    stills:'M3 4h18v16H3zM3 17l6-7 5 5 3-3 4 4M16 8h.1',
    pause:'M9 5v14M15 5v14', play:'M7 4l12 8-12 8z',
    replay:'M4 5v6h6M4 11a8 8 0 1 1 2 7', alert:'M2 21h20L12 3zM12 10v4m0 3h.1'
  };
  const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="c77-icon" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
  const press=(id,inner,cls,attr)=>'<button type="button" class="c77-btn '+(cls||'')+'" data-go="'+esc(id)+'" '+(attr||'')+'>'+inner+'</button>';
  const go=(id,label,cls)=>press(id,esc(label),cls);
  const pos=(x,y)=>' style="left:'+x+'%;top:'+y+'%"';
  const label=name=>'<span class="c77-eyebrow">'+esc(name)+'</span>';
  const pins={
    gutters:[48.5,39,75,16,56,16], pipe:[33.1,63.6,61,56,37,56],
    land:[61.5,79.2,73,95,64,95], dryer:[23.7,62.8,19.5,46,23.7,46],
    bend:[49,13,76,15,53,15], seam:[48,53.3,23,45,43,45], bottom:[50,89.6,75,77,55,77]
  };
  const centers=id=>{
    const [scene,opt]=id.split('.');
    if(scene==='seam') return pins.seam;
    if(scene==='bend'||scene==='upper_detail') return pins.bend;
    if(scene==='o_where') return opt==='bottom'?pins.bottom:pins.bend;
    return pins[({edge:'gutters',lawn:'land',vent:'dryer'})[opt]||opt];
  };
  const mediaSets={
    gutters:'front behind', valley:'full past', bend:'elbow above rim', upper_detail:'elbow above rim',
    miter:'drops', bottom:'open buried', land:'wall yard', loose:'gap wall', condition:'dip gap mark',
    far:'both', daylight:'out dry', grate:'in out wet', hood:'flowing limited shut', load:'usual heavy',
    duct:'screen run', exit:'exit0 exit1 exit2', gu_debris:'leaves needles grit',
    gu_existing:'none yes_clog yes_damaged', o_where:'front_edge behind',
    o_discharge:'onto_ground into_ground', 
    d_where:'foundation yard',r_condition:'sagging fascia',gu_condition:'solid sagging'
  };
  const examples={unsure:'house',services:'house',r_extent:'house',rp_extent:'house',
    c_history:'clear',u_history:'clear',c_downspout:'downspout',dr_history:'cutaway',
    dryer:'dryer',drywell:'drywell-surface',u_symptom:'house',rp_reason:'seamless'};
  let view,paused=false,enabled=false,manualStill=false,visible=false;
  let playing=false,motionAsked=false,frame=0,sound=null,stopLoad,sizes,near,observer,spent=0;
  // One allowance per loaded guide, including Back, Edit and Start over.
  // Keep the two maps in reserve even on a very long visit. Comparing
  // pictures always comes before fetching optional motion.
  const allowance=338000,playLimit=266000;
  const used=new Set(), cache=new Map();
  const web=/^https?:$/.test(location.protocol);
  const canPlay=!!document.createElement('video').canPlayType('video/webm');
  let playable=false,onDemand=false,unavailable=false;
  // For HTTP(S), keep each small static file just once. Reuse the same
  // object URL for later screens and replay, even if caching is disabled.
  // URLs expire with the document. The offline file mirror loads directly.
  function asset(name,ready,fail) {
    if(!web) {ready(base+name);return;}
    if(!window.fetch || !window.AbortController || !window.URL || !URL.createObjectURL) {fail();return;}
    if(!cache.has(name)) {
      const type=name.endsWith('.webp')?'image/webp':name.endsWith('.mp3')?'audio/mpeg':'video/webm';
      const abort=new AbortController();
      const timer=setTimeout(()=>abort.abort(),8000);
      const job=fetch(base+name,{mode:'same-origin',redirect:'error',signal:abort.signal})
        .then(r=>{if(!r.ok) throw Error();return r.blob();})
        .then(b=>{
          if(!b.size || (b.type && b.type!==type && b.type!=='application/octet-stream')) throw Error();
          return URL.createObjectURL(b.slice(0,b.size,type));
        })
        .finally(()=>clearTimeout(timer));
      cache.set(name,job);
    }
    cache.get(name).then(ready,fail);
  }
  const motion=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  const conn=navigator.connection;
  const constrained=()=>!motion || motion.matches || (conn && (conn.saveData||/2g/.test(conn.effectiveType)));
  const stills=()=>!!(manualStill||constrained());
  const approvedCap=spot=>view.history.some(h=>h.id==='destination.far' && h.spot===spot);
  function art(key,id,animate,spot) {
    const a=media[key];
    if(!a || (key==='cap' && !approvedCap(spot||view.spot))) return '';
    let ring='';
    if(id) {
      const [x,y]=((key==='house'||key==='downspout') && centers(id))||[a.x,a.y];
      if(x!=null && y!=null) ring='<span class="c77-ring"'+pos(x,y)+'></span>';
    }
    return '<span aria-hidden="true" class="c77-media" data-media="'+esc(key)+'"'+(animate&&a.v?' data-clip':'')+' style="--ratio:'+(100*a.h/a.w).toFixed(3)+'%"><img alt="" decoding="async" width="'+a.w+'" height="'+a.h+'">'+ring+'</span>';
  }
  const selected=c=>c.id===view.selected?' c77-selected':'';
  function house(isPipe) {
    const scene=view.screen, items=isPipe?['bend','seam','bottom']:['gutters','pipe','land','dryer'];
    let links='',buttons='';
    items.forEach((key,i)=>{
      const c=view.choices.find(a=>a.id===scene+'.'+key);
      if(!c) return;
      const [x,y,l,t,u,v]=pins[key],points=[x,y,u,v,l,t].join(' ');
      const line='<polyline vector-effect="non-scaling-stroke" points="'+points+'"';
      links+=line+' stroke="#123353" stroke-width="3.6"/>'+line+' stroke="#ffe8ae" stroke-width="1.8"/>';
      const pin='<span aria-hidden="true" class="c77-pin"'+pos(x,y)+'>'+(i+1)+'</span>';
      const name='<span class="c77-label"'+pos(l,t)+'><b>'+(i+1)+'</b>'+esc(c.label)+icon('arrow')+'</span>';
      buttons+=press(c.id,pin+name,'c77-target c77-'+key+selected(c),'aria-label="'+(i+1)+'. '+esc(c.label)+'"');
    });
    return '<div class="c77-map"><div class="c77-field">'+art(isPipe?'downspout':'house')+
      '<svg class="c77-wires" aria-hidden="true" viewBox="0 0 100 100" fill="none" preserveAspectRatio="none">'+links+'</svg></div>'+buttons+'</div>';
  }
  function trace() {
    const d='M420 149L210 199Q211 205 220 211L221 337L227 346';
    const rail=(width,color)=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" pathLength="100" stroke-dasharray="100 100"><animate attributeName="stroke-dashoffset" values="100;0;0" keyTimes="0;0.65;1" dur="4.8s" repeatCount="indefinite"/></path>';
    return '<svg class="c77-trace" aria-hidden="true" viewBox="0 0 666 440" fill="none">'+
      '<defs><radialGradient id="c77-glow"><stop stop-color="#fff"/><stop offset=".35" stop-color="#67e4ff"/><stop offset="1" stop-color="#67e4ff" stop-opacity="0"/></radialGradient></defs>'+
      '<g>'+rail(8,'#066eaa')+rail(4,'#89eeff')+
      '<g><circle r="31" fill="url(#c77-glow)"/><circle r="7" fill="#ffb800" stroke="white" stroke-width="3"/><animateMotion path="'+d+'" dur="4.8s" keyTimes="0;0.65;1" keyPoints="0;1;1" calcMode="linear" repeatCount="indefinite"/></g>'+
      '<animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.06;0.65;0.81;1" dur="4.8s" repeatCount="indefinite"/></g>'+
      '<ellipse cx="228" cy="349" ry="5" stroke="#75e2ff" stroke-width="4"><animate attributeName="rx" values="0;0;24;24" keyTimes="0;0.65;0.8;1" dur="4.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.64;0.66;0.83;1" dur="4.8s" repeatCount="indefinite"/></ellipse></svg>';
  }

  function row(c,cls,tile) {
    const picked=c.id===view.selected;
    return press(c.id,(tile||'')+'<span class="c77-name"><span>'+esc(c.label)+'</span><span class="c77-next">'+icon(picked?'check':'arrow')+'</span></span>',
      (tile?'c77-tile':'c77-row')+selected(c)+' '+(cls||''),picked?'aria-current="true"':'');
  }
  const rows=html=>html?'<div class="c77-rows">'+html+'</div>':'';
  const tip=txt=>txt?'<div class="c77-tip">'+icon('tip')+'<div><strong>Good to know</strong> '+esc(txt)+'</div></div>':'';
  function urgent(v) {
    if(v.safety || v.mode!=='dryer') return '';
    const choices=v.screen==='dryer' ? v.choices.filter(c=>/^dryer\.(hot|fire)$/.test(c.id)) :
      [{id:'urgent:hot',label:'Unusual heat or a burning smell'},{id:'urgent:fire',label:'I suspect a fire'}];
    return '<div class="c77-warn">'+choices.map(c=>press(c.id,icon('alert')+esc(c.label),'c77-alert')).join('')+'</div>';
  }
  function nav(v) {
    let html='';
    if(v.canAdd) html+=go('add','Add another spot');
    if(v.canChange) html+=go('change','Change requested service');
    if(v.canHouse) html+=go('house',v.cancelSpot?'Cancel this change':v.history.length?'Return to the house and clear answers':'Return to the house');
    if(v.canEdit && v.history.length) html+='<details><summary>Edit answers</summary>'+
      v.history.map(h=>press('edit:'+h.index,'<small>'+esc((h.spot && v.spots.length>1?'Spot '+h.spot+' · ':'')+h.heading)+'</small>'+esc(h.label),'c77-edit')).join('')+'</details>';
    if(v.canReset) html+=go('reset','Start over');
    return html?'<div class="c77-nav">'+html+'</div>':'';
  }
  const back=v=>v.canBack?press('back',icon('back')+'Back','c77-back'):'';
  const controls=v=>back(v)+urgent(v)+nav(v);
  function toolbar(home) {
    const b=(key,text,k,hide)=>'<button type="button" class="c77-tool" data-ui="'+key+'" aria-label="'+text+'" title="'+text+'">'+icon(k||key)+(hide?'':'<span>'+text+'</span>')+'</button>';
    return '<div class="c77-toolbar">'+(home?'':back(view))+
      '<div class="c77-tools" role="group" aria-label="Picture and sound controls">'+b('stills','Still images')+b('pause','Pause motion','',true)+b('replay','Replay motion','',true)+b('sound','Sound off','mute')+'</div></div>';
  }
  function result() {
    const v=view;
    const spots=v.spots.map((s,i)=>{
      const key=artActions[s.art];
      const picture=art(key,s.art,!/^(miter|elbow|tracking|limited|flowing)$/.test(key) && i===0,s.number);
      const second=/^(bottom\.(buried|setup)|cap\.atHome)$/.test(s.art) && v.history.find(h=>h.spot===s.number && h.id!==s.art && /^(far\.both|grate\.(in|out|wet)|daylight\.(out|dry))$/.test(h.id));
      const extra=second?art(artActions[second.id],second.id,false,s.number):'';
      const visuals=extra?'<div class="c77-duo"><figure>'+picture+'<figcaption>At the house</figcaption></figure><figure>'+extra+'<figcaption>In the yard</figcaption></figure></div>':picture;
      return '<section class="c77-spot">'+visuals+'<div>'+label((v.spots.length>1?'Spot '+s.number+' · ':'')+'You noticed')+
        '<h4>'+esc(s.area)+'</h4>'+s.facts.map(f=>'<p>'+esc(f)+'</p>').join('')+'</div>'+
        '<div class="c77-checks">'+icon('pad')+'<div><strong>What we’d check first</strong>'+s.checks.map(f=>'<p>'+esc(f)+'</p>').join('')+'</div></div></section>';
    }).join('');
    return urgent(v)+(spots || (!v.request?'<p class="c77-open">It’s fine to leave the cause open. Describe what caught your eye when you request your estimate.</p>':''))+(v.request || v.details.length?'<div class="c77-request">'+(v.request?label('You requested')+'<h4>'+esc(v.request)+'</h4>':'')+
      v.details.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>':'')+
      (v.conflict?'<div class="c77-clarify">'+esc(v.tip)+'</div>':'')+
      v.choices.map(c=>row(c,/\.request$/.test(c.id)?'c77-primary':'')).join('');
  }
  function carry() {
    const v=view,s=v.spots.find(x=>x.number===v.spot);
    if(!s || v.screen==='far' && s.art==='far.both') return '';
    const answer=v.history.find(h=>h.spot===s.number && h.id===s.art);
    if(!answer) return '';
    const key=artActions[s.art];
    if(/^(house|downspout)$/.test(key) && v.screen!=='seam' && v.screen!=='along') return '';
    return '<div class="c77-chosen">'+(key==='cap'?'':art(key,s.art,false,s.number))+'<div>'+label('Your choice')+esc(answer.label)+'</div></div>';
  }
  function examplesFor(v) {
    const scene=v.screen;
    const seen=id=>v.history.some(h=>h.spot===v.spot && h.id===id);
    const frame=(key,caption,animate)=>'<figure>'+art(key,'',animate)+'<figcaption>'+esc(caption)+'</figcaption></figure>';
    const pair=(key1,cap1,key2,cap2)=>'<div class="c77-tiles c77-examples">'+frame(key1,cap1)+frame(key2,cap2)+'</div>';
    if(scene==='d_outlet') return pair('dry','Above ground','neutral','Enters a buried pipe');
    if(scene==='dr_history') return pair('hose','Short connector','cutaway','Full vent path');
    if(scene==='cap' && (seen('bottom.buried')||seen('bottom.setup'))) return '<div class="c77-example">'+art('neutral')+'</div>';
    if(scene==='timing' && seen('land.yard') && !seen('land.wall'))
      return pair('disperses','The water cleared','pools','Water stayed in the yard');
    if(scene==='along' && seen('gutters.guard'))
      return '<div class="c77-example">'+frame('roofguard','Example of water crossing a guard',true)+'</div>';
    if(scene==='dr_airflow') return '<div class="c77-example">'+frame('closed','An outdoor vent cover')+'</div>';
    if(scene==='u_when' || scene==='o_cleaned') {
      const h=v.history.find(h=>h.spot===0 && artActions[h.id]);
      if(h) return '<div class="c77-chosen">'+art(artActions[h.id],h.id)+'<div>'+label('Your choice')+esc(h.label)+'</div></div>';
    }
    if(scene==='rp_condition') return pair('seamless','A straight run','sag','A low section');
    if(scene==='d_rain') return pair('disperses','Water cleared','pools','Water remained');
    return examples[scene]?'<div class="c77-example">'+art(examples[scene])+'</div>':'';
  }
  function content() {
    const v=view,scene=v.screen,map=scene==='areas'||scene==='pipe';
    if(/^(result|review)$/.test(scene)) return result();
    const sub={areas:'Tap the part of the house that looks closest.',pipe:'Follow the downspout from the gutter to the ground.',
      bottom:'Which one looks more like your downspout?',hood:'Think back to the last time you saw it running.',
      far:'This example shows water coming out at a lawn cap.', miter:'Look underneath the corner where the two gutter runs meet.'};
    let html=(sub[scene]?'<p class="c77-sub">'+sub[scene]+'</p>':'') + urgent(v);
    if(map) html+=house(scene==='pipe');
    if(scene==='conflict') html+='<div class="c77-pair">'+v.pair.map((t,i)=>press('edit:'+v.pairIndices[i],esc(t)+'<strong>Edit</strong>','c77-edit')).join('')+'</div>';
    if(/^(along|valley|wallpath|settle|seam|far|exit|scope|intent|timing_house|timing|destination)$/.test(scene)) html+=carry();
    html+=examplesFor(v);
    const available=v.choices.filter(c=> !/^(areas\.(gutters|pipe|land|dryer)|pipe\.(bend|seam|bottom)|dryer\.(hot|fire))$/.test(c.id));
    const pictureIds=(mediaSets[scene]||'').split(' ').map(a=>scene+'.'+a);
    const group=available.filter(c=>pictureIds.includes(c.id) && !!media[artActions[c.id]]);
    if(scene==='bottom' && options && options.buriedFirst===true) group.reverse();
    const other=available.filter(c=>!group.includes(c) && !/\.request$/.test(c.id));
    const primary=available.find(c=>/\.request$/.test(c.id));
    if(group.length) {
      const animated=/^(gutters|valley|bend|upper_detail|bottom|land|miter|far|grate|hood)$/.test(scene);
      html+='<div class="c77-tiles c77-n'+group.length+'">'+group.map(c=>row(c,'',art(artActions[c.id],'',animated))).join('')+'</div>';
    }
    if(scene==='bottom' && other[0] && other[0].id==='bottom.puddle') html+=row(other.shift(),'c77-peer');
    if(scene==='gutters' && other[0] && other[0].id==='gutters.miter') {
      const c=other.shift();
      html+=press(c.id,art('miter-dry')+esc(c.label)+icon('arrow'),'c77-row c77-corner'+selected(c));
    }
    if(v.tip) html+=tip(v.tip);
    html+=rows(other.map(c=>row(c)).join(''));
    if(primary) html+=row(primary,'c77-shortcut');
    return html;
  }
  // Work with the size of the real, rendered label. At large text sizes, keep
  // the numbered anchors live and put the same buttons in rows beneath the map.
  function fit() {
    const map=one('.c77-map');
    if(!map || !map.offsetWidth || !view || view.screen==='home') return;
    map.classList.remove('c77-list');
    const w=map.offsetWidth;
    map.style.setProperty('--letter',Math.min(w*.039,12.2+Math.max(0,w-320)*.023)+'px');
    map.classList.toggle('c77-small',w<555);
    const rect=el=>el.getBoundingClientRect();
    const box=rect(map), labels=all('.c77-label').map(rect), points=all('.c77-pin').map(rect);
    const collision=(a,b)=>a.left<b.right+2 && a.right>b.left-2 && a.top<b.bottom+2 && a.bottom>b.top-2;
    if(labels.some((a,i)=>a.left<box.left+1||a.right>box.right-1||a.top<box.top||a.bottom>box.bottom+12 ||
       labels.slice(i+1).concat(points).some(b=>collision(a,b)))) {
      const offsets=points.map(p=>(p.top+p.bottom)/2-box.top);
      map.classList.add('c77-list');
      all('.c77-pin').forEach((p,i)=>p.style.setProperty('--pin',offsets[i]+'px'));
    }
  }
  function announce(message) {
    const node=one('.c77-status');
    if(node) node.textContent=message;
  }
  function tools() {
    const control=key=>one('[data-ui="'+key+'"]'), pause=control('pause');
    if(!pause || !view) return;
    const still=control('stills'), mute=control('sound'), repeat=control('replay');
    const manual=onDemand&&!motionAsked;
    pause.hidden=!playable;
    repeat.hidden=!playable||view.screen==='home';
    repeat.title=manual?(view.screen==='hood'?'Play flap examples':'Play motion'):'Replay motion';
    repeat.setAttribute('aria-label',repeat.title);
    repeat.innerHTML=icon(manual?'play':'replay');
    pause.disabled=manual||unavailable||stills();
    repeat.disabled=unavailable||stills();
    still.setAttribute('aria-pressed',String(stills()));
    still.setAttribute('aria-disabled',String(!!constrained()));
    pause.innerHTML=icon(paused?'play':'pause');
    pause.title=paused?'Resume motion':'Pause motion';
    pause.setAttribute('aria-label',pause.title);
    mute.title=enabled?'Sound on':'Sound off';
    mute.innerHTML=icon(enabled?'sound':'mute')+'<span>'+mute.title+'</span>';
    mute.setAttribute('aria-label',mute.title);
    mute.setAttribute('aria-pressed',String(enabled));
  }
  function release(player) {
    player.onerror=player.oncanplay=player.onwaiting=player.onstalled=null;
    player.pause();
    player.removeAttribute('src');
    player.load();
    player.remove();
  }
  function hush() {if(sound) release(sound); sound=null;}
  function silent() {hush(); enabled=false; tools();}
  function chime(key) {
    if(!enabled || !view || view.safety || document.hidden) return;
    hush();
    const a=sound=new Audio();
    a.preload='none';
    const fail=()=>{if(a===sound){silent();announce('Sound is unavailable.');}};
    a.onerror=fail;
    a.volume=.38;
    asset(key+'.mp3',url=>{
      if(a!==sound) return;
      a.src=url;
      try {const p=a.play(); if(p) p.catch(fail);} catch(e) {fail();}
    },fail);
  }
  function halt() {
    frame++;
    if(stopLoad) stopLoad();
    stopLoad=null;
    all('video').forEach(release);
    all('.c77-trace').forEach(x=>x.remove());
    playing=false;
  }
  // Reserve whole comparisons before their controls appear. If a long
  // exploration exhausts the allowance, retain all captions and answers.
  function admit(records,clip=false) {
    const next=new Map();
    records.forEach(a=>{
      const file=clip?a.v:a.s;
      if(!used.has(file)) next.set(file,clip?a.m:a.b);
    });
    if(!next.size) return true;
    const total=spent+Array.from(next.values()).reduce((a,b)=>a+b,0);
    if(total>(clip?playLimit:allowance)) return false;
    if(!clip) {
      next.forEach((bytes,file)=>used.add(file));
      spent=total;
    }
    return true;
  }
  admit([media.house,media.downspout]);
  function plan() {
    for(const tiles of all('.c77-tiles,.c77-duo')) {
      const items=Array.from(tiles.querySelectorAll('.c77-media'));
      if(admit(items.map(n=>media[n.dataset.media]))) continue;
      if(tiles.matches('.c77-examples')) tiles.remove();
      else items.forEach(n=>n.remove());
    }
    all('.c77-media').forEach(n=>{
      if(!admit([media[n.dataset.media]])) (n.closest('.c77-example')||n).remove();
    });
    const clips=all('[data-clip]').map(n=>media[n.dataset.media]);
    playable=view.screen==='home'||(clips.length>0 && canPlay && admit(clips,true));
    const fresh=clips.some(a=>!used.has(a.v));
    onDemand=view.screen==='hood'||(fresh && (view.spot>1 || !/^(gutters|bend|bottom|land|miter|far|along)$/.test(view.screen)));
  }
  // Playback is all or nothing for a comparison. Rejection, buffering or a
  // missing clip puts both stills back, leaving the text and geometry untouched.
  function start() {
    if(!view || !visible || document.hidden || !playable || unavailable || paused || stills() || playing || (onDemand && !motionAsked)) return;
    const holder=one('.c77-field .c77-ready');
    if(view.screen==='home' && holder) {
      holder.insertAdjacentHTML('beforeend',trace());
      playing=true;
      return;
    }
    const nodes=all('[data-clip]');
    if(!nodes.length || one('.c77-tiles:not(.c77-loaded)') || !nodes.every(n=>n.classList.contains('c77-ready'))) return;
    const clips=nodes.map(n=>media[n.dataset.media]);
    if(!admit(clips,true)) return;
    for(const a of clips) if(!used.has(a.v)) {used.add(a.v);spent+=a.m;}
    playing=true;
    const token=++frame;
    const fail=()=>{
      if(token!==frame) return;
      halt();
      unavailable=true;
      tools();
      announce('Motion unavailable. You can use the pictures and text.');
    };
    const timer=setTimeout(fail,4300);
    stopLoad=()=>clearTimeout(timer);
    const videos=[];
    let ready=0,started=false;
    const goNow=()=>{
      if(++ready!==nodes.length || token!==frame) return;
      try {
        Promise.all(videos.map(v=>v.play())).then(()=>{
          if(token!==frame) return;
          stopLoad();
          started=true;
          videos.forEach(v=>v.classList.add('c77-on'));
        }).catch(fail);
      } catch(e) {fail();}
    };
    nodes.forEach((n,i)=>{
      const v=document.createElement('video');
      videos.push(v);
      v.muted=true;
      v.loop=true;
      v.playsInline=true;
      v.setAttribute('muted','');
      v.setAttribute('playsinline','');
      v.disablePictureInPicture=true;
      v.oncanplay=()=>{v.oncanplay=null;goNow();};
      v.onerror=v.onstalled=fail;
      v.onwaiting=()=>{if(started) fail();};
      n.appendChild(v);
      asset(clips[i].v,url=>{if(token===frame) v.src=url;},fail);
    });
  }
  function load() {
    if(!view || view.safety || document.hidden) return;
    const pending=all('.c77-media').filter(n=>!n.dataset.requested);
    function failed(n) {
      const map=n.closest('.c77-map');
      if(map) map.classList.add('c77-missing');
      const group=n.closest('.c77-tiles');
      if(group) group.classList.add('c77-incomplete');
      n.classList.add('c77-broken');
      if(map || group || n.hasAttribute('data-clip')) {unavailable=true;tools();}
      announce('A picture is unavailable. All text choices still work.');
    }
    pending.forEach(n=>{
      const img=n.querySelector('img');
      img.onload=()=>{
        if(!root.contains(n)) return;
        n.classList.add('c77-ready');
        const tiles=n.closest('.c77-tiles');
        if(tiles && !tiles.querySelector('.c77-media:not(.c77-ready)')) tiles.classList.add('c77-loaded');
        start();
      };
      img.onerror=()=>{if(root.contains(n)) failed(n);};
      n.dataset.requested='1';
      asset(media[n.dataset.media].s,url=>{if(root.contains(n)) img.src=url;},img.onerror);
    });
  }
  function hide() {halt(); hush();}
  function resume() {
    if(!view || view.safety || !visible || document.hidden) return;
    load();
    start();
  }
  function close() {
    view=null;
    [observer,near,sizes].forEach(o=>{if(o)o.disconnect();});
    observer=near=sizes=null;
    hide();
    visible=false;
    all('.c77-media img').forEach(img=>{
      img.onload=img.onerror=null;
      if(!img.complete) img.removeAttribute('src');
    });
  }
  function observe(v) {
    if(one('.c77-map')) {
      fit();
      if(window.ResizeObserver) {
        let width;
        sizes=new ResizeObserver(items=>{
          const w=items[0].contentRect.width;
          if(width!==w && view===v) {width=w;requestAnimationFrame(()=>{if(view===v)fit();});}
        });
        sizes.observe(root);
      }
      if(document.fonts) document.fonts.ready.then(()=>{if(view===v)fit();});
    }
    const zone=one('.c77-tiles,.c77-field,.c77-example,.c77-spot')||root;
    if(!window.IntersectionObserver) {visible=true;manualStill=true;tools();load();return;}
    near=new IntersectionObserver(entries=>{
      if(view===v && entries[entries.length-1].isIntersecting) load();
    },{rootMargin:'180px 0px'});
    near.observe(zone);
    observer=new IntersectionObserver(entries=>{
      if(view!==v) return;
      visible=entries[entries.length-1].isIntersecting;
      if(visible) resume(); else hide();
    });
    observer.observe(zone);
  }
  function show(v) {
    const from=view;
    close();
    view=v;
    motionAsked=unavailable=false;
    root.dataset.screen=v.screen;
    const home=v.screen==='home', heading='<h3 class="c77-heading" tabindex="-1">'+esc(v.heading)+'</h3>';
    let html;
    if(v.safety) {
      silent();
      html='<div class="c77-stop" role="alert">'+icon('alert')+heading+'<p>'+esc(v.tip)+'</p>'+
        (v.safety==='hot'?v.choices.map(c=>go(c.id,c.label,'c77-alert')).join('')+go('correct','I chose this by mistake'):'')+'</div>';
    } else if(home) html='<div class="c77-home"><p class="c77-ask">Choose an area</p>'+house(false)+toolbar(true)+'</div>';
    else {
      const progress=v.optional?label('Optional service details'):'<div class="c77-track" aria-hidden="true"><span style="width:'+
        (/^(result|review|conflict)$/.test(v.screen)?100:Math.min(94,Math.round(100-100/Math.max(1,v.step))))+'%"></span></div>';
      html=toolbar(false)+progress+heading+content()+nav(v);
    }
    root.innerHTML='<div class="'+(home?'c77-intro':'c77-card')+'">'+html+'<div class="c77-status" role="status"></div></div>';
    if(!v.safety) {
      plan();
      tools();
      observe(v);
      if(from && !home) chime(/^(result|review)$/.test(v.screen)?'resolved':v.screen==='bottom'?'water':'touch');
    }
    return one('.c77-heading');
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-ui]');
    if(!b || !root.contains(b) || !view || view.safety || b.disabled) return;
    const k=b.dataset.ui;
    if(k==='sound') {enabled=!enabled;if(enabled) chime('touch');else hush();}
    if(k==='stills') {
      if(constrained()) {announce('Still images are on for your device settings.');return;}
      manualStill=!manualStill;
    }
    if(k==='pause') paused=!paused;
    if(k==='replay') {paused=false;motionAsked=true;}
    if(k!=='sound') {halt();resume();}
    tools();
  });
  const changed=()=>{halt();tools();resume();};
  if(motion && motion.addListener) motion.addListener(changed);
  if(conn && conn.addEventListener) conn.addEventListener('change',changed);
  window.addEventListener('resize',fit);
  window.addEventListener('pagehide',()=>{hide();silent();});
  window.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',()=>document.hidden?hide():resume());
  return {show,close,announce,silent,controls(v){root.dataset.screen=v.screen;return controls(v);}};
}

document.getElementById("cf77").dispatchEvent(new CustomEvent("cf77:art",{detail:root=>makeUI(root,{"basin":{"s":"basin.webp","w":320,"h":200,"x":21,"y":34,"b":12898},"behind":{"s":"behind.webp","w":352,"h":220,"x":54,"y":43,"b":4672,"v":"behind.webm","m":26884},"bulky":{"s":"bulky.webp","w":272,"h":272,"x":66,"y":52,"b":4924},"buried":{"s":"buried.webp","w":352,"h":220,"x":46,"y":48,"b":8948,"v":"buried.webm","m":36887},"cap":{"s":"cap.webp","w":480,"h":480,"x":52,"y":42,"b":23252,"v":"cap.webm","m":71151},"clear":{"s":"clear.webp","w":272,"h":272,"x":50,"y":50,"b":2926},"cutaway":{"s":"cutaway.webp","w":384,"h":256,"x":54,"y":58,"b":5546},"d-low":{"s":"d-low.webp","w":288,"h":288,"x":51,"y":78,"b":5880},"daylight":{"s":"daylight.webp","w":320,"h":200,"x":53,"y":46,"b":11048,"v":"daylight.webm","m":34473},"disperses":{"s":"disperses.webp","w":320,"h":200,"x":50,"y":60,"b":9892},"downspout":{"s":"downspout.webp","w":508,"h":336,"x":48,"y":53.3,"b":25322},"dry":{"s":"dry.webp","w":248,"h":248,"x":50,"y":47,"b":8470},"dryer":{"s":"dryer.webp","w":384,"h":240,"x":50,"y":50,"b":3602},"drywell-surface":{"s":"drywell-surface.webp","w":240,"h":240,"x":51,"y":48,"b":14884},"elbow":{"s":"elbow.webp","w":384,"h":240,"x":48,"y":51,"b":2482,"v":"elbow.webm","m":16083},"fill":{"s":"fill.webp","w":320,"h":200,"x":51,"y":49,"b":10860,"v":"fill.webm","m":34187},"flowing":{"s":"flowing.webp","w":384,"h":240,"x":50,"y":49,"b":3768,"v":"flowing.webm","m":15689},"front":{"s":"front.webp","w":352,"h":220,"x":48,"y":29,"b":6784,"v":"front.webm","m":36458},"gap":{"s":"gap.webp","w":272,"h":272,"x":49,"y":49,"b":3282},"gap-pipe":{"s":"gap-pipe.webp","w":272,"h":272,"x":50,"y":50,"b":2190},"granules":{"s":"granules.webp","w":272,"h":272,"x":50,"y":49,"b":7912},"guard-leaves":{"s":"guard-leaves.webp","w":272,"h":272,"x":45,"y":52,"b":5902},"guard-lift":{"s":"guard-lift.webp","w":272,"h":272,"x":57,"y":50,"b":4728},"high":{"s":"high.webp","w":288,"h":288,"x":51,"y":43,"b":5928},"hose":{"s":"hose.webp","w":336,"h":210,"x":50,"y":50,"b":2852},"house":{"s":"house.webp","w":768,"h":508,"x":48.5,"y":39,"b":41252},"inlet":{"s":"inlet.webp","w":320,"h":200,"x":38,"y":40,"b":12568,"v":"inlet.webm","m":34140},"leaves":{"s":"leaves.webp","w":272,"h":272,"x":50,"y":52,"b":5968},"limited":{"s":"limited.webp","w":384,"h":240,"x":50,"y":51,"b":3344,"v":"limited.webm","m":11330},"lint":{"s":"lint.webp","w":336,"h":210,"x":52,"y":49,"b":3246},"loose":{"s":"loose.webp","w":248,"h":248,"x":50,"y":48,"b":8480},"needles":{"s":"needles.webp","w":272,"h":272,"x":49,"y":48,"b":8044},"neutral":{"s":"neutral.webp","w":248,"h":248,"x":51,"y":64,"b":2988},"open":{"s":"open.webp","w":352,"h":220,"x":46,"y":42,"b":9884,"v":"open.webm","m":37478},"overshoot":{"s":"overshoot.webp","w":320,"h":200,"x":53,"y":48,"b":9792,"v":"overshoot.webm","m":40807},"pools":{"s":"pools.webp","w":320,"h":200,"x":50,"y":60,"b":9476},"rim":{"s":"rim.webp","w":384,"h":240,"x":58,"y":27,"b":7048,"v":"rim.webm","m":36641},"roof":{"s":"roof.webp","w":288,"h":288,"x":47,"y":11.5,"b":5908},"roofguard":{"s":"roofguard.webp","w":320,"h":200,"x":51,"y":50,"b":12290,"v":"roofguard.webm","m":36859},"s-guard":{"s":"s-guard.webp","w":272,"h":272,"x":50,"y":50,"b":4618},"sag":{"s":"sag.webp","w":272,"h":272,"x":52,"y":54,"b":1978},"seamless":{"s":"seamless.webp","w":272,"h":272,"x":50,"y":50,"b":3752},"splash":{"s":"splash.webp","w":248,"h":248,"x":33,"y":57,"b":8548},"staining":{"s":"staining.webp","w":272,"h":272,"x":42,"y":54,"b":3102},"strap":{"s":"strap.webp","w":272,"h":272,"x":52,"y":46,"b":2174},"up":{"s":"up.webp","w":320,"h":200,"x":49,"y":51,"b":12690,"v":"up.webm","m":37394},"usual":{"s":"usual.webp","w":272,"h":272,"x":62,"y":68,"b":4652},"wall":{"s":"wall.webp","w":320,"h":200,"x":36,"y":65,"b":10554,"v":"wall.webm","m":32548},"yard":{"s":"yard.webp","w":320,"h":200,"x":50,"y":60,"b":9604,"v":"yard.webm","m":32936},"miter":{"s":"miter.webp","w":416,"h":260,"x":50,"y":49,"b":2104,"v":"miter.webm","m":23538},"tracking":{"s":"tracking.webp","w":384,"h":240,"x":31,"y":31,"b":4994,"v":"tracking.webm","m":19653},"miter-dry":{"s":"miter-dry.webp","w":416,"h":260,"x":51,"y":58,"b":3744},"closed":{"s":"closed.webp","w":384,"h":240,"x":50,"y":50,"b":3290},"daylight-dry":{"s":"daylight-dry.webp","w":320,"h":200,"x":54,"y":37,"b":10972}},{"home.gutters":"house","home.pipe":"house","home.land":"house","home.dryer":"house","home.vent":"house","areas.gutters":"house","areas.pipe":"house","areas.land":"house","areas.dryer":"house","unsure.edge":"house","unsure.pipe":"house","unsure.lawn":"house","unsure.dryer":"house","pipe.bend":"downspout","pipe.seam":"downspout","pipe.bottom":"downspout","seam.onSeam":"downspout","seam.higher":"downspout","seam.spot":"downspout","bend.spot":"downspout","upper_detail.spot":"downspout","o_where.downspout_top":"downspout","o_where.bottom":"downspout","gutters.miter":"miter-dry","miter.spot":"miter-dry","miter.rim":"miter-dry","miter.other":"miter-dry","miter.unknown":"miter-dry","gutters.front":"front","o_where.front_edge":"front","gutters.behind":"behind","o_where.behind":"behind","miter.drops":"miter","gutters.guard":"s-guard","along.cover":"s-guard","along.covers":"s-guard","valley.full":"fill","valley.past":"overshoot","condition.dip":"sag","r_condition.sagging":"sag","gu_condition.sagging":"sag","rp_condition.sag":"sag","condition.gap":"gap","condition.mark":"staining","r_condition.fascia":"staining","bend.elbow":"elbow","upper_detail.elbow":"elbow","bend.above":"tracking","upper_detail.above":"tracking","bend.rim":"rim","upper_detail.rim":"rim","loose.gap":"gap-pipe","loose.wall":"strap","bottom.open":"open","bottom.buried":"buried","cap.atHome":"buried","bottom.dry":"dry","o_discharge.onto_ground":"dry","d_outlet.above_ground":"dry","bottom.splash":"splash","wallpath.spray":"splash","bottom.loose":"loose","bottom.setup":"neutral","o_discharge.into_ground":"neutral","d_outlet.buried_unknown":"neutral","d_outlet.buried_known":"neutral","land.wall":"wall","settle.wall":"wall","d_where.foundation":"wall","land.yard":"yard","settle.out":"yard","d_where.yard":"yard","daylight.out":"daylight","daylight.dry":"daylight-dry","far.both":"cap","grate.in":"inlet","grate.out":"up","grate.wet":"basin","load.usual":"usual","load.heavy":"bulky","hood.flowing":"flowing","hood.limited":"limited","dryer.weak":"limited","hood.shut":"closed","duct.screen":"lint","duct.run":"cutaway","exit.exit0":"d-low","exit.exit1":"high","exit.exit2":"roof","gu_debris.leaves":"leaves","gu_debris.needles":"needles","gu_debris.grit":"granules","gu_existing.yes_clog":"guard-leaves","gu_existing.yes_damaged":"guard-lift","gu_condition.solid":"seamless","gu_existing.none":"clear"})}));
})();