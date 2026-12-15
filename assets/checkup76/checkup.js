// Loaded on Start. This controller uses the mounted site's scoring and submission code.
(function () {
'use strict';
function recommendations(host) {
  const {questions: QUESTIONS, findOption, routeState, computeRoute, services,
    AMBIGUITY_MARGIN, CONSERVATIVE_ORDER, SECONDARY_MIN_SHARE, serviceOrder} = host;
  const draft = JSON.parse(JSON.stringify(QUESTIONS));
  const copy = {
    o_cleaned: 'Think about the same spot after the gutters were cleaned.',
    r_condition: 'Use only what you’ve already seen from the ground.',
    d_outlet: 'Use what you know about the area closest to the water. No need to look for an outlet.',
    gu_debris: 'Use what you’ve seen on the ground or in photos from a past cleaning.',
    gu_condition: 'Choose the clearest sign you’ve already seen from the ground.',
    rp_reason: 'Choose the main reason, even if you’d also consider a repair.',
    rp_condition: 'Choose the issue that led you to consider replacement.',
    dr_airflow: 'Use only what you already know. No need to run the dryer or go outside.',
    dr_exit: 'If you don’t already know, choose “I’m not sure.” No need to look for the vent.',
    d_rain: 'Choose what you’ve already seen, even if it was only after the rain.',
    u_when: 'Think about when you first noticed it. It’s fine if there’s no clear pattern.'
  };
  Object.keys(copy).forEach(k => {draft[k].hint = copy[k];});
  for (const q of Object.values(draft)) {
    for (const option of q.options) option.title = option.title.replace(/^I am not sure\b/, 'I’m not sure');
  }
  draft.dr_airflow.title = 'Have you noticed air coming out of the outdoor vent?';
  Object.assign(findOption(draft.rp_reason,'undersized'),{
    detail:'Water comes over the edge during a downpour.', echo:'Reason: Overflow in heavy rain'
  });
  Object.assign(findOption(draft.u_when,'unknown'),{
    title:'I’m not sure', detail:'I haven’t had a chance to notice a pattern.', echo:'When: No clear pattern noticed'
  });
  Object.assign(findOption(draft.dr_airflow,'unknown'),{
    title:'I haven’t noticed', echo:'Exterior airflow: Not observed'
  });
  const hotWarning = 'If the dryer or laundry area is unusually hot, stop using the dryer and have it inspected by a qualified professional before using it again.';

  // A path contains only real question and answer IDs. Never infer an answer from a picture.
  function state(input) {
    const st = routeState(input || {});
    st.next = st.route[st.answered] || null;
    st.done = st.next === null;
    return st;
  }
  function prune(input) {
    const valid = {};
    computeRoute(input || {}).forEach(id => { valid[id] = input[id]; });
    return valid;
  }
  function compare(input) {
    if (!state(input).done) return null;
    const a = prune(input);
    const before = host.score(a);
    const scored = before.scores;
    const s = scored.totals, n = scored.scoredAnswers;
    const A = a.o_cleaned === 'no_change';
    const B = !!a.r_condition || a.gu_condition === 'sagging' || a.gu_condition === 'leaking' || a.o_where === 'behind';
    const C = n < 2;
    const cosmetic = a.rp_reason === 'unsure' && a.rp_condition === 'look_bad';
    const raw = CONSERVATIVE_ORDER.slice().sort((x,y)=>s[y]-s[x] || serviceOrder.indexOf(x)-serviceOrder.indexOf(y));
    const group = CONSERVATIVE_ORDER.filter(k => s[k] > 0 && s[raw[0]]-s[k] <= AMBIGUITY_MARGIN*Math.max(n,1));
    function alternate(key) {
      if (CONSERVATIVE_ORDER.indexOf(key)<0) return '';
      const next = raw.find(k=>k!==key);
      return s[next] > 0 && s[next]/s[key] >= SECONDARY_MIN_SHARE ? next : '';
    }
    function choice(primary, secondary, review) {
      const neutral = primary === 'general';
      const selected = services[primary];
      const text = explain(a,primary);
      return {
        primary,secondary,review,neutral,
        title:neutral ? 'General check' : selected.title,
        alternate:secondary ? services[secondary].title : '',
        quote:neutral ? '' : selected.quoteValue,
        heading:text[0],observation:text[1],advice:text[2],
        reason:review ? reviewReason(a,C,A,cosmetic,neutral) : ''
      };
    }

    // Keep the established service order except where the observation rules apply.
    let p = before.primary;
    if (A && p === 'cleaning') {
      const other = group.find(k=>k!=='cleaning' && s[k]>=s.cleaning);
      if (other) p = other;
    }
    if (B && p === 'cleaning' && group.indexOf('repairs')!==-1) p='repairs';
    if (C) p='general';
    if ((A && p === 'cleaning') || a.u_symptom === 'nothing' || cosmetic) p = 'general';
    const needsClarification = a.d_outlet === 'above_ground' && a.d_rain === 'backs_out';
    if (needsClarification) p = 'general';
    let second = p === 'general' ? '' : alternate(p);
    if (A && second === 'cleaning') second = '';
    const revised = choice(p, second, before.review || A || C || p === 'general');
    if (needsClarification) {
      revised.title = 'Clarify the outlets';
      revised.reason = 'We’d clarify the outlet details before suggesting a service.';
    }
    return {revised, needsClarification};
  }
  function reviewReason(a,C,A,cosmetic,neutral) {
    if (A) return 'Since cleaning didn’t help, we’d want to see where the water goes before suggesting work.';
    if (C) return 'One answer alone doesn’t tell us which service would help.';
    if (neutral && a.u_symptom==='nothing') return 'There’s no specific symptom pointing to a single service.';
    if (neutral && cosmetic) return 'Appearance alone doesn’t establish that the gutters need replacing.';
    return 'More than one service could fit. Use this as a starting point for a closer look.';
  }
  function explain(a,p) {
    if (a.start==='dryer') return dryerText(a);
    switch (a.g_intent) {
      case 'clean': return cleaningText(a);
      case 'overflow': return spillText(a,p);
      case 'repair': return repairText(a,p);
      case 'drainage': return drainageText(a,p);
      case 'guards': return guardText(a,p);
      case 'replace': return replacementText(a,p);
      case 'unsure': return checkText(a,p);
    }
  }
  function cleaningText(a) {
    const history = {
      recent_refill:'The gutters filled up again soon after cleaning.',
      within_year:'The gutters were cleaned within the last year.',
      one_two:'It’s been one to two years since cleaning.',
      long_never:'It’s been over two years, or the gutters may never have been cleaned.',
      unknown:'You’re unsure when the gutters were last cleaned.'
    }[a.c_history];
    const item={
      pools_base:['Follow the water past the outlet','Water leaves the downspout but collects beside the house.','We’d start where the water lands. Whether it pools at the opening or farther along the wall helps narrow the next check.'],
      buried:['Where the pipe enters the ground','The downspout goes underground and the outlet isn’t visible.','We’d check the gutter outlet and the visible connection. You don’t need to locate the end of the line.'],
      backs_up_top:['The opening into the downspout','Water backs up where the gutter meets the downspout.','We’d look at that opening and the first bend. Which corner is affected?'],
      flows_fine:['The gutter above the outlet','The downspout appears to drain normally.','We’d look for debris along the gutter, including near the opening to the downspout.'],
      not_watched:['Start with the gutter and outlet','You haven’t seen the downspout during heavy rain.','We’d check the gutter for debris and see whether water can pass through the outlet. No need to wait for another storm.']
    }[a.c_downspout];
    if (a.c_history==='recent_refill' && a.c_downspout==='flows_fine') {
      item[0]='Where does the debris return first?';
      item[2]='We’d start with the section that fills fastest and its outlet. Tell us which side of the house that is, if you know.';
    }
    return [item[0],item[1]+' '+history,item[2]];
  }
  function spillText(a,p) {
    const spot={
      front_edge:'Water spills over the front edge.',
      downspout_top:'Water backs up at the top of the downspout.',
      behind:'Water runs behind the gutter.',
      bottom:'Water backs up at the foot of the downspout.'
    }[a.o_where];
    const discharge={
      onto_ground:'You’ve seen it flow away at ground level.',
      into_ground:'The downspout enters a buried pipe.',
      pools:'It collects against the foundation.',
      unknown:'You’re unsure where the water goes at the bottom.'
    }[a.o_discharge];
    const history={
      no_change:'Cleaning made no difference.',
      yes_returns:'Cleaning helped, then the problem returned.',
      never_tried:'There’s no recent cleaning to compare.',
      unknown:'The cleaning history is unclear.'
    }[a.o_cleaned];
    let title='Check the spill and the outlet';
    let advice='We’d check the outlet and whether water can reach it along that section. Does it spill in one spot or along the whole edge?';
    if (a.o_where==='downspout_top') {
      title='Where the gutter meets the downspout';
      advice='We’d look at the opening and first bend. Tell us which corner is affected, if you know.';
    }
    if (a.o_where==='behind') {
      title='Where the gutter meets the house';
      advice='We’d check how the gutter sits against the house and where the water leaves the roof edge.';
    }
    if (a.o_where==='bottom') {
      title='Start at the bottom outlet';
      advice='We’d look at where the water leaves the downspout and where it goes next.';
    }
    if (a.o_where==='bottom' && a.o_discharge==='onto_ground') {
      title='When does the outlet back up?';
      advice='You’ve also seen water flow away. Were those different storms or different downspouts?';
    } else if (a.o_discharge==='pools' && a.o_where==='behind') {
      title=p==='repairs'?'The gutter attachment and the puddle below':'Follow the water away from the wall';
      advice='We’d look at the attachment and the path away from the wall. The spill and the puddle could have different causes.';
    } else if (a.o_discharge==='pools' && a.o_where!=='bottom') {
      title='Check the spill and the puddle together';
      advice='We’d compare where the downspout empties with the spill above. Is the puddle directly below the spill?';
    } else if (a.o_discharge==='into_ground' && p==='drainage') {
      title='The visible pipe connection';
      advice='We’d check the visible connection for signs of backup. It’s fine if you don’t know where the pipe ends.';
    } else if (a.o_cleaned==='yes_returns' && p==='cleaning') {
      advice='We’d look for debris near the outlet. How soon did the spill return? That helps us discuss upkeep.';
    } else if (a.o_discharge==='unknown' && a.o_cleaned==='no_change') {
      advice='We’d start at the reported spill and check the visible downspout path. You don’t need to locate the outlet.';
    }
    const bottomAndFlows = a.o_where==='bottom' && a.o_discharge==='onto_ground';
    return [title,[spot,bottomAndFlows?'':discharge,history].filter(Boolean).join(' '),advice];
  }

  function repairText(a,p) {
    const [head,issue,check]={
      leak_seam:['The leaking joint','a leak at a seam, corner or end cap','where the water first escapes and how the pieces meet'],
      sagging:['The low or loose section','sagging or separation','how the run is supported and whether water can reach the downspout'],
      loose:['The gutter fasteners','loose or missing fasteners','which supports are missing or loose and how the gutter sits'],
      damaged:['The damaged section','a dent or other damage','whether the affected area still carries water'],
      fascia:['Water behind the gutter','staining or possible damage behind the gutter','where water leaves the roof edge and reaches the wall']
    }[a.r_condition];
    const extent={one_spot:'in one area',few_spots:'in a few areas',most:'along most of the gutters',unknown:'with the extent still unclear'}[a.r_extent];
    const closing=p==='installation' ? 'We’d compare repair and replacement before suggesting any work.' : a.r_extent==='most' ? 'If the damage is widespread, a replacement estimate may come up too.' : 'A photo you already have of the area can help.';
    return [head,'You’ve noticed '+issue+' '+extent+'.','We’d check '+check+'. '+closing];
  }
  function drainageText(a,p){
    const where={
      foundation:'Water collects against the foundation.',
      downspout_base:'Water collects at the base of the downspout.',
      yard:'There’s standing water in the yard.',
      low_area:'Water settles in a low spot away from the house.',
      indoors:'You’ve noticed moisture in the basement or crawlspace.'
    }[a.d_where];
    const exit={
      buried_unknown:'The downspout goes underground to an unknown outlet.',
      buried_known:'You know where the buried line ends.',
      above_ground:'The downspout ends above ground.',
      unknown:'You’re unsure where the downspout ends.'
    }[a.d_outlet];
    const rain={
      backs_out:'Water comes back up at the connection.',
      drains_slow:'You’ve also seen water pool and drain slowly.',
      never_drains:'Water stays for days.',
      gutters_overflow:'The gutters also overflow.',
      not_watched:'You’ve only seen the aftermath.'
    }[a.d_rain];
    if(a.d_outlet==='above_ground' && a.d_rain==='backs_out') {
      if (p==='general') return ['Are these two different outlets?',where+' You described an open downspout and water coming up from the ground.','Tell us if those are different spots. If you’re unsure, just describe where you saw the water.'];
      return ['Are these two different outlets?',where+' You mentioned an open end and water coming up at a buried connection.','Tell us if these are different downspouts. If it’s the same spot, you can review your answers or simply describe what you saw.'];
    }
    let head='Follow the water from the outlet';
    let advice='We’d check where the downspout empties and how the water moves away. No need to locate an outlet you can’t see.';
    if(a.d_where==='yard'||a.d_where==='low_area') {
      head='What feeds the wet spot?';
      advice='How far is the wet spot from the house? We’d compare the location with the path from the nearest downspout.';
    }
    if (a.d_rain==='gutters_overflow') {
      head='Compare the spill and the wet area';
      advice='We’d check where the gutter spills and where the downspout empties. Are those spots on the same side of the house?';
    }
    if (a.d_rain==='backs_out') {
      head='We’d start at the connection';
      advice='We’d look at the visible connection first. Water coming up there doesn’t tell us whether there’s a clog farther down.';
    }
    if (a.d_where==='indoors') {
      head='The water path outside';
      advice='We’d look at how roof runoff leaves that side of the house. The moisture indoors may have another source.';
    }
    return [head,where+' '+rain+' '+exit,advice];
  }
  function guardText(a,p){
    const debris={leaves:'leaves',needles:'needles or seeds',grit:'roof grit',mixed:'mixed debris'}[a.gu_debris];
    const current={none:'There are no guards.',yes_clog:'The existing guards still clog.',yes_damaged:'The guards are damaged.',unknown:'You’re unsure whether guards are in place.'}[a.gu_existing];
    let [head,issue,advice]={
      solid:['Match the guard to the debris','The gutters look straight.','Which side catches the most debris? We’d consider that and the shape of the roof edge when discussing options and upkeep.'],
      sagging:['Start with the sagging section','A section looks low or loose.','We’d look at the supports first. Does debris collect near the low or loose section?'],
      leaking:['Start with the leak','You’ve seen a leak.','We’d first check the leaking joint or corner. Does debris collect in that spot?'],
      unknown:['Check the gutter condition first','You can’t tell how the gutters are holding up.','We’d look at the supports and outlets before discussing guard options. No need to climb up for a closer look.']
    }[a.gu_condition];
    if (p==='cleaning') {
      head='Where is debris collecting?';
      advice='We’d check the gutter and outlet for trapped debris before discussing guard options. No need to climb up for a closer look.';
    } else if (a.gu_condition==='solid' && a.gu_existing==='yes_clog') {
      head='Why do the guards still clog?';
      advice='We’d check whether debris sits on top, gets underneath or gathers near the outlet. A photo you already have can help.';
    } else if (a.gu_condition==='solid' && a.gu_existing==='yes_damaged') {
      head='The damaged guards';
      advice='We’d check the affected guard sections and how they sit on the gutter. Tell us which side of the house is affected, if you know.';
    }
    return [head,'You’ve noticed '+debris+'. '+current+' '+issue,advice];
  }
  function replacementText(a,p) {
    const area={one:'one section',few:'a few sections',whole:'the whole home',unknown:''}[a.rp_extent];
    const issue={
      old:'The gutters are old.',
      undersized:'Water comes over the edge during heavy rain.',
      damaged:'You’ve seen damage or substantial sagging.',
      cosmetic:'You’re considering a change in appearance or a remodel.',
      unsure:{
        leaks:'You’re unsure about replacing gutters that leak in places.',
        overflow:'You’re unsure about replacement and have seen overflow.',
        sag:'You’re unsure about replacement and have seen a sag or loose section.',
        look_bad:'You’re unsure about replacement and mentioned how the gutters look.'
      }[a.rp_condition]
    }[a.rp_reason];
    let head='Compare options for the gutters';
    let advice='We’d review the existing runs and where the downspouts discharge before discussing sizes or replacement.';
    if (a.rp_reason==='undersized'||a.rp_condition==='overflow') {
      head=a.rp_reason==='undersized' ? 'Overflow during heavy rain' : 'Overflow and gutter size';
      advice='Overflow alone doesn’t tell us whether a larger gutter would help. We’d check where the water spills and how it reaches the downspout.';
    } else if (a.rp_condition==='look_bad' && p!=='general') {
      head='What would you like to change?';
      advice='Appearance alone doesn’t tell us whether replacement is needed. Tell us whether it’s the color, staining or another detail that bothers you.';
    } else if (a.rp_condition==='look_bad' && p==='general') {
      head='Look at the condition first';
      advice='A stain, a dent and a loose edge call for different checks. Tell us what looks different or share an existing photo if you have one.';
    } else if (a.rp_reason==='damaged'||a.rp_condition==='sag'||a.rp_condition==='leaks') {
      head='Could a repair be enough?';
      advice='We’d look at the affected run, its supports and joints before discussing how much work it needs.';
    }
    return [head,issue+' '+(area?'This concerns '+area+'.':'The extent is still unclear.'),advice];
  }
  function checkText(a,p) {
    const timing={heavy_rain:'You notice it only in heavy rain.',every_rain:'You notice it every time it rains.',always:'It’s visible even in dry weather.',unknown:'The timing is unclear.'}[a.u_when];
    const history={within_year:'The gutters were serviced within the last year.',one_two:'The last service was one to two years ago.',long_never:'It’s been over two years, or the gutters may never have been serviced.',unknown:'You’re unsure when they were last serviced.'}[a.u_history];
    let [head,issue,advice]={
      overflow:['Start where the water spills','Water spills over the gutter.','We’d check that section and the nearest outlet. Where do you see the first spill?'],
      drip_stain:['Follow the drip or stain','You’ve noticed a drip, stain or leak.','We’d look at the seam or edge nearest that spot. A photo you already have can help us find it.'],
      full:['Look where the debris collects','The gutters look full.','We’d check the section that fills fastest and whether water can reach the nearest outlet.'],
      pooling:['Start where the water collects','You’ve seen water collect near the house.','We’d compare the wet spot with the nearest downspout to see whether the paths line up.'],
      old:['Look at the condition first','The gutters look old or damaged.','We’d check the supports, joints and visible damage before discussing repair or replacement.'],
      nothing:['A general check is a good start','You haven’t noticed a specific problem.','We’d check the gutters and downspouts together. If something prompted your request, you can tell us in your own words.']
    }[a.u_symptom];
    let when = a.u_symptom==='nothing' ? '' : timing;
    if ((a.u_symptom==='old'||a.u_symptom==='full') && (a.u_when==='every_rain'||a.u_when==='heavy_rain')) {
      when=a.u_when==='every_rain' ? 'You notice a problem each time it rains.' : 'You notice a problem only in heavy rain.';
    }
    if (a.u_symptom==='overflow' && a.u_when==='always') {
      issue='You’ve seen overflow in rain and signs of the issue even when it’s dry.';
      when='';
      advice='We’d check the gutter and nearest outlet. What remains after the rain stops? A drip or a mark, for example?';
    }
    if (p==='cleaning' && a.u_symptom==='old') {
      head='The condition of the gutter';
      advice='We’d look for debris and check the joints and supports. Cleaning alone won’t repair a damaged section.';
    } else if (p==='cleaning' && a.u_symptom==='pooling') {
      advice='We’d check for debris near the outlet and compare the wet spot with where the downspout empties. A puddle alone doesn’t prove a clog.';
    } else if (p==='cleaning' && a.u_symptom==='drip_stain') {
      advice='We’d check for trapped debris and examine the nearest joint. Cleaning alone won’t repair a leaking seam.';
    }
    return [head,[issue,when,history].filter(Boolean).join(' '),advice];
  }
  function dryerText(a) {
    const air={strong:'Airflow outside seems strong.',weak:'You noticed weak airflow.',none:'There’s little or no airflow outside.',unknown:'You’re unsure about outdoor airflow.'}[a.dr_airflow];
    const last={within_year:'The vent was cleaned within the last year.',over_year:'It’s been over a year since cleaning.',never:'You don’t recall a full vent cleaning.',unknown:'The last vent cleaning date is unknown.'}[a.dr_history];
    const place={wall_low:'The vent exits low on a wall.',wall_high:'The vent exits high on a wall.',roof:'The vent exits through the roof.',unknown:'You’re unsure where it exits.'}[a.dr_exit];
    const [head,issue,advice]={
      slow:['The dryer’s exhaust path','Clothes take longer to dry.','We’d check the vent path. If that doesn’t explain it, a qualified appliance technician can assess the dryer. No test load is needed.'],
      hot:['Take unusual heat seriously','You’ve noticed unusual heat.',hotWarning+' No test run is needed.'],
      weak_flap:['The exterior vent flap','The exterior flap barely opens.','We’d consider a restriction at the vent or along the duct. You don’t need to reach the flap or run the dryer.'],
      lint:['Possible lint buildup','You’re concerned about lint.','We’d start with the duct and the location of the outside opening. If you’ve already seen lint collecting, tell us where. No need to run the dryer.'],
      hose:['The bent or crushed hose','You’ve seen a bent or crushed hose.','Cleaning alone might not address the bend in the hose. Tell us where you saw it. Leave the dryer in place.']
    }[a.dr_symptom];
    return [head,[issue,air,last,place].filter(Boolean).join(' '),advice];
  }
  return { questions: draft, hotWarning, state, compare };
}

window.CleanFlowCheckup76 = function mountCheckup(host) {
  const {root} = host;
  const $ = id => root.querySelector('#'+id);
  root.innerHTML = `<section id="card" aria-label="Quick CleanFlow Checkup">
  <div id="bar">
  <div class="barRow">
  <button type="button" id="back" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m8-8-8 8 8 8"/></svg><span>Back</span></button>
  <div class="kicker"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="18" rx="3"/><path fill="white" d="M10 2h4a1 1 0 0 1 1 1v3H9V3a1 1 0 0 1 1-1z"/><path d="m8.5 13 2.5 2.5 5-5"/></svg><span>Quick CleanFlow Checkup</span></div>
  <button type="button" id="sound" aria-label="Sound" title="Checkup sound" aria-pressed="false">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9h4l5-5v16l-5-5H3z"/><path id="muteIcon" d="m16 10 5 5m-5 0 5-5"/><path id="playIcon" d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>
  <span id="soundText">Sound</span></button>
  </div>
  <div id="meter" hidden role="progressbar" aria-label="Progress to your Checkup result" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div></div></div>
  </div>
  <div id="phase" hidden>Optional service details</div><div id="screen"></div>
  <span role="status" class="sr" id="soundNote"></span>
  <button type="button" class="text" id="cf76Reset">Start over</button>
  </section>`;
  const local = {};
  // Only mount media for the current view. No clip or timer may outlive that view.
  (function(){
  'use strict';
  let teardown=()=>{};

  function clear(){teardown();teardown=()=>{}}
  function mount(where,failed){
   clear();
   let closed=false,settled=false,timer,observer;
   const stills=[...where.querySelectorAll('img[data-image]')];
   const clips=[...where.querySelectorAll('video[data-clip]')];
   const near=where.querySelector('.map.pipe');
   const localKey = key => host.directory + key +
     (key === 'zoom' || key.endsWith('-flow') ? '.webm' : '.webp');
   function showStill(el,key){
     el.onerror=()=>{if(!closed&&el.isConnected)failed()};
     el.src=localKey(key);
   }
   function stop(){
    clearTimeout(timer);
    if(observer)observer.disconnect();
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('pagehide',fallback);
    for(const v of clips){
     v.onerror=v.onended=v.oncanplay=null;
     v.pause();v.removeAttribute('src');v.load();
    }
    if(near)near.classList.remove('traveling','waiting');
   }
   function fallback(){
    if(closed||settled)return;
    settled=true;stop();
    for(const v of clips){
     if(!v.isConnected)continue;
     const pic=document.createElement('img');
     pic.alt='';pic.className='artwork';pic.draggable=false;
     pic.dataset.image=v.dataset.still;
     v.parentNode.replaceChild(pic,v);
     showStill(pic,pic.dataset.image);
    }
   }
   function visibility(){if(document.hidden)fallback()}
   teardown=()=>{closed=true;stop()};
   for(const el of stills)showStill(el,el.dataset.image);
   if(!clips.length)return;
   if(!clips[0].canPlayType('video/webm; codecs="vp9"')||document.hidden){fallback();return}
   if(near)near.classList.add('waiting');
   document.addEventListener('visibilitychange',visibility);
   window.addEventListener('pagehide',fallback);
   const ready=new Set(),ended=new Set();
   let passes=0;
   const max=near?1:2;
   function playTogether(){
     if(closed||settled)return;
     if(document.hidden){fallback();return}
     if(near){near.classList.remove('waiting');near.classList.add('traveling')}
     ended.clear();
     try{
      for(const v of clips) {
       if(passes)v.currentTime=0;
       const play=v.play(); if(play)play.catch(fallback);
      }
     }catch(e){fallback()}
   }
   function allReady(v){
    if(closed||settled||ready.has(v))return;
    ready.add(v);
    if(ready.size===clips.length){
     clearTimeout(timer);
     playTogether();
     if('IntersectionObserver' in window){
      const area=where.querySelector('.scene, .photos');
      observer=new IntersectionObserver(es=>{if(!es[0].isIntersecting)fallback()});
      if(area)observer.observe(area);
     }
    }
   }
   timer=setTimeout(fallback,3500);
   for(const v of clips){
    v.muted=true;v.playsInline=true;v.controls=false;v.disablePictureInPicture=true;
    v.onerror=fallback;
    v.oncanplay=()=>allReady(v);
    v.onended=()=>{
     if(closed||settled)return;
     ended.add(v);
     if(ended.size===clips.length){
      passes++;
      if(passes<max)playTogether();
      else{
       settled=true;
       if(observer)observer.disconnect();
       if(near)near.classList.remove('traveling');
      }
     }
    };
    v.src=localKey(v.dataset.clip);
    v.load();
   }
  }
  local.ViewMedia=Object.freeze({mount,clear});
  })();

  /* Single-use cues. The sound preference lives only in this Checkup. */
  (function () {
    'use strict';
    const button = $('sound');
    const text = $('soundText');
    const note = $('soundNote');
    const card = $('card');
    let enabled = false, scene = '', active = null, lastMute = null;
    function visible() {
      if (document.hidden || !card) return false;
      const box = card.getBoundingClientRect();
      return box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
    }
    function sync(message) {
      if (button) button.setAttribute('aria-pressed', String(enabled));
      if (text) text.textContent = 'Sound';
      button.title = enabled ? 'Mute Checkup sound' : 'Turn on Checkup sound';
      if (note) note.textContent = message || '';
    }
    function stop() {
      const previous = active;
      active = null;
      if (!previous) return;
      previous.onended = previous.onerror = null;
      previous.muted = true;
      previous.pause();
      previous.removeAttribute('src');
      previous.load();
    }
    function failed() {
      enabled = false;
      stop();
      sync('Sound is unavailable. The Checkup still works without it.');
    }
    function play(name) {
      if (!enabled || !visible() || (name === 'water' && scene !== 'flows')) return;
      if (name !== 'touch' && name !== 'resolved' && name !== 'water') return;
      stop();
      const source = host.directory + name + '.mp3';
      try {
        const clip = active = new Audio();
        clip.onended = function () { if (active === clip) stop(); };
        clip.onerror = function () { if (active === clip) failed(); };
        clip.src = source;
        const pending = clip.play();
        if (pending) pending.catch(function () {
          // A mute or navigation can abort an in-flight decode.
          if (active === clip) failed();
        });
      } catch (_) { failed(); }
    }
    function reset() {
      enabled = false;
      scene = '';
      lastMute = null;
      stop();
      sync();
    }
    function setScene(next) { scene = next; }
    if (button) button.addEventListener('click', function (event) {
      const pointer = event.detail || event.pointerType;
      // Always honor a mute immediately. A repeated tap should never undo it.
      if (enabled) {
        lastMute = pointer ? {time:event.timeStamp, x:event.clientX, y:event.clientY} : null;
        enabled = false;
        stop();
        sync();
        return;
      }
      if (!visible() || !event.isTrusted) return;
      if (pointer && lastMute && event.timeStamp - lastMute.time < 320 &&
          Math.hypot(event.clientX - lastMute.x, event.clientY - lastMute.y) <= 22) {
        lastMute.time = event.timeStamp;
        return;
      }
      enabled = true;
      sync();
      play(scene === 'flows' ? 'water' : 'touch');
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
    window.addEventListener('pagehide', stop);
    if (card && window.IntersectionObserver) {
      new IntersectionObserver(function () { if (!visible()) stop(); }).observe(card);
    } else {
      window.addEventListener('scroll', function () { if (active && !visible()) stop(); }, {passive:true});
    }
    local.CheckSound = Object.freeze({play,stop,reset,setScene});
    sync();
  })();

  const ui=$('screen'), F=recommendations(host), sound=local.CheckSound;
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const svgs={
   next:'<path d="m9 5 7 7-7 7"/>',go:'<path d="M3 12h18m-8-8 8 8-8 8"/>',
   start:'<circle cx="12" cy="12" r="9.5"/><path d="m10 8 6 4-6 4z" fill="currentColor"/>',
   camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3.5"/>',
   follow:'<path d="M5 3h4l1 5-2 2q2 4 6 6l2-2 5 1v4q0 3-5 2C8 19 3 13 3 6q0-3 2-3Z"/>',
   guide:'<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 2h6v4H9zm0 11 2 2 5-5"/>',
   yes:'<circle cx="12" cy="12" r="9" fill="currentColor"/><path stroke="white" d="m7.5 12 3 3.4 6-6"/>',
   info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 16v-5m0-3v-.1"/>',
   edit:'<path d="m4 16 12-12 4 4-12 12H4zm9-9 4 4"/>',
  };
  const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+svgs[id]+'</svg>';
  const img=(key,css='')=>'<img alt="" class="artwork '+css+'" data-image="'+key+'" draggable="false">';
  const detail=key=>['dry','loose','splash'].includes(key)?key+'-detail':key;
  const clip=(key,still)=>'<video aria-hidden="true" tabindex="-1" muted playsinline preload="none" disablepictureinpicture data-clip="'+key+'" data-still="'+still+'" class="artwork"></video>';
  const square=key=>'<span class="artwork square">'+(key.endsWith('-flow')?clip(key,key.split('-')[0]):img(detail(key)))+'</span>';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),contrast=matchMedia('(forced-colors: active)');
  const state={screen:'where',past:[],picks:{},answers:{},via:'',confirmed:'',followKey:'',last:host.point};
  let isStill=false, showArt=true, forcePlain=false;
  const locations=[
   ['gutters','Gutters',404,85,324,174],
   ['dryer','Dryer vent',12,214,156,277],
   ['pipe','Downspouts',300,251,221,274],
   ['yard','Yard & drainage',437,367,411,336]
  ];
  const pipe=[['bend','At the top bend',405,65,321,61],['joint','At a joint',111,188,321,207],['ground','At the ground',398,307,319,342]];
  const flows={open:'Water runs out of the open end',buried:'Water comes back up around a buried pipe',dry:'Little or no water comes out',splash:'Water splashes against the house',loose:'The downspout is loose or disconnected'};
  const pool={base:'At the base of the downspout',wall:'Against the foundation',yard:'Farther out in the yard',both:'In both places',away:'It flows away',unknown:'I’m not sure'};
  const titles={outlet:'Is this the same downspout?',where:'Where do you notice the problem?',pipe:'Where do you see the water first?',flows:'What happens at the bottom?',pool:'Where does the water collect?'};
  const details={bend:'Water at the top bend',joint:'Water at a downspout joint',ground:'At ground level'};
  const hint=s=>'<p class="hint">'+esc(s)+'</p>';
  const h=s=>'<h3 tabindex="-1">'+esc(s)+'</h3>';
  const text=(id,label,id2='')=>'<button class="text" data-act="'+id+'">'+(id2?icon(id2):'')+esc(label)+'</button>';
  const attrs=id=>'data-answer="'+id+'" aria-pressed="'+(selected()===id)+'"';
  function selected(){return F.questions[state.screen]?state.answers[state.screen]:state.picks[state.screen]}
  function option(id,label,small='',photo=''){
   const mark=selected()===id;
   return '<button class="choice'+(photo?' extra':'')+'" '+attrs(id)+'>'+(photo?img(photo):'')+'<span>'+esc(label)+(small?'<small>'+esc(small)+'</small>':'')+'</span>'+icon(mark?'yes':'next')+'</button>';
  }
  const action=(id,label)=>'<button class="gold" data-act="'+id+'">'+esc(label)+icon('go')+'</button>';
  const info=(s,i='info')=>'<p class="info">'+icon(i)+'<span>'+esc(s)+'</span></p>';
  function safety(){return state.answers.dr_symptom==='hot'&&(state.screen==='result'||(state.screen.startsWith('dr_')&&state.screen!=='dr_symptom'))?'<div class="warn" role="alert">'+icon('info')+'<b>'+esc(F.hotWarning)+'</b></div>':''}
  function mapMarkup(near,animate){
   const r=near?pipe:locations, H=near?361:440;
   let buttons='',lines='';
   for(const [id,label,x,y,px,py] of r){
     const path='M'+px+' '+py+' L'+(px+(x-px)*.46)+' '+y+' H'+(x+40);
     lines+='<path d="'+path+'"/><path d="'+path+'" stroke="#ffda67" stroke-width="2"/>';
     buttons+='<button '+attrs(id)+' style="left:'+x/6.66+'%;top:'+y/H*100+'%;--dotX:'+((px-x)/6.66)+'%;--dotY:50%">'+label+icon(selected()===id?'yes':'next')+'</button>';
   }
   const image=near?(animate?'zoom':'downspout'):'house';
   return '<div class="map '+(near?'pipe':'')+(near&&animate?' waiting':'')+'"><div class="scene">'+(image==='zoom'?clip('zoom','downspout'):img(image))+'<svg aria-hidden="true" class="paths" viewBox="0 0 666 '+H+'">'+lines+'</svg></div><div class="pin">'+buttons+'</div></div>';
  }
  function anchorPins(){
   const map=ui.querySelector('.map');
   if(!map)return;
   const compact=plainLayout(map);
   map.classList.toggle('compact',compact);
   const isPipe=map.classList.contains('pipe');
   let fits=true;
   const boxes=[];
   const coords=isPipe?pipe:locations;
   map.querySelectorAll('.pin button').forEach((b,i)=>{
    const dot=b.querySelector('.dot'); if(dot)dot.remove();
    if(compact)return;
    const [id,label,x,y,px,py]=coords[i],s=map.clientWidth/666;
    const a=document.createElement('span');
    a.className='dot'; a.setAttribute('aria-hidden','true');
    a.style.left=((px-x)*s)+'px'; a.style.top='calc(50% + '+((py-y)*s)+'px)';
    b.appendChild(a);const r=b.getBoundingClientRect(),v=map.getBoundingClientRect();
    if(r.right>v.right-2||r.left<v.left||r.height>65||boxes.some(t=>r.bottom>t.top&&r.top<t.bottom&&r.left<t.right&&r.right>t.left)) fits=false;
    boxes.push(r);
   });
   if(!fits)map.classList.add('compact');
  }
  function plainLayout(map){return !showArt||map.clientWidth<625||root.classList.contains('large')}
  function location(near,animate){
   return h(titles[state.screen])+hint(near?'Go by what you’ve already seen. No need to go outside.':'Choose the part of the house that looks closest.')+
   mapMarkup(near,animate)+(near?'<div class="extras">'+option('loose',flows.loose)+'</div>':'')+
   '<div class="links">'+option('other',near?'Somewhere else':'I need routine service')+option('unknown','I’m not sure')+'</div>';
  }
  function examples(animate){
   const photos=['open','buried'].map(k=>'<button class="photoChoice" '+attrs(k)+'>'+square(k+(animate?'-flow':''))+'<span class="caption"><span>'+flows[k]+'</span>'+icon(selected()===k?'yes':'next')+'</span></button>').join('');
   return h(titles.flows)+hint('Which looks most like your downspout?')+
   '<div class="photos">'+photos+'</div><div class="extras">'+['dry','splash','loose'].map(k=>option(k,flows[k],'',k)).join('')+'</div>'+
   '<div class="links">'+option('other','Something else')+option('unknown','I’m not sure')+'</div>';
  }
  function water(){
   const k=observationKey();
   return h(titles.pool)+hint('Think about what you’ve already seen when it rains.')+
   '<div class="split"><div class="options">'+['wall','yard','both','base','away','unknown'].map(i=>option(i,pool[i])).join('')+
   '</div><aside class="navy">'+square(k)+'<b class="tag">You noticed</b><strong>'+esc(flows[k])+'</strong></aside></div>'+
   info(k==='buried'?'You don’t need to know where the pipe ends. Just go by what you’ve seen.':'Go by what you remember. No need to check during a storm.');
  }
  function observationKey(){const p=state.picks;return p.where==='pipe'?(p.pipe==='loose'?'loose':p.pipe==='ground'&&flows[p.flows]?p.flows:''):''}
  function noticed(){
   const k=observationKey(), p=state.picks;
   if(k)return flows[k]+'.'+(p.pool&&k!=='loose'&&k!=='dry'?' '+placeText(p.pool):'');
   if(p.where==='pipe' && !['other','unknown'].includes(p.pipe)&&!['other','unknown'].includes(p.flows))return details[p.pipe]||'Downspout';
   if(p.where==='yard')return 'Yard or drainage area';
   return '';
  }
  function placeText(p){return ({base:'It collects at the base of the downspout.',wall:'It collects against the foundation.',yard:'It collects farther out in the yard.',both:'It collects by the foundation and in the yard.',away:'It flows away.',unknown:'You’re unsure where it collects.'})[p]||''}
  function visualResult(){
   const k=observationKey(),p=state.picks.pool;
   let [title,advice,note]={
   buried:['We’d start at the connection','We’d look for debris at the opening first. Water here alone can’t tell us if there’s a clog farther down.','It’s fine if you don’t know where the line ends.'],
   open:['Follow the water past the outlet','We’d check where the open end sends water and how it moves across the ground. Water coming out of the downspout doesn’t tell us where it ends up.','A photo from a little farther back can show the slope.'],
   splash:['Start where the water splashes','We’d compare the direction of the outlet with the splash marks. That helps separate water landing too close to the wall from water running back toward it.','Tell us which side of the house gets wet.'],
   dry:['Follow the path from the gutter','We’d check whether water reaches the top of this downspout and look at the visible outlet. Low flow by itself doesn’t tell us where the issue is.','No need to test it yourself.'],
   loose:['Look at the joint and straps','We’d check where the sections have shifted and whether the straps still hold the pipe to the wall. That tells us where to begin.','A photo taken from the ground is enough.']
   }[k];
   if(k==='open'&&p==='away'){title='You’ve seen water flow away';advice='That’s useful to know. If you still see a wet spot, tell us where it is in relation to this downspout. We wouldn’t assume the outlet needs changing.';note='A wider view can help us compare the two spots.'}
   if(k==='open'&&['wall','both'].includes(p)){title='Check where the water turns back';advice='We’d look at the direction of the open end and the ground between it and the wall before discussing any extension.'}
   if(k==='buried'&&p==='away')advice='You saw water come back up and then flow away. We’d start at that opening and ask when the backup happens before drawing conclusions about the buried line.';
   return {heading:title,observation:noticed(),advice,note};
  }
  function question(q){
   const context=noticed();
   return h(q.title)+safety()+hint(q.hint||'Choose the closest match.')+
   (q.id==='g_intent'&&context?'<p class="notice"><b>What you noticed</b> · '+esc(context)+'</p>':'')+
   contextNote(q.id)+'<div class="options">'+q.options.map(o=>option(o.id,o.title,o.detail)).join('')+'</div>';
  }
  // The photograph records an observation. Only an intentional service choice
  // enters the question model. Check both sources before showing a suggestion.
  function serviceConflict(){
   if(state.via!=='follow')return null;
   const v=observationKey(),a=state.answers;
   if(!v)return null;
   const b=v==='buried',o=v==='open',dry=v==='dry';
   const find=(key,values)=>values.includes(a[key])?key:null;
   let key=null;
   if(b)key=find('o_discharge',['onto_ground'])||find('d_outlet',['above_ground'])||find('c_downspout',['flows_fine']);
   if(o)key=find('o_discharge',['into_ground'])||find('d_outlet',['buried_known','buried_unknown'])||find('c_downspout',['buried'])||find('d_rain',['backs_out']);
   if(dry)key=find('c_downspout',['flows_fine'])||find('o_discharge',['onto_ground']);
   if(!key&&['both','wall','base'].includes(state.picks.pool))key=find('o_discharge',['onto_ground']);
   if(!key&&state.picks.pool==='away')key=find('o_discharge',['pools'])||find('c_downspout',['pools_base'])||find('d_rain',['never_drains']);
   if(!key)return null;
   const op=F.questions[key].options.find(x=>x.id===a[key]);
   return {key,choice:op.title, token:[v,state.picks.pool,a.g_intent,key,op.id].join('/')};
  }
  function resolution(){
   const c=serviceConflict();
   return c&&c.token===state.confirmed?state.picks.outlet:'';
  }
  function reconcile(){
   const c=serviceConflict();
   return h('Is this the same downspout?')+
   hint('These details can describe two different parts of your home.')+
   '<div class="pair"><div>'+square(observationKey())+'<div><b>What you saw first</b><p>'+esc(noticed())+'</p></div></div>'+
   '<div>'+icon('guide')+'<div><b>In your service answers</b><p>'+esc(c.choice)+'</p></div></div></div>'+
   '<div class="options">'+
   option('same','The same downspout','Keep both details for CleanFlow to check.')+
   option('different','Two different downspouts','Keep the two locations separate.')+
   option('unsure','I’m not sure','Let CleanFlow sort this out.')+'</div>'+
   text('changeOutlet','Change my service answer','edit')+text('changePhoto','Change my picture choice','edit');
  }
  function returnTo(id,pt){
   const index=state.past.lastIndexOf(id);
   if(index<0)return;
   state.screen=id;state.past=state.past.slice(0,index);state.last=pt;
   if(!F.questions[id]&&id!=='outlet')state.via='';
   paint({focus:true});
  }
  function contextNote(id){
   const k=observationKey();
   if(state.via!=='follow'||!k)return '';
   if(!['c_downspout','o_discharge','d_outlet','d_rain'].includes(id))return '';
   return '<div class="memory">'+square(k)+'<div><b>You already told us</b><p>'+esc(noticed())+
   '</p></div></div>';
  }
  function needsReview(){
   const different=resolution()==='different';
   return !!(serviceConflict()&&!different);
  }
  function earlier(){
   const k=observationKey();
   if(!k||state.via!=='follow')return '';
   return '<div class="memory">'+square(k)+'<div><b>'+(resolution()==='different'?'First downspout':'Your earlier observation')+'</b><p>'+esc(noticed())+'</p></div></div>';
  }
  function holdResult(){
   const c=serviceConflict(),tag=resolution()==='same'?'You said this is the same downspout.':'You’re unsure whether these are the same downspout.';
   return {neutral:true,heading:'Let’s check the outlet first',observation:noticed(),
   advice:tag+' You also picked “'+c.choice+'.” We’ll keep both details for review before suggesting a service.',
   reason:'',quote:'',title:'Clarify the outlets',alternate:''};
  }
  function clearResolution(){
   state.confirmed='';delete state.picks.outlet;
  }
  function summaryForOutlet(){
   const r=resolution();
   if(r==='different')return 'Two different downspouts. The picture describes the first. The service answers describe the second.';
   if(r==='same')return 'Same downspout. The observations need clarification. Leave the service open.';
   return 'Unclear whether these are different downspouts. Leave the service open.';
  }
  function scopedService(){
   const c=F.compare(state.answers);
   if(!c)return null;
   if(needsReview())return holdResult();
   return c.revised;
  }

  function recommendation(){return scopedService()}
  function result(visual){
   const data=visual?visualResult():recommendation(), photo=visual?observationKey():'';
   const warning=!visual&&(F.compare(state.answers).needsClarification||needsReview());
   const text2=visual?data.note:warning?'We’d clarify the outlet details before suggesting a service.':data.neutral?'No single service stands out yet.':'A starting point to discuss · '+data.title+(data.alternate?' or '+data.alternate:'');
   const pre=visual?'Already have a photo? You can add it with your contact details. Photos are optional.':'If you already have a photo, you can add it with your contact details. It’s optional.';
   return '<div class="result"><div class="medallion">'+icon('yes')+' Your Checkup result</div>'+h(data.heading)+safety()+(!visual&&!needsReview()?earlier():'')+
   '<div class="story'+(photo?'':' plain')+'">'+(photo?square(photo):'')+
   '<div><b class="tag">'+(!visual&&resolution()==='different'?'Second downspout':'What you noticed')+'</b><p><b>'+esc(data.observation)+'</b></p><p class="advice">'+esc(data.advice.replace(F.hotWarning,'').trim())+'</p></div></div>'+
   '<p class="clue">'+esc(text2)+'</p>'+(data.reason&&!warning?'<p class="why">'+esc(data.reason)+'</p>':'')+
   info(pre,'camera')+action('contact','Continue to contact details')+
   (visual?text('intent','I have a service in mind'):'')+text('review','Review my answers','edit')+'</div>';
  }
  function review(){
   return h('Review your answers')+hint('Choose an answer to change it. We’ll keep the answers that still apply.')+
   '<div class="options">'+state.past.map((id,i)=>{
     const q=F.questions[id], v=state.picks[id];
     if(!q&&!titles[id])return '';
     const o=q?q.options.find(x=>x.id===state.answers[id]):null;
     const readable=id==='outlet'?summaryForOutlet():(id==='where'?locations.find(x=>x[0]===v)?.[1]:id==='pipe'?details[v]:id==='flows'?flows[v]:pool[v])||flows[v]||({unknown:'I’m not sure',other:id==='where'?'I need routine service':'Something else'})[v];
     if(!o&&!readable)return '';
     return '<button class="choice" data-jump="'+i+'"><span>'+esc(q?q.title:titles[id])+'<small>'+esc(o?o.title:readable)+'</small></span>'+icon('edit')+'</button>';
   }).join('')+'</div>'+text('back','Return to result');
  }
  // Use the same decision for the visible report, Quote and the staff message.
  // A photo is an observation. Never turn it into an unasked service answer.
  function publish(visual) {
   const data=visual?visualResult():recommendation();
   const A=visual?{}:state.answers;
   const line=id=>{
    const q=F.questions[id];
    const option=q?.options.find(o=>o.id===A[id]);
    if(!option || (id==='start'&&!state.past.includes(id)))return '';
    return q.title+' — '+(option.echo||option.title);
   };
   const clicked=state.past.map(id=>{
    if(F.questions[id])return line(id);
    const v=state.picks[id];
    const label=({where:locations.find(k=>k[0]===v)?.[1],pipe:details[v]||flows[v],
     flows:flows[v],pool:pool[v],outlet:id==='outlet'?summaryForOutlet():''})[id]||
     ({unknown:'I’m not sure',other:id==='where'?'I need routine service':'Something else'})[v];
    return titles[id]&&label?titles[id]+' — '+label:'';
   }).filter(Boolean);
   const notes=['Noticed: '+(noticed()||data.observation),
    'Asked for: '+(A.g_intent?F.questions.g_intent.options.find(o=>o.id===A.g_intent)?.title:A.start==='dryer'?'Dryer vent assessment':'No service selected')];
   if(!visual&&serviceConflict()){
    notes.splice(1,0,'Outlet review: '+summaryForOutlet());
    if(resolution()==='different'){
     notes[0]='First downspout: '+noticed();
     notes.push('Second downspout: service answers follow.');
    }
   }
   if(!visual&&F.compare(A).needsClarification)notes.push('Outlet review: Contradictory discharge details. Clarify before suggesting a service.');
   const neutral=visual||data.neutral;
   const review=neutral||data.review;
   const reason=visual?data.note:data.reason;
   host.publishGuideResult({
    ...data,review,reason,
    title:visual?'Downspout observation':data.title,
    route:(visual?'Downspout observation':A.start==='dryer'?'Dryer vent':'Gutters and drainage')+' ('+clicked.length+' answered)',
    confidence:neutral?'No single service selected. Review observations. '+(reason||data.advice):
      review?reason:'Suggested starting point. Confirm before work.',
    staff:notes.concat(clicked,['Result shown: '+data.heading,data.advice]).join('\n')
   });
  }
  function headerOffset(){
   const height=document.getElementById('header')?.getBoundingClientRect().height||0;
   root.style.setProperty('--header',Math.ceil(height)+'px');
   return height;
  }
  function focusView(target){
   if(!target)return;
   target.focus({preventScroll:true});
   const shell=root.parentNode;
   const opening=shell.getAnimations?.().some(a=>a.animationName==='gcExpandIn');
   const top=shell.getBoundingClientRect().top+scrollY-headerOffset()-(opening?26:9);
   const doc=document.documentElement;
   const was=doc.style.scrollBehavior;
   doc.style.scrollBehavior='auto';
   scrollTo(0,Math.max(0,top));
   doc.style.scrollBehavior=was;
  }

  function progress(){
   const id=state.screen;
   if(id==='contact')return 100;
   if(id==='where')return 0;
   if(id==='pipe')return 23;
   if(id==='flows')return 50;
   if(id==='pool')return 77;
   if(F.questions[id]){
    const r=F.state(state.answers);
    const ix=r.route.indexOf(id),len=r.exact||r.upper;
    if(state.via==='follow')return 100;
    const lower=state.past.includes('flows')?56:state.past.includes('pipe')?36:17;
    const i0=state.past.includes('start')||id==='start'?0:1;
    const f=Math.max(0,ix-i0)/Math.max(1,len-i0);
    return Math.round(lower+(100-lower)*f);
   }
   return 100;
  }
  function updateMedia(){
   const scale=parseFloat(getComputedStyle(document.documentElement).fontSize);
   const expanded=scale>18||innerWidth<300;
   root.classList.toggle('large',expanded);
   const dataSave=!!navigator.connection?.saveData;
   showArt=!contrast.matches&&!dataSave&&!forcePlain;
   isStill=reduced.matches||!showArt;
   root.classList.toggle('noart',!showArt);
   root.classList.toggle('static',isStill);
  }
  function paint(opts={}){
   local.ViewMedia.clear();sound.stop();
   const id=state.screen;
   sound.setScene(id);
   updateMedia();
   const contact=id==='contact';
   const focusContact=host.view(contact);
   $('back').hidden=!state.past.length;
   $('back').setAttribute('aria-label','Back');
   const animate=opts.animate&&!isStill;
   let html='';
   if(id==='where'||id==='pipe')html=location(id==='pipe',animate);
   else if(id==='flows')html=examples(animate);
   else if(id==='pool')html=water();
   else if(id==='outlet')html=reconcile();
   else if(id==='result'||id==='visual')html=result(id==='visual');
   else if(id==='review')html=review();
   else if(id==='contact')html='';
   else html=question(F.questions[id]);
   ui.innerHTML=html;
   if(id==='result'||id==='visual')publish(id==='visual');
   if(contact) { if(opts.focus)focusView(focusContact); return; }
   const p=progress(),meter=$('meter');
   const extra=state.via==='follow'&&(id==='outlet'||!!F.questions[id]);
   $('phase').hidden=!extra;
   meter.hidden=extra;
   meter.firstElementChild.style.transform='scaleX('+(p/100)+')';
   meter.setAttribute('aria-valuenow',p);
   meter.setAttribute('aria-valuetext',p===100?'Result ready':id==='where'?'Choose a location':id==='pool'?'Where water collects':id==='flows'?'Compare the water flow':id==='pipe'?'Downspout location':F.questions[id]?.theme||'Checkup');
   anchorPins();
   if(showArt)local.ViewMedia.mount(ui,()=>{forcePlain=true;local.ViewMedia.clear();updateMedia();anchorPins()});
   if(opts.focus)focusView(ui.querySelector('h3'));
   if(opts.sound)sound.play(id==='flows'?'water':id==='visual'||id==='result'?'resolved':'touch');

  }
  function go(id,pt,opts={}){
   state.past.push(state.screen);state.screen=id;state.last=pt;
   paint({focus:true,animate:true,sound:true,...opts});
  }
  function back(pt){
   if(!state.past.length)return;
   state.screen=state.past.pop();state.last=pt;
   if(!F.questions[state.screen]&&!['review','result','outlet'].includes(state.screen))state.via='';
   paint({focus:true});
  }
  // Keep a draft for every downstream question still reachable after an edit.
  // A newly inserted unanswered follow-up must not erase later valid choices.
  function keepReachable(input){
   const kept={}, visited=new Set();
   function visit(id){
    if(!id||visited.has(id))return;
    visited.add(id);
    const options=F.questions[id].options,choice=options.find(o=>o.id===input[id]);
    if(choice){kept[id]=choice.id;visit(choice.next)}
    else options.forEach(o=>visit(o.next));
   }
   visit('start');
   return kept;
  }
  function engineStart(key,pt,via=''){
   state.via=via;
   if(via==='follow'){
    const key=JSON.stringify([state.picks.where,state.picks.pipe,state.picks.flows,state.picks.pool]);
    if(state.followKey!==key){if(!state.correcting)state.answers={};clearResolution()}
    state.followKey=key;
   }else{if(state.followKey)state.answers={};state.followKey='';clearResolution()}
   state.correcting=false;
   state.answers=keepReachable({...state.answers,start:key});
   go(key==='dryer'?'dr_symptom':'g_intent',pt);
  }
  function pick(id,pt){
   const q=state.screen,p=state.picks;
   host.draft();
   if(selected()!==id)host.publishGuideResult(null);
   if(q==='outlet'){
    const issue=serviceConflict();
    if(!issue){back(pt);return}
    if(id==='same'||id==='different'||id==='unsure'){
      state.confirmed=issue.token;p.outlet=id;
      const route=F.state(state.answers).route;
      const after=state.past[state.past.length-1];
      go(route[route.indexOf(after)+1]||'result',pt);
    }
    return;
   }
   if(F.questions[q]){
    state.answers=keepReachable({...state.answers,[q]:id});
    const route=F.state(state.answers).route,next=route[route.indexOf(q)+1],c=serviceConflict();
    if(!c||state.confirmed!==c.token)clearResolution();
    if(c&&(c.key===q||(!next&&!resolution()))){go('outlet',pt);return}
    go(next||'result',pt);
    return;
   }
   const changed=p[q]!==id;
   p[q]=id;
   if(q==='where'){
    state.via='';
    if(changed){
     delete p.pipe;delete p.flows;delete p.pool;
     if(state.followKey||id==='pipe'||state.answers.start==='dryer')state.answers={};
     state.followKey='';clearResolution();
    }
    if(id==='pipe')go('pipe',pt);
    else if(id==='gutters'||id==='yard')engineStart('gutters',pt);
    else if(id==='dryer')engineStart('dryer',pt);
    else go('start',pt);
   }else if(q==='pipe'){
    if(changed){delete p.flows;delete p.pool;clearResolution();if(state.followKey&&!state.correcting){state.answers={};state.followKey=''}}
    if(id==='ground')go('flows',pt);
    else if(id==='loose')go('visual',pt);
    else if(id==='other'||id==='unknown')go('start',pt);
    else engineStart('gutters',pt);
   }else if(q==='flows'){
    if(['open','buried','splash'].includes(id))go('pool',pt);
    else if(['dry','loose'].includes(id)){delete p.pool;go('visual',pt)}
    else{delete p.pool;go('start',pt)}
   }else if(q==='pool')go('visual',pt);
  }
  function tap(e){
   if(!e.detail&&!e.pointerType)return null;
   return {at:e.timeStamp,x:e.clientX,y:e.clientY};
  }
  function repeat(pt){
   const prev=state.last;
   if(!pt||!prev)return false;
   if(pt.at-prev.at<320&&Math.hypot(pt.x-prev.x,pt.y-prev.y)<=22){prev.at=pt.at;return true}
   return false;
  }
  $('card').addEventListener('click',e=>{
   const btn=e.target.closest('button');
   if(!btn||!btn.isConnected||btn.closest('[hidden]')||btn.id==='sound')return;
   const a=btn.dataset.act;
   const pt=tap(e);if(repeat(pt))return;
   if(a==='back'||btn.id==='back'){back(pt);return}
   if(a==='changeOutlet'){returnTo(serviceConflict().key,pt);return}
   if(a==='changePhoto'){state.correcting=true;returnTo(state.picks.pipe==='loose'?'pipe':'flows',pt);return}
   if(btn.id==='cf76Reset'){host.resetCheckup();return}
   if(btn.dataset.jump!=null){
     const i=Number(btn.dataset.jump);
     state.correcting=state.past[i]==='flows'&&!!state.followKey;
     state.screen=state.past[i];state.past=state.past.slice(0,i);state.last=pt;
     if(!F.questions[state.screen]&&state.screen!=='outlet')state.via='';
     paint({focus:true});return;
   }
   if(a==='review')go('review',pt);
   else if(a==='intent')engineStart('gutters',pt,'follow');
   else if(a==='contact')go('contact',pt);
   else if(btn.dataset.answer)pick(btn.dataset.answer,pt);
  });
  function reset(){
   sound.reset();
   state.picks={};state.via='';state.last=null;state.followKey='';state.correcting=false;clearResolution();
   state.answers={};state.past=[];state.screen='where';
   paint({focus:true});
  }
  function edit(pt){
   if(state.screen!=='contact'||repeat(pt))return;
   state.screen=state.past.pop();
   go('review',pt);
  }
  function preferencesChanged(){
   if(state.screen==='contact')return;
   const active=document.activeElement;
   const key=active?.dataset?.answer;
   paint();
   if(key)ui.querySelector('[data-answer="'+key+'"]')?.focus({preventScroll:true});
  }
  for(const mq of [reduced,contrast])mq.addListener(preferencesChanged);
  navigator.connection?.addEventListener?.('change',()=>{
   if(!!navigator.connection.saveData===showArt)preferencesChanged();
  });
  let resizeQueued=false;
  function reposition(){
   resizeQueued=false;
   if(!root.isConnected||root.hidden)return;
   headerOffset();updateMedia();anchorPins();
  }
  window.addEventListener('resize',()=>{
   if(!resizeQueued){resizeQueued=true;requestAnimationFrame(reposition)}
  },{passive:true});
  paint({focus:true});
  document.fonts?.ready.then(reposition);
  return {edit,reset,dirty:()=>!!state.past.length||!!Object.keys(state.picks).length};

};
})();
