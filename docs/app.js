/*!
MIT License

Copyright (c) 2026 Flip 7 Scorekeeper contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(() => {
'use strict';
const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
const storageKey = 'table.flip.score.v1';
let expanded = false;
const narrowScreen = matchMedia('(max-width:760px)');
const widePhone = matchMedia('(orientation:landscape) and (min-width:480px) and (max-width:1024px) and (max-height:520px)');
const landscape = () => widePhone.matches;
const phone = () => narrowScreen.matches || landscape();
let draft = null;
let boardScroll = 0;
let gridScroll = 0;
const installed=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const hosted=!!document.querySelector('link[rel=manifest]')&&/^https?:$/.test(location.protocol);
let offlineReady=false;
if(hosted&&window.isSecureContext&&'serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
    .then(()=>navigator.serviceWorker.ready)
    .then(reg=>{
      offlineReady=reg.active?.scriptURL===new URL('./sw.js',location.href).href;
      if(offlineReady)document.querySelector('#offline-note')?.removeAttribute('hidden');
    }).catch(()=>{}); // Scoring still works in browsers without offline storage.
}
const clone = obj => JSON.parse(JSON.stringify(obj));
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defaultPlayers = () => Array.from({length:4}, (_,i) => ({id:i+1,name:'',avatar:i}));
let state = {mode:'classic',lang:'en',classic:Scores.create(defaultPlayers()),fies:null};
let storageOK = true;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey), Scores.restoreNumbers);
  if (saved?.[saved.mode]?.players?.length) state = saved;
  localStorage.setItem(storageKey,JSON.stringify(state));
} catch { storageOK = false; }
const storeGame = () => {
  try { localStorage.setItem(storageKey,JSON.stringify(state)); }
  catch { storageOK=false; }
};
let timer;
function hideToast(){
  clearTimeout(timer);
  document.querySelector('#toast').classList.remove('show');
}
document.addEventListener('pointerdown',hideToast,true);
document.addEventListener('keydown',hideToast,true);
function toast(message) {
  const el=document.querySelector('#toast');
  clearTimeout(timer);
  el.textContent=message;
  el.classList.add('show');
  timer=setTimeout(()=>el.classList.remove('show'),2750);
}
const t=(en,de)=>state.lang==='de'?de:en;
const game=()=>state[state.mode];
const fies=()=>state.mode==='fies';
const modeName=()=>fies()?'Voll Fies':t('Classic','Klassisch');
const pn=p=>p.name||t('Player ','Spieler ')+(game().players.findIndex(x=>x.id===p.id)+1);
const name=p=>esc(pn(p));
const active=()=>game().players.find(p=>p.id===game().active);
const working=()=>game().edit?.hands||game().hands;
const curr=()=>draft||working()[game().active]||Scores.empty(game().entry);
const calc=h=>Scores.outcome(h,state.mode,game().mega);
const table=()=>Scores.standing(game(),state.mode);
const points=()=>Scores.round(draft?{...working(),[game().active]:draft}:working(),state.mode,game().mega);
const roundNum=()=>game().edit?game().edit.index+1:game().rounds.length+1;
const hasEntry=h=>!!h&&(h.bust||(h.type==='points'?h.points!=='':h.numbers.length+h.mods.length>0));
const signed=n=>n<0?'−'+(-n):'+'+n;
const pts=()=>t('pts','Pkt.');
const playLabel=()=>t('New game','Neues Spiel');
const closeLabel=()=>t('Close','Schließen');
const disabled=value=>value?'disabled':'';
const pressed=value=>'aria-pressed="'+Boolean(value)+'"';
const finishLabel=()=>game().edit?t('Save changes','Speichern'):t('Finish round','Runde beenden');
const rays='<svg width="25" height="25" viewBox="0 0 25 25" stroke="#ffce55" stroke-width="3.2" stroke-linecap="round" fill="none" aria-hidden="true"><path d="M4 10 5 3m6 11 7-8m-3 15 7-2"/></svg>';
function roundTitle(){
  const g=game(), done=!g.edit&&table().winner;
  return `<div class="round-title"><h1>${done?t('Final scores','Endstand'):(g.edit?t('Edit round ','Runde ändern '):t('Round ','Runde '))+roundNum()}${rays}</h1>
    <button class="target" data-action="settings" title="${t('Change target','Ziel ändern')}">${icon('trophy',17)}${g.target} ${pts()}</button></div>`;
}
function header(){
  const g=game();
  const rules=t('Rules','Regeln'),history=t('History','Verlauf'),settings=t('Settings','Einstellungen');
  if(draft) return `<div class="hand-nav">
    <button data-action="scores">${icon('chevron',22)}${t('Scores','Zurück')}</button>
    <h1>${t('Round ','Runde ')+roundNum()}</h1>
    <span class="game-label ${fies()?'pink':''}">${icon(fies()?'fies':'cards',17)}${modeName()}</span>
    ${landscape()?entryMethod():''}
  </div>`;
  const action=g.edit?`<button class="exit" data-action="cancel-edit">${icon('close',17)}${t('Cancel','Abbrechen')}</button>`:`<button class="newgame" data-action="new">${icon('plus',20)}${playLabel()}</button>`;
  return `<header>
    <div class="brand">${brandMark}<b>FLIP <em>7</em></b><span>${t('Scorekeeper','Punktezähler')}</span></div>
    <div class="mode" role="group" aria-label="${t('Game mode','Spielmodus')}">
      <button data-mode="classic" ${pressed(!fies())}>${icon('cards',21)}${t('Classic','Klassisch')}</button>
      <button data-mode="fies" ${pressed(fies())}>${icon('fies',21)}Voll Fies</button>
    </div>
    ${landscape()?action:''}
    <nav class="nav">
      <button data-action="rules" aria-label="${rules}" title="${rules}">${icon('rules',20)}<span>${rules}</span></button>
      <button data-action="history" aria-label="${history}" title="${history}">${icon('history',21)}<span>${history}</span></button>
      <button class="gear" data-action="settings" aria-label="${settings}" title="${settings}">${icon('settings',21)}</button>
    </nav>
  </header>
  ${landscape()?'':`<div class="toolbar">${roundTitle()}${action}</div>`}
  ${!storageOK?`<p class="notice">${t('Browser storage is off. Keep this tab open to retain your scores.','Speichern ist deaktiviert. Lass diesen Tab offen, um die Punkte zu behalten.')}</p>`:''}
  ${!g.edit&&table().tie?`<p class="notice">${t('Tie at the top. Play another round with everyone.','Gleichstand! Spielt eine weitere Runde mit allen.')}</p>`:''}`;
}
function board() {
  const g=game(),live=working();
  const {totals,scores,order,leaderIds,done}=Scores.scoreboard(g,state.mode);
  const recorded=h=>h?.saved&&(!phone()||hasEntry(h));
  const num=g.players.filter(p=>recorded(live[p.id])).length;
  const edit=t('Edit players','Spieler ändern');
  const expandLabel=expanded?t('Collapse scoreboard','Punktestand verkleinern'):t('Expand scoreboard','Punktestand vergrößern');
  const addLabel=t('Add player','Spieler hinzufügen');
  const count=order.length;
  const cols=landscape()? (count<=6?count:Math.min(6,Math.ceil(count/2))):
    phone()? (count===1?1:count<=6?2:count<=12?3:4):
    count<=3 ? count : count===4 ? 2 : Math.max(3,Math.ceil(count/3));
  const wideCols=Math.ceil(count/Math.ceil(count/6));
  const heading=phone()&&done ? name(table().winner)+t(' wins!',' gewinnt!') : t('Scoreboard','Punktestand');
  const progress=phone()?`<b>${num} ${t('of','von')} ${count} ${t('scored','gewertet')}</b><small>${t('Skipped players get 0','Übersprungen = 0')}</small>`:
    num?`<b>${num}</b> ${t('scored','gewertet')}`:t('Skipped = 0','Übersprungen = 0');
  return `<section class="panel board">
    <div class="panel-head">${landscape()&&!done?roundTitle():`<h2 title="${heading}">${heading}</h2>`}
    <div class="board-actions">
      ${landscape()?'<button class="link jump" aria-controls="standings" hidden></button>':''}
      ${g.edit||done?'':`<button class="link" data-action="players" aria-label="${edit}" title="${edit}">${icon('edit',17)}<span>${phone()?edit:t('Edit','Ändern')}</span></button>`}
      ${!phone()&&!done&&!g.edit&&count<18?`<button class="link" data-action="add" aria-label="${addLabel}" title="${addLabel}">${icon('plus',20)}<span>${t('Add','Neu')}</span></button>`:''}
      ${phone()?'':`<button class="link expand" data-action="expand" aria-label="${expandLabel}" title="${expandLabel}" aria-expanded="${expanded}">${icon(expanded?'shrink':'expand',20)}</button>`}
    </div></div>
    <div id="standings" class="${landscape()?'player-grid':'players'}" data-count="${count}" style="--cols:${cols};--rows:${Math.ceil(count/cols)};--wide-cols:${wideCols}">
    ${order.map(p=>{
      const h=live[p.id],total=totals[p.id],sel=!phone()&&!expanded&&!done&&p.id===g.active;
      const leadLabel=leaderIds.length>1?t('Tied for first','Geteilte Führung'):t('Leader','Führung');
      const crown=leaderIds.includes(p.id)?`<span class="leader" aria-label="${leadLabel}" title="${leadLabel}">${icon('crown',18)}</span>`:'';
      const change=scores[p.id];
      const status=done?'':recorded(h)||change<0?
        `<span class="status ${change<0?'busted':''}">${recorded(h)?icon('check',15):''}${signed(change)}</span>`:
        hasEntry(h)?`<span class="status pending">${t('Draft','Offen')}</span>`:'';
      return `<button class="player ${sel?'active':''}" data-player="${p.id}" ${phone()?'':pressed(sel)} ${disabled(done)} title="${name(p)} · ${total} ${pts()}">
       ${crown}
       <span class="card-face">
        ${avatar(p.avatar)}
        <span class="name" style="--chars:${Math.max(1,Array.from(pn(p)).length)}">${name(p)}</span>
        <span class="score" style="--digits:${String(total).length}">${total}</span>
        ${status}
       </span></button>`;
    }).join('')}
    </div>
    <div class="foot">
    ${done?`<span class="scored">${g.rounds.length} ${t('rounds','Runden')}</span><button class="link" data-action="history">${icon('history')}${t('View history','Verlauf')}</button>`:
      `<div class="scored">${progress}</div>
      <button class="button finish" data-action="review">${icon('flag',17)}${finishLabel()}</button>`}
    </div>
  </section>`;
}
function tile(key,value,selected,kind='num',title='') {
  return `<button class="tile" data-${kind}="${key}" ${pressed(selected)} ${title?'title="'+esc(title)+'"':''}>${value}</button>`;
}
function cards(h) {
  const vf=fies(),n=h.numbers.length,full=n===7&&!h.bust;
  const zeroTitle=vf?t('Zero points unless you get a Flip 7','Null Punkte außer bei Flip 7'):'';
  const zeroOrNum=Array.from({length:vf?14:13},(_,i)=>tile(i,`<span class="digit">${i}</span>`,h.numbers.includes(i),'num',i===0?zeroTitle:'')).join('');
  const lucky=tile('lucky',`<small>${icon('star',11)}Lucky</small> <span class="digit">13</span>`,h.numbers.includes('lucky'),'num',t('Counts as 13, even alongside another 13','Zählt 13 Punkte, auch neben einer weiteren 13'));
  const givePenalty=full&&vf&&game().mega&&h.victim!=null;
  const bonusTitle=givePenalty?t('15 points deducted from another player','15 Punkte Abzug für einen anderen Spieler'):t('Automatic bonus for seven number cards','Automatischer Bonus für sieben Zahlenkarten');
  const mod=tile('scale',vf?'÷2':'×2',h.mods.includes('scale'),'mod')+Scores.values.map(v=>tile(v,(vf?'−':'+')+v,h.mods.includes(v),'mod')).join('');
  return `<div class="card-area">
   <div><div class="section-title"><h3>${t('Number cards','Zahlenkarten')}</h3>
   <span class="count ${full?'on':''}">${n} / 7${full?' · Flip 7!':''}</span>
   <button class="reset" data-action="clear" ${disabled(!n&&!h.mods.length&&!h.bust&&!h.saved)}>${icon('reset',16)}${t('Clear','Leeren')}</button></div>
   <div class="grid numbers">${zeroOrNum}${vf?lucky:''}
    <div class="bonus ${full?'on':''}" title="${bonusTitle}"><small>Flip 7</small>${givePenalty?'−15':'+15'}</div>
   </div></div>
   <div><div class="section-title"><h3>${vf?t('Penalty cards','Maluskarten'):t('Modifiers','Bonuskarten')}</h3>${game().mega?'<span class="count">Mega Fies</span>':''}${formula(h)}</div>
   <div class="grid modifiers">${mod}</div></div>
  </div>`;
}
function manual(h) {
  return `<div class="manual"><label for="points" class="hint">${t('Final points, including bonuses and penalties','Endwert inklusive Bonus und Abzügen')}</label>
  <input id="points" type="text" inputmode="${phone()?'none':'numeric'}" autocomplete="off" placeholder="0" value="${esc(h.points)}" maxlength="4">
  <div class="keypad">${[1,2,3,4,5,6,7,8,9,game().mega?'±':'C',0,'back'].map(k=>`<button class="${typeof k==='string'?'func':''}" data-key="${k}" ${k==='back'?'aria-label="'+t('Backspace','Löschen')+'"':''}>${k==='back'?icon('back',23):k}</button>`).join('')}</div></div>`;
}
function formula(h) {
  const r=calc(h);
  let label='';
  if (h.bust) label=t('Bust','Verzockt');
  else if (r.zero) label=t('0 cancels the hand unless you Flip 7.','0 Punkte ohne Flip 7.');
  else if (h.type==='cards'&&(r.bonus||h.numbers.length>1||h.mods.length)) {
    const nums=h.numbers.map(Scores.numberOf);
    if(!r.scale&&!r.adjustment&&!r.bonus) label=nums.join(' + ');
    else label=String(r.raw);
    if(r.scale) label=fies()?'⌊'+r.raw+' ÷ 2⌋':label+' × 2';
    if(r.adjustment) label+=(r.adjustment>0?' + ':' − ')+Math.abs(r.adjustment);
    if(!game().mega && r.scaled+r.adjustment<0) label='max(0, '+label+')';
    if (r.reward) label+=' + 15';
    if(label!==String(r.score)) label+=' = '+r.score;
    if(r.bonus) label='Flip 7!  '+label;
  }
  if(h.numbers.includes('lucky')&&h.type==='cards'&&!h.bust&&!h.numbers.includes(13)&&!r.bonus)
    label=t('Lucky 13 allows one more 13.','Lucky 13 erlaubt eine weitere 13.');
  return label?'<div class="calc-line '+(r.zero||h.bust?'warning':'')+'">'+label+'</div>':'';
}
function megaTarget(h) {
  const g=game();
  if (!Scores.flip(h)||!g.mega||g.players.length<2) return '';
  return '<select class="target-select" id="victim" aria-label="Flip 7"><option value="">+15 · '+name(active())+'</option>'+
    g.players.filter(p=>p.id!==g.active).map(p=>'<option value="'+p.id+'" '+(h.victim===p.id?'selected':'')+'>−15 · '+name(p)+'</option>').join('')+'</select>';
}
function entryMethod(){
  const cardsOn=curr().type==='cards';
  return `<div class="method" role="group" aria-label="${t('Score entry','Eingabe')}">
     <button data-entry="cards" ${pressed(cardsOn)}>${icon('cards',18)}${t('Cards','Karten')}</button>
     <button data-entry="points" ${pressed(!cardsOn)}>${icon('calculator',17)}${t('Manual','Manuell')}</button>
    </div>`;
}
function handPanel(){
  const g=game(),h=curr(),p=active(),cardsOn=h.type==='cards',winner=table().winner;
  if(winner&&!g.edit) return `<section class="panel win">${icon('trophy',58)}${avatar(winner.avatar)}<h2>${name(winner)} ${g.players.length>1?t('wins!','gewinnt!'):t('reached the target!','erreicht das Ziel!')}</h2><h3>${table().max} ${pts()} · ${g.rounds.length} ${t('rounds','Runden')}</h3><button class="button save" data-action="new">${icon('new')}${t('Play again','Noch einmal')}</button></section>`;
  const deduct=Object.values(working()).some(other=>g.mega&&Scores.flip(other)&&other.victim===g.active);
  const score=points()[g.active]??(deduct?-15:calc(h).score);
  const prior=table().totals[p.id]-(g.edit?Scores.round(g.rounds[g.edit.index],state.mode,g.mega)[p.id]||0:0);
  const person=phone()?`<div class="person">${avatar(p.avatar)}<div><h2 title="${name(p)}">${name(p)}</h2><span>${prior} ${pts()}</span></div></div>`:
    `<h2 title="${name(p)}">${t(name(p)+'’s hand','Hand von '+name(p))}</h2>`;
  const head=landscape()?'':`<div class="panel-head">${person}${entryMethod()}</div>`;
  return `${phone()?head:''}<section class="panel hand ${fies()?'fies':''}">
    ${phone()?'':head}
    ${cardsOn?cards(h):manual(h)}
    ${landscape()?'':megaTarget(h)}
    <div class="results">
     ${landscape()?person+megaTarget(h):''}
     <div class="current"><span>${t('Round score','Rundenpunkte')}${deduct?' (−15)':''}</span><strong aria-live="polite"><span id="score">${score}</span> <small>${pts()}</small></strong></div>
     <button class="button save" data-action="save" ${disabled(!cardsOn&&!h.bust&&!/^-?\d+$/.test(h.points))}>${icon('check',21)}${t('Save score','Speichern')}</button>
    </div>
  </section>`;
}
// The board scrolls independently of the round controls. Count the cards
// outside the visible area, including incomplete rows on smaller screens.
const gridObserver=new ResizeObserver(([entry])=>updateJump(entry.target));
function updateJump(grid){
  if(!grid.isConnected)return;
  const jump=app.querySelector('.jump');
  const max=grid.scrollHeight-grid.clientHeight;
  jump.hidden=max<2;
  if(jump.hidden)return;
  const above=grid.scrollTop>=max-1;
  const cards=Array.from(grid.children);
  const last=cards[cards.length-1];
  const bottom=last.offsetTop+last.offsetHeight-(max-grid.scrollTop);
  const n=cards.filter(card=>above?card.offsetTop<grid.scrollTop:card.offsetTop+card.offsetHeight>bottom).length;
  const label=above?t(n+(n===1?' player above':' players above'),n+' Spieler oben'):
    t(n+(n===1?' more player':' more players'),n+(n===1?' weiterer Spieler':' weitere Spieler'));
  if(jump.textContent!==label){
    jump.classList.toggle('above',above);
    jump.innerHTML=icon('chevron',16)+label;
  }
}
function watchStandings(grid){
  const jump=app.querySelector('.jump');
  jump.onclick=()=>{
    const bottom=grid.scrollTop+grid.clientHeight;
    const next=Array.from(grid.children).find(card=>card.offsetTop>grid.scrollTop+1&&card.offsetTop+card.offsetHeight>bottom);
    const top=jump.classList.contains('above')?0:next?next.offsetTop-1:grid.scrollHeight;
    grid.scrollTo({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  };
  grid.addEventListener('scroll',()=>updateJump(grid),{passive:true});
  gridObserver.observe(grid);
}
function render() {
  const focus=document.activeElement;
  const lastKey=focus?.matches('button:focus-visible')?Object.keys(focus.dataset)[0]:null;
  document.documentElement.lang=state.lang;
  app.classList.toggle('phone',phone());
  app.classList.toggle('landscape',landscape());
  app.classList.toggle('entry-open',!!draft);
  app.classList.toggle('expanded',expanded);
  app.classList.toggle('large-group',game().players.length>9);
  const panels=phone()?(draft?handPanel():board()):board()+(expanded?'':handPanel());
  gridObserver.disconnect();
  app.innerHTML=header()+'<main class="panels">'+panels+'</main>';
  if(landscape()&&!draft)watchStandings(app.querySelector('#standings'));
  if(lastKey) app.querySelector('[data-'+lastKey+'="'+focus.dataset[lastKey]+'"]')?.focus({preventScroll:true});
  storeGame();
}
function update(h,dirty=true) {
  if(dirty) h.saved=false;
  if(draft){
    draft=h;
    rememberHand();
  } else working()[game().active]=h;
  render();
}
// A phone hand stays separate until Save. The browser Back gesture discards
// pending changes, and a reload restores an open hand in this tab only.
function rememberHand(push=false){
  try{
    const data={flipHand:{mode:state.mode,round:roundNum(),edit:!!game().edit,id:game().active,hand:draft,scroll:boardScroll,gridScroll}};
    if(push)history.pushState(data,'');
    else if(history.state?.flipHand)history.replaceState(data,'');
  }catch{} // Local file viewers may disallow history entries.
}
function restoreBoardPosition(){
  if(landscape())app.querySelector('#standings').scrollTop=gridScroll;
  else window.scrollTo(0,boardScroll);
}
function restoreScreen(){
  const s=history.state?.flipHand;
  if(phone()&&s&&s.mode===state.mode&&s.round===roundNum()&&s.edit===!!game().edit&&
      (!table().winner||game().edit)&&game().players.some(p=>p.id===s.id)){
    game().active=s.id;
    boardScroll=s.scroll;
    gridScroll=s.gridScroll||0;
    draft=s.hand;
  }else draft=null;
  render();
  if(phone()&&!draft)restoreBoardPosition();
  else if(draft)window.scrollTo(0,0);
}
function showScores(){
  if(!draft)return;
  if(history.state?.flipHand){
    // Drop the stale hand so browser Forward cannot overwrite a later score.
    history.replaceState(null,'');
    history.back();
  }
  draft=null;
  render();
  restoreBoardPosition();
}
window.addEventListener('popstate',restoreScreen);
function adaptLayout(){
  if(app.classList.contains('landscape')===landscape()&&app.classList.contains('phone')===phone())return;
  if(draft&&!phone()){
    working()[game().active]=draft;
    draft=null;
    if(history.state?.flipHand)history.replaceState(null,'');
  }
  expanded=false;
  render();
  if(modal.open&&modal.classList.contains('round-review'))review();
}
narrowScreen.addEventListener('change',adaptLayout);
widePhone.addEventListener('change',adaptLayout);
function selectPlayer(id){
  expanded=false;
  game().active=id;
  if(phone()){
    boardScroll=window.scrollY;
    gridScroll=app.querySelector('#standings').scrollTop;
    draft=clone(working()[id]||Scores.empty(game().entry));
    rememberHand(true);
    window.scrollTo(0,0);
  }
  render();
}
function saveHand(h) {
  if(h.type==='points'&&!h.bust&&!/^-?\d+$/.test(h.points))return;
  if(h.type==='points'&&Number(h.points)<-45)return toast(t('Minimum score is −45.','Kleinster Wert ist −45.'));
  if(Scores.flip(h)&&Object.entries(working()).some(([id,other])=>Number(id)!==game().active&&other.saved&&Scores.flip(other)))
    return toast(t('Only one player can Flip 7 per round.','Pro Runde ist nur ein Flip 7 möglich.'));
  h.saved=true;
  working()[game().active]=h;
  if(draft){
    if(!hasEntry(h)&&!game().edit)delete working()[game().active];
    storeGame();
    showScores();
    return;
  }
  const list=game().players,i=list.findIndex(p=>p.id===game().active);
  const next=[...list.slice(i+1),...list.slice(0,i)].find(p=>!working()[p.id]?.saved);
  if(next) {
    selectPlayer(next.id);
    if(curr().type==='points')focusPoints();
  } else { render();review(); }
}
function changeMode(mode) {
  if(mode===state.mode)return;
  const dest=state[mode];
  if(!dest) state[mode]=Scores.create(clone(game().players),game().target);
  else if(!dest.rounds.length&&!Object.keys(dest.hands).length&&dest.players.length===4&&dest.players.every((p,i)=>!p.name&&p.id===i+1&&p.avatar===i)){
    dest.players=clone(game().players);
    dest.active=dest.players[0].id;
  }
  state.mode=mode;
  render();
}
function chooseNum(n) {
  const h=clone(curr());
  h.bust=false;
  if(Scores.changeNumber(h,n)==='full')return toast(t('Remove a card before adding another.','Entferne zuerst eine Karte.'));
  update(h);
}
function toggleMod(v) {
  const h=curr();
  if(!game().mega) h.bust=false;
  h.mods=h.mods.includes(v)?h.mods.filter(x=>x!==v):[...h.mods,v];
  update(h);
}
function focusPoints() {
  const field=document.querySelector('#points');
  if(field){field.focus({preventScroll:true});field.select();}
}
function enterPoints(value) {
  const input=document.querySelector('#points');
  if(!input)return;
  const h=curr();
  const negative=game().mega&&value.startsWith('-');
  h.points=(negative?'-':'')+value.replace(/\D/g,'').slice(0,3);
  h.bust=false;
  update(h);
  const entry=document.querySelector('#points');
  entry.focus({preventScroll:true});
  entry.setSelectionRange(h.points.length,h.points.length);
}

function dialog(title,body,wide=false) {
  modal.className=wide?'history':'';
  modal.innerHTML=`<div class="dialog-head"><h2 id="modal-title">${title}</h2><button data-action="close" class="circle" aria-label="${closeLabel()}">${icon('close')}</button></div>${body}`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function buttons(ok,style='primary',cancel=t('Cancel','Abbrechen')) {
  return `<div class="dialog-foot"><button type="button" class="button cancel" data-action="close">${cancel}</button><button type="submit" class="button ${style}">${ok}</button></div>`;
}
function formDialog(title,content,ok,handler,style='primary',cancel){
  dialog(title,`<form>${content}<div class="form-error" role="alert"></div>${buttons(ok,style,cancel)}</form>`);
  modal.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    handler(new FormData(e.target),message=>modal.querySelector('.form-error').textContent=message);
  };
}
function review(){
  const g=game(),hands=working();
  const {order,totals,scores,leaderIds}=Scores.scoreboard(g,state.mode,true);
  const drafts=Object.values(hands).some(h=>hasEntry(h)&&!h.saved);
  const reminder=drafts?`<p class="notice">${t('This review includes unsaved hands marked Draft. Go back to change or clear them.','Diese Übersicht enthält offene Hände. Gehe zurück, um sie zu ändern oder zu leeren.')}</p>`:'';
  const rows=order.map(p=>{
    const h=hands[p.id],val=scores[p.id],total=totals[p.id];
    const info=!hasEntry(h)?t('Skipped','Ausgelassen'):!h.saved?t('Draft','Offen'):h.bust?t('Bust','Verzockt'):Scores.flip(h)?'Flip 7!':'';
    const crown=phone()&&leaderIds.includes(p.id)?`<span class="review-crown">${icon('crown',20)}</span>`:'';
    const note=phone()&&(!hasEntry(h)||h.saved&&!h.bust)?'':info;
    return `<div class="summary-row">${avatar(p.avatar)}<span class="name" title="${name(p)}">${name(p)}</span>${note?`<span class="small">${note}</span>`:''}<span class="status ${val<0?'busted':val?'':'zero'}">${val?signed(val):'0'}</span><b>${crown}${total}</b></div>`;
  });
  const title=phone()&&!g.edit?t('Finish round '+roundNum()+'?','Runde '+roundNum()+' beenden?'):t('Round ','Runde ')+roundNum();
  const hint=phone()?`<p class="hint">${t('Unscored players receive 0 points.','Nicht gewertete Spieler erhalten 0 Punkte.')}</p>`:'';
  const labels=phone()?`<div class="summary-head small"><span>${t('Player','Spieler')}</span><span>${t('Round','Runde')}</span><span>${t('Total','Gesamt')}</span></div>`:
    `<div class="row small"><span>${t('Player','Spieler')}</span><span>${t('Round / Total','Runde / Gesamt')}</span></div>`;
  const column=group=>`<div class="summary-column">${labels}<div class="summary">${group.join('')}</div></div>`;
  const half=Math.ceil(rows.length/2);
  const body=landscape()&&rows.length>1?column(rows.slice(0,half))+column(rows.slice(half)):column(rows);
  formDialog(title,`${reminder}${hint}<div class="review-list">${body}</div>`,g.edit?finishLabel():t('Confirm round','Runde bestätigen'),(fd,error)=>{
    const num=roundNum(),editing=!!g.edit;
    if(!Scores.finish(g)){
      if(Object.values(hands).filter(Scores.flip).length>1)return error(t('Only one player can Flip 7. Go back to correct the hands.','Nur ein Flip 7 ist möglich. Gehe zurück und korrigiere die Karten.'));
      return error(t('Check the manual scores before confirming.','Überprüfe die manuell eingegebenen Punkte.'));
    }
    modal.close();render();
    toast(editing?t('Round updated','Runde aktualisiert'):t('Round '+num+' saved','Runde '+num+' gespeichert'));
    if(!table().winner&&curr().type==='points')focusPoints();
  },'primary',t('Back','Zurück'));
  modal.classList.add('round-review');
  if(landscape()){
    modal.querySelector('#modal-title').after(modal.querySelector('.hint'));
    modal.querySelector('.primary').insertAdjacentHTML('afterbegin',icon('check'));
  }
}
function showHistory() {
  const g=game();
  const totals=table().totals;
  const order=Scores.ranked(g.players,totals);
  const rows=g.rounds.map((hands,i)=>{
    const row=Scores.round(hands,state.mode,g.mega);
    return `<tr><td><button class="link" data-round="${i}" ${disabled(!!g.edit)}>${icon('edit',15)}${t('Round ','Runde ')+ (i+1)}</button></td>${order.map(p=>`<td>${hands[p.id]?.bust?t('Bust','Verzockt')+' · ':''}${row[p.id]??'–'}${hands[p.id]&&Scores.flip(hands[p.id])?' ★':''}</td>`).join('')}</tr>`;
  }).reverse().join('');
  dialog(t('Round history','Rundenverlauf'),rows?
    `<p class="hint">${modeName()} · ${g.edit?t('Finish editing the current round first.','Beende zuerst die Bearbeitung.'):t('Select a round to review or edit the hands.','Wähle eine Runde, um die Karten zu prüfen oder zu ändern.')}</p>
    <div class="table-wrap"><table><thead><tr><th>${t('Round','Runde')}</th>${order.map(p=>'<th>'+name(p)+'</th>').join('')}</tr></thead><tbody>${rows}</tbody>
    <tfoot><tr><td>${t('Total','Gesamt')}</td>${order.map(p=>'<td>'+totals[p.id]+'</td>').join('')}</tr></tfoot></table></div>`:
    `<p>${t('Finished rounds for '+modeName()+' will appear here.','Hier erscheinen die abgeschlossenen Runden für '+modeName()+'.')}</p>`,!!rows);
}
function startEdit(index) {
  const g=game();
  if(g.edit)return;
  expanded=false;
  const hands=clone(g.rounds[index]);
  for(const p of g.players)if(!hands[p.id])hands[p.id]={...Scores.empty(),saved:true};
  g.edit={index,hands,previous:g.active};
  g.active=g.players[0].id;
  modal.close();render();
}
function editPlayers(add=false) {
  const g=game();
  const players=clone(g.players);
  const choices=[...animalNames.keys()];
  const animalLabel=id=>animalNames.has(id)?t(...animalNames.get(id)):t('Original icon','Bisheriges Symbol');
  const iconButton=id=>`${avatar(id)}<span class="avatar-pencil">${icon('edit',11)}</span>`;
  let nextId=Math.max(...players.map(p=>p.id))+1;
  function pushPlayer(){
    const available=choices.find(i=>!players.some(p=>p.avatar===i));
    players.push({id:nextId++,name:'',avatar:available});
  }
  if(add&&players.length<18)pushPlayer();
  const sync=()=>modal.querySelectorAll('.player-edit input').forEach((el,i)=>players[i].name=el.value.trim());
  const paint=focus=>{
    const rows=players.map((p,i)=>{
      const label=t('Player ','Spieler ')+(i+1);
      return `<div class="player-edit">
        <button type="button" class="choose-avatar" data-choose="${i}" aria-expanded="false">${iconButton(p.avatar)}</button>
        <input autocomplete="off" aria-label="${label}" placeholder="${label}" value="${esc(p.name)}" maxlength="24">
        <button type="button" class="circle" data-remove="${i}" aria-label="${t('Remove ','Entfernen ')+label}" ${disabled(players.length===1)}>${icon('trash',19)}</button>
      </div>`;
    }).join('');
    const removed=g.players.filter(p=>!players.some(q=>q.id===p.id));
    const affected=removed.filter(p=>g.hands[p.id]||g.rounds.length);
    const warning=affected.length?`<p class="notice">${t('Saving removes all scores for ','Beim Speichern werden diese Punktestände gelöscht: ')}${affected.map(name).join(', ')}.</p>`:'';
    const hint=`<p class="hint">${t('Choose a player’s icon to change it.','Wähle ein Symbol, um es zu ändern.')}</p>`;
    formDialog(t('Edit players','Spieler ändern'),hint+rows+(players.length<18?`<button class="add" type="button" id="more">${icon('plus')}${t('Add player','Spieler hinzufügen')}</button>`:'')+warning,t('Save players','Speichern'),(fd,error)=>{
      sync();
      const names=players.map((p,i)=>(p.name||t('Player ','Spieler ')+(i+1)).toLocaleLowerCase());
      if(new Set(names).size!==names.length)return error(t('Use a different name for each player.','Vergib unterschiedliche Namen.'));
      g.players=players;
      if(!players.some(p=>p.id===g.active))g.active=players[0].id;
      for(const row of [g.hands,...g.rounds]){
        for(const p of removed)delete row[p.id];
        for(const h of Object.values(row))if(removed.some(p=>h.victim===p.id))h.victim=null;
      }
      modal.close();render();
    });
    let openButton=null;
    function dismissPicker(focusBack=true) {
      if(!openButton)return;
      modal.querySelector('.icon-picker')?.remove();
      openButton.setAttribute('aria-expanded','false');
      openButton.removeAttribute('aria-controls');
      if(focusBack)openButton.focus({preventScroll:true});
      openButton=null;
    }
    modal.querySelectorAll('[data-choose]').forEach(btn=>{
      const p=players[Number(btn.dataset.choose)];
      const row=btn.closest('.player-edit'),input=row.querySelector('input');
      const playerName=()=>input.value.trim()||input.placeholder;
      const labelIcon=()=>{
        btn.title=t('Choose icon for ','Symbol wählen für ')+playerName()+' · '+animalLabel(p.avatar);
        btn.setAttribute('aria-label',btn.title);
      };
      labelIcon();
      input.oninput=labelIcon;
      btn.onclick=()=>{
        const same=btn===openButton;
        dismissPicker(false);
        if(same)return;
        openButton=btn;
        btn.setAttribute('aria-expanded','true');
        btn.setAttribute('aria-controls','icon-picker');
        const picker=document.createElement('div');
        picker.className='icon-picker';
        picker.id='icon-picker';
        picker.setAttribute('role','group');
        picker.setAttribute('aria-label',btn.title);
        const ids=choices.includes(p.avatar)?choices:[...choices,p.avatar];
        picker.innerHTML=ids.map(id=>`<button type="button" data-animal="${id}" title="${animalLabel(id)}" aria-label="${animalLabel(id)}" ${pressed(id===p.avatar)}>${avatar(id)}</button>`).join('');
        picker.querySelectorAll('[data-animal]').forEach(option=>option.onclick=()=>{
          p.avatar=Number(option.dataset.animal);
          btn.innerHTML=iconButton(p.avatar);
          labelIcon();
          dismissPicker();
          btn.scrollIntoView({block:'nearest'});
        });
        row.after(picker);
        picker.querySelector('[aria-pressed=true]').focus({preventScroll:true});
        picker.scrollIntoView({block:'nearest'});
      };
    });
    modal.querySelector('form').onkeydown=e=>{
      if(e.key==='Escape'&&openButton){e.preventDefault();dismissPicker();}
    };
    modal.querySelectorAll('[data-remove]').forEach(btn=>btn.onclick=()=>{sync();players.splice(Number(btn.dataset.remove),1);paint(-1);});
    const more=modal.querySelector('#more');
    if(more)more.onclick=()=>{sync();pushPlayer();paint(players.length-1);};
    if(focus>=0)modal.querySelectorAll('.player-edit input')[focus]?.select();
  };

  paint(add?players.length-1:phone()?-1:0);
}
function settings(isNew=false) {
  const g=game(),locked=!isNew&&(g.rounds.length||Object.keys(g.hands).length);
  const target=`<label class="field">${t('Target score','Zielpunktzahl')}<input type="number" name="target" min="1" max="9999" step="1" required value="${g.target}" inputmode="numeric"></label>`;
  const lang=`<label class="field">${t('Language','Sprache')}<select name="lang"><option value="en" ${state.lang==='en'?'selected':''}>English</option><option value="de" ${state.lang==='de'?'selected':''}>Deutsch</option></select></label>`;
  const optional=fies()?`<label class="check"><input name="mega" type="checkbox" ${g.mega?'checked':''} ${disabled(locked)}>Mega Fies</label>
    <p class="small">${t('Allow negative scores, penalties after a bust, and a −15 option instead of the Flip 7 bonus.','Minuspunkte, Maluskarten nach dem Verzocken und −15 als Alternative zum Flip-7-Bonus erlauben.')}${locked?t(' Change this when starting a new game.',' Änderbar bei einem neuen Spiel.'):''}</p>`:'';
  const resetMsg=t('Reset '+modeName()+' scores and round history? The other mode stays as it is.','Punkte und Verlauf für '+modeName()+' zurücksetzen? Der andere Modus bleibt erhalten.');
  const config=isNew?`<p>${resetMsg}</p><label class="check"><input name="keep" type="checkbox" checked>${t('Keep these players','Spieler übernehmen')}</label>`:
    `<p class="small">${t('Each mode saves a separate game in this browser.','Jeder Modus speichert ein eigenes Spiel in diesem Browser.')}</p>${lang}`;
  const install=!isNew&&phone()&&hosted?`
    ${installed()?'':`<details class="install"><summary>${t('Add to home screen','Zum Home-Bildschirm hinzufügen')}</summary>
    <p><b>iPhone</b> · Safari → ${t('Share → Add to Home Screen. Turn on Open as Web App, then tap Add.','Teilen → Zum Home-Bildschirm. Aktiviere „Als Web-App öffnen“ und tippe auf „Hinzufügen“.')}</p>
    <p><b>Android</b> · Chrome → ⋮ → ${t('Add to Home screen or Install app.','Zum Startbildschirm hinzufügen oder App installieren.')}</p>
    <p>${t('Games stay on this device. Start a game from the home screen to keep it there.','Spielstände bleiben auf diesem Gerät. Starte das Spiel vom Home-Bildschirm, um es dort zu speichern.')}</p></details>`}
    <p class="offline" id="offline-note" ${offlineReady?'':'hidden'}>${icon('check',16)}${t('Ready for offline play','Offline spielbar')}</p>`:'';
  formDialog(isNew?playLabel():t('Settings','Einstellungen'),config+target+optional+install,isNew?t('Start game','Spiel starten'):t('Save settings','Speichern'),fd=>{
    const goal=Number(fd.get('target'));
    const mega=locked?g.mega:fd.has('mega');
    if(isNew)state[state.mode]=Scores.create(fd.has('keep')?clone(g.players):defaultPlayers(),goal,mega);
    else {g.target=goal;g.mega=mega;state.lang=fd.get('lang');}
    modal.close();render();
    if(isNew&&!fd.has('keep'))editPlayers();
  });
}
function rules() {
  const src=fies()?'https://www.kosmos.de/cdn/shop/files/4002051687595_Flip7_Voll_20fies_Manual_web.pdf?v=17891228077105077972':'https://cdn.svc.asmodee.net/production-asmodeeca/uploads/2025/12/FLIP_7-RULES.pdf';
  const classic=t(`<p>Add the number cards. Apply ×2 to that sum, then add +2 through +10 as shown. A 0 counts toward seven. A hand with only modifiers can still score.</p>
    <h3>Actions at the table</h3><p><b>Second Chance</b> discards one duplicate with the protection card. <b>Freeze</b> banks the hand. <b>Flip Three</b> requires up to three more draws. Stop at a bust or Flip 7.</p>`,
    `<p>Addiere die Zahlenkarten. Verdopple bei ×2 die Summe und addiere erst danach die Bonuskarten. Die 0 zählt für Flip 7. Auch Bonuskarten allein bringen Punkte.</p>
    <h3>Aktionen am Tisch</h3><p><b>Second Chance</b> kannst du mit einer doppelten Zahl ablegen. <b>Freeze</b> sichert die Hand. Bei <b>Flip Three</b> ziehst du drei Karten, bis du dich verzockst oder Flip 7 erreichst.</p>`);
  const variant=t(`<p>Apply ÷2 to the number sum and round down, then subtract penalties. Stop at zero before awarding the Flip 7 bonus.</p>
    <p><b>0</b> wipes out your points unless you make a Flip 7. Use the regular <b>7</b> for either kind of 7 in your final hand. <b>Lucky 13</b> and a normal 13 count as two cards worth 26 together.</p>
    <h3>Actions at the table</h3><p><b>Switch</b> swaps two cards, <b>Steal</b> takes one, and <b>Burn</b> discards one. <b>Flip Four</b> forces up to four draws. <b>Just 1 More &amp; Freeze</b> gives one card, then stops the player. Stopped players can still be targeted.</p>
    <p><b>Mega Fies</b> is optional. Penalties can score below zero, even after a bust. Choose to take 15 or deduct 15 from someone else for a Flip 7.</p>`,
    `<p>Halbiere bei ÷2 die Summe der Zahlenkarten und runde ab. Ziehe dann die Maluskarten ab. Das Minimum vor dem Flip-7-Bonus ist null.</p>
    <p><b>0</b> setzt den Wert ohne Flip 7 auf null. Wähle für beide Arten von Sieben am Rundenende die normale <b>7</b>. <b>Lucky 13</b> und eine weitere 13 zählen als zwei Karten mit zusammen 26 Punkten.</p>
    <h3>Aktionen am Tisch</h3><p><b>Switch</b> tauscht zwei Karten, <b>Steal</b> stiehlt eine und <b>Burn</b> entfernt eine. <b>Flip Four</b> erzwingt bis zu vier Karten. <b>Just 1 More &amp; Freeze</b> lässt dich nach einer weiteren Karte aussteigen. Ausgestiegene können weiterhin betroffen sein.</p>
    <p><b>Mega Fies</b> ist optional. Maluskarten können auch nach dem Verzocken zu Minuspunkten führen. Bei Flip 7 kannst du auf 15 Punkte verzichten und jemand anderem 15 abziehen.</p>`);
  const how=t('Select a player and tap their final cards. Tap again to remove a card. Save the scoring hands and skip anyone who busted. Finish round lets you review all entries, including drafts. Empty hands score zero.','Wähle eine Person und ihre Karten nach allen Aktionen. Erneutes Tippen entfernt eine Karte. Speichere die Hände mit Punkten. Wer sich verzockt hat, wird übersprungen. Prüfe vor dem Rundenende auch offene Hände. Leere Hände zählen null Punkte.');
  const bonus=t('Seven number cards end the round and earn 15 extra points. Modifiers do not count toward seven. The highest total wins once someone reaches the target. Play another round to break a tie.','Sieben Zahlenkarten beenden die Runde und bringen 15 Extrapunkte. Zusatzkarten zählen nicht mit. Sobald jemand das Ziel erreicht, gewinnt der höchste Gesamtwert. Bei Gleichstand spielt ihr weiter.');
  dialog('Flip 7 · '+modeName(),`<div class="instruct"><p>${how}</p><h3>${t('Scoring','Wertung')}</h3><p>${bonus}</p>${fies()?variant:classic}
  <a href="${src}" target="_blank" rel="noopener noreferrer">${icon('rules',18)}${t('Official rules (PDF)','Offizielle Regeln (PDF)')}</a>
  <p class="small">${t('Independent scorekeeper for the physical card game.','Unabhängiger Punktezähler für das Kartenspiel.')}</p></div>`);
}
const actions={
  scores:showScores,
  expand:()=>{expanded=!expanded;render();},
  close:()=>modal.close(),settings:()=>settings(),new:()=>settings(true),players:()=>editPlayers(),add:()=>editPlayers(true),
  history:showHistory,rules,review,save:()=>saveHand(curr()),
  'cancel-edit':()=>{game().active=game().edit.previous;game().edit=null;render();},
  clear:()=>{
    game().entry=curr().type;
    if(draft){update(Scores.empty(game().entry));return;}
    if(game().edit) working()[game().active]={...Scores.empty(game().entry),saved:true};
    else delete working()[game().active];
    render();
  }
};
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button||button.disabled)return;
  const d=button.dataset;
  if(d.action)actions[d.action]?.();
  else if(d.mode)changeMode(d.mode);
  else if(d.player)selectPlayer(Number(d.player));
  else if(d.num)chooseNum(isNaN(Number(d.num))?d.num:Number(d.num));
  else if(d.mod)toggleMod(d.mod==='scale'?d.mod:Number(d.mod));
  else if(d.entry) {
    const h=curr();
    if(h.type!==d.entry){
      h.type=d.entry;h.bust=false;h.victim=null;
      game().entry=d.entry;
      update(h);
    }
    if(d.entry==='points')focusPoints();
  } else if(d.key){
    const val=curr().points,k=d.key;
    enterPoints(k==='back'?val.slice(0,-1):k==='C'?'':k==='±'?(val.startsWith('-')?val.slice(1):'-'+val):val+k);
  } else if(d.round)startEdit(Number(d.round));
});
modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
});
app.addEventListener('input',e=>{if(e.target.id==='points')enterPoints(e.target.value);});
app.addEventListener('change',e=>{
  if(e.target.id==='victim'){
    const h=curr();h.victim=e.target.value?Number(e.target.value):null;update(h);
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&draft&&!modal.open){showScores();return;}
  if(e.key==='Escape'&&expanded&&!modal.open){actions.expand();return;}
  if(modal.open||e.altKey||e.ctrlKey||e.metaKey||!app.querySelector('.hand'))return;
  if(e.key==='Enter'&&(e.target.id==='points'||e.target===document.body)){
    e.preventDefault();if(!e.repeat)saveHand(curr());
  } else if(e.target===document.body&&curr().type==='points'&&/^\d$/.test(e.key)){
    e.preventDefault();enterPoints(curr().points+e.key);
  }
});
restoreScreen();
})();
