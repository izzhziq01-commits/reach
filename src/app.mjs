import { eras, talk } from './archive.mjs';
import { copy } from './locale.mjs';
import { createSession, fictionalNumber, measureAction, tap, backspace } from './session.mjs';
import { arm, silence, feedback, soundscape, pauseSound, transmissionSound, closingSound, physicalSound } from './audio.mjs';
import { dialLimit } from './hardware-view.mjs';
import { renderView, advanceCue } from './views.mjs';
import { retryImages } from './image-retry.mjs';
import { syncIntentionWave } from './intention-wave.mjs';
import { initGallery, captureGallery, restoreGallery } from './gallery.mjs';
import { escape, intentFields } from './devices.mjs';
import { dashThreshold, morseWord, pulseSymbol, pageNumber } from './early-devices.mjs';
import { callNames, day, eventNames, formatDuration, nextPostalStop, postalDay, postalRoute, scenarioFor } from './journey.mjs';
import { createTransmission, morsePulses, transmissionFor } from './transmission.mjs';
import { currentSetup } from './physical-scenes.mjs';
import { createManipulation } from './manipulation.mjs';
import { letterPrompt } from './physical-view.mjs';
import { refusal, restartChapter, stepBack } from './recovery.mjs';
import { paintTransmission } from './transmission-art.mjs';
import { calendarAt, createTraveler } from './travel.mjs';
import { configureMusic, musicScene, musicResolve, musicHidden } from './soundtrack.mjs';

const root = document.querySelector('#app');
let s = createSession();
const preferences = { language: 'en', sound: true, music: true, musicLevel: .6 };
let lastAction = null;
let drag;
let sourceView;
let speech;
let suppressDigitClick = false;
let morsePress, holdPointer, dispatch;
let spaceDown = false;
let enterTravel = false;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const preloaded = new Map();
let lastTravelPair = '';

try {
  preferences.language = localStorage.getItem('disconnected-language') === 'ko' ? 'ko' : 'en';
  preferences.sound = localStorage.getItem('disconnected-sound') !== 'off';
  preferences.music = localStorage.getItem('disconnected-music') !== 'off';
  const storedLevel = Number(localStorage.getItem('disconnected-music-level'));
  if (localStorage.getItem('disconnected-music-level') !== null && Number.isFinite(storedLevel)) preferences.musicLevel = Math.min(1,Math.max(0,storedLevel/100));
} catch {}
configureMusic({ enabled: preferences.sound && preferences.music, level: preferences.musicLevel });

const t = (en,ko) => {
  const korean=preferences.language==='ko';
  return (korean?ko:en).replace(korean?/보낸이|민지/g:/\b(?:Visitor|Minji)\b/g,
    token=>s.profile[token==='Visitor'||token==='보낸이'?'sender':'recipient'] || token);
};
const htmlT = (en,ko)=>escape(t(en,ko));
const tr = id => t(...copy[id]);
const state = () => s.chapters[s.index];
const current = () => eras[s.index];

const manipulation = createManipulation(root,{
  configured:()=>s.view==='chapter' ? currentSetup(current().year,state()) : undefined,
  ready:()=>!traveler.active() && !traveler.held() && !dispatch && !state().busy && !state().booting,
  complete:completeSetup,
  refuse(step,reason) {
    const live = root.querySelector('[data-work-status]');
    const bench=live?.closest('.workshop')?.querySelector('[data-workbench]');
    if (bench) {
      bench.dataset.attempts=Number(bench.dataset.attempts || 0)+1;
      bench.setAttribute('data-demonstrate','');
    }
    if (live) live.textContent=t(...refusal(step,reason));
    feedback('nudge',preferences.sound);
  }
});

function completeSetup(step) {
  const chapter=state();
  const year=current().year;
  if (currentSetup(year,chapter)!==step) return;
  record();
  if (step.sound==='dialtone') silenceAll();
  if (!step.send) physicalSound(step.sound,preferences.sound);
  if (step.requiresDraft && !chapter.draft.trim()) return;
  if (step.boot) {
    chapter.booting = true;
    render();
    setTimeout(()=>{
      chapter.booting = false;
      finishSetup(chapter,year,step);
    },step.boot);
  } else finishSetup(chapter,year,step);
}

function finishSetup(chapter,year,step) {
  chapter.physical+=1;
  chapter.justDone=step.id;
  chapter.opened=!currentSetup(year,chapter);
  if (step.stage!==undefined) chapter.stage=step.stage;
  if (step.id==='post') chapter.stage=5;
  if (year===2100) chapter.person ||= '0'; // the recipient is already known from the start of the journey
  if (state()!==chapter || s.view!=='chapter') return;
  if (step.send) {
    send(step.send);
    physicalSound(step.sound,preferences.sound);
    return;
  }
  render();
  focusStep();
}

// Keyboard focus follows the visitor to whatever the current step needs.
function focusStep() {
  const draft=root.querySelector('.letter-compose #draft');
  if (draft && !draft.value.trim()) draft.focus({preventScroll:true});
  else (root.querySelector('[data-grip]:not(:disabled)') || root.querySelector('[data-morse-key], .device-panel .primary:not(:disabled)'))?.focus({preventScroll:true});
}

const hues = ['#8bacc1','#ce653f','#f1a38f','#8ab6b4','#53a49d','#ea754e','#ebca94','#d9c4a3'];
function preload(index) {
  if (!eras[index] || preloaded.has(index)) return;
  const image=new Image();
  image.src='./media/'+eras[index].image+'.jpg';
  preloaded.set(index,image);
}
function renderTravel(trip,phase,amount) {
  const overlay = root.querySelector('[data-travel]');
  const traveling = phase === 'transitioning';
  if (preferences.sound && traveling && amount > .35) musicScene(trip.ending ? 'ending' : trip.to, 'travel');
  const progress = traveling ? amount : 0;
  const intensity = traveling ? Math.pow(1 - amount,.65) : amount;
  const position = trip.from + (trip.to - trip.from) * progress;
  overlay.hidden = false;
  overlay.dataset.phase = phase;
  overlay.dataset.position = position.toFixed(3);
  overlay.style.setProperty('--fraction',progress);
  overlay.style.setProperty('--wipe',`${(1-progress)*115}%`);
  overlay.style.setProperty('--intensity',intensity);
  overlay.style.setProperty('--scene-color',hues[trip.from]);
  const pair = `${trip.from}/${trip.to}/${trip.ending}`;
  if (lastTravelPair !== pair) {
    overlay.querySelector('[data-travel-current]').src = './media/'+eras[trip.from].image+'.jpg';
    overlay.querySelector('[data-travel-next]').src = './media/'+(trip.ending?eras[0].image:eras[trip.to].image)+'.jpg';
    lastTravelPair = pair;
  }
  overlay.querySelector('[data-travel-year]').textContent = calendarAt(eras,position);
  overlay.querySelector('[data-travel-era]').textContent = t(...eras[Math.round(position)].title);
  overlay.querySelector('[data-travel-state]').textContent = traveling ?
    trip.ending ? t('Delivery comparison','전달 시간 비교') :
    eras[trip.to].future && !eras[trip.from].future ? t('Into the speculative future','가상의 미래로') : t('In transit','이동 중') :
    phase === 'reversing' ? t('Charge released','충전 해제') : t('Charging','충전 중');
  soundscape(position,intensity * 2,intensity,preferences.sound);
}

const traveler = createTraveler({
  paint: renderTravel,
  clear() {
    root.classList.remove('in-transit');
    root.querySelector('[data-travel]').hidden = true;
    sceneSound();
  },
  land(trip) {
    // A trip started by automatic progression or the Continue button needs no held key.
    if (autoRelease) { autoRelease=false; queueMicrotask(()=>traveler.release()); }
    if (trip.ending) {
      navigate('ending');
      if (preferences.sound && !document.hidden) {
        closingSound();
      }
    } else {
      go(trip.to);
      if (!document.hidden) feedback('arrival',preferences.sound);
    }
  }
});

function startTravel() {
  if (s.view!=='chapter' || state().busy || state().booting || dispatch || drag || manipulation.active() || morsePress || root.querySelector('dialog[open]')) return false;
  const ending = s.index === eras.length - 1;
  // The journey moves on after the message is delivered; the signal line is the one deliberate way to jump.
  if (!state().completed) return false;
  if (preferences.sound) void arm();
  if (!traveler.press({from:s.index,to:Math.min(s.index+1,eras.length-1),ending})) return false;
  root.classList.add('in-transit');
  lastAction = null;
  return true;
}

// Automatic progression: once a delivery is shown, the next era (or the comparison) follows after a readable pause.
// It freezes while the menu or a dialog is open or the tab is hidden, and can be paused.
const AUTO_MS = 9000;
const auto = { index:-1, remaining:AUTO_MS, last:0, timer:undefined };
let autoRelease = false;
function autoBlocked() {
  return document.hidden || dispatch || traveler.active() || manipulation.active() ||
    root.querySelector('dialog[open]') || root.querySelector('#exhibit-menu:popover-open');
}
function syncAuto() {
  const eligible = s.view==='chapter' && s.exhibitEntered && state().completed;
  if (!eligible) { clearInterval(auto.timer); auto.timer=undefined; auto.index=-1; return; }
  if (auto.index!==s.index) { auto.index=s.index; auto.remaining=AUTO_MS; }
  auto.last=performance.now();
  if (auto.timer===undefined) auto.timer=setInterval(tickAuto,200);
  paintAuto();
}
function paintAuto() {
  const cue=root.querySelector('[data-auto]');
  if (!cue) return;
  cue.style.setProperty('--auto',String(1-auto.remaining/AUTO_MS));
  const count=cue.querySelector('[data-auto-count]');
  if (count) count.textContent=String(Math.max(1,Math.ceil(auto.remaining/1000)));
}
function tickAuto() {
  const now=performance.now(), elapsed=now-auto.last;
  auto.last=now;
  if (s.autoPaused || autoBlocked()) return;
  auto.remaining-=elapsed;
  paintAuto();
  if (auto.remaining<=0) advance();
}
// Deliberately browsing the photographs pauses a running countdown; the cue turns into a Continue button.
// Only the cue is replaced, so the gallery keeps its scroll position, focus and any drag in progress.
function pauseForGallery() {
  if (s.view!=='chapter' || s.autoPaused || auto.timer===undefined || !state().completed) return;
  s.autoPaused = true;
  const cue = root.querySelector('[data-auto]');
  if (cue) cue.outerHTML = advanceCue(s,htmlT);
}
initGallery(root,{ onInteract: pauseForGallery });
function advance() {
  clearInterval(auto.timer); auto.timer=undefined; auto.index=-1;
  if (s.replay) return endReplay();
  autoRelease=true;
  if (!startTravel()) autoRelease=false;
}
// Replay from the comparison: the chosen era starts fresh, and an unfinished replay restores the earlier result.
function startReplay(index) {
  const fresh=createSession().chapters[index];
  s.replay={index,saved:structuredClone(s.chapters[index])};
  s.chapters[index]=fresh;
  go(index);
}
function endReplay() {
  const replay=s.replay;
  if (replay && !s.chapters[replay.index].completed) s.chapters[replay.index]=replay.saved;
  s.replay=null;
  navigate('ending');
}

function sceneSound() {
  if (s.view==='chapter' && preferences.sound && !document.hidden) soundscape(s.index);
  else pauseSound();
  updateMusic();
}

// The soundtrack follows the visitor: landing motif, the current era's arrangement, or the resolved ending.
// It sits lower while a device is being operated.
function updateMusic() {
  if (!preferences.sound) return;
  if (s.view === 'chapter') {
    const ch = state();
    const mood = traveler.active() ? 'travel' : !s.exhibitEntered ? 'intro' : ch.completed ? 'result' : 'interact';
    if (traveler.active()) return musicScene(undefined, mood); // the crossing itself chooses when to crossfade
    return musicScene(s.index, mood);
  }
  if (s.view === 'ending') return musicScene('ending', 'ending');
  if (['home','onboarding'].includes(s.view)) return musicScene('landing', 'landing');
}

function finishProfile() {
  s.profile.sender=s.profile.sender.trim()||t('Ren','하루');
  s.profile.recipient=s.profile.recipient.trim()||t('Sol','솔');
  go(0);
}

// An era's introduction is a screen of its own: the page cannot scroll until the visitor enters the exhibit.
const introducing = () => s.view==='chapter' && !s.exhibitEntered;

function render(focus = false) {
  manipulation.cancel();
  const active = document.activeElement;
  const action = active?.dataset?.action;
  const value = active?.dataset?.value;
  const field = active?.dataset?.field;
  const lever = active?.hasAttribute?.('data-morse-key');
  const scroll = document.querySelector('.timeline')?.scrollLeft || 0;
  const galleryState = captureGallery(root);
  lastTravelPair='';
  root.innerHTML = renderView(s,preferences,htmlT,id=>escape(tr(id)));
  document.documentElement.toggleAttribute('data-introduction',introducing());
  const galleryFocused = restoreGallery(root,galleryState);
  syncAuto();
  syncIntentionWave(root,state());
  updateMusic();
  if (s.view==='chapter') for (const offset of [-1,0,1,2]) preload(s.index+offset);
  sceneSound();
  document.documentElement.lang = preferences.language;
  document.title = 'REACH. — '+tr('title');
  for (const meta of document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]')) {
    meta.content = tr('description');
  }
  for (const meta of document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]')) {
    meta.content = document.title;
  }
  document.querySelector('meta[property="og:locale"]').content = preferences.language==='ko' ? 'ko_KR' : 'en_US';
  document.querySelector('meta[property="og:locale:alternate"]').content = preferences.language==='ko' ? 'en_US' : 'ko_KR';
  document.querySelector('.skip').textContent = t('Skip to exhibition','전시 본문으로 건너뛰기');
  document.querySelector('.timeline').scrollLeft = scroll;
  if (focus) {
    window.scrollTo(0,0);
    const focusTarget=s.view==='onboarding'?(root.querySelector('[data-profile]')||root.querySelector('#main')):root.querySelector('#main');
    focusTarget.focus({preventScroll:true});
  } else if (!galleryFocused) {
    const matching = [...root.querySelectorAll('[data-action], [data-field]')].find(element =>
      (action && element.dataset.action === action && element.dataset.value === value) ||
      (field && element.dataset.field === field));
    if (active?.closest('#exhibit-menu')) root.querySelector('.exhibit-menu-trigger')?.focus({preventScroll:true});
    else if (lever) (root.querySelector('[data-morse-key]') || root.querySelector('.tape-send'))?.focus({preventScroll:true});
    else if (matching && !matching.disabled) matching.focus({ preventScroll: true });
    else if (active?.closest('#main')) {
      const replacement = root.querySelector('.device-panel .primary:not(:disabled), .device-panel summary');
      replacement?.focus({preventScroll: true});
    }
  }
}

function record() {
  if (state().busy) return;
  const now = performance.now();
  measureAction(state(),now,lastAction);
  lastAction = now;
}

function silenceAll() {
  silence();
  if (speech) {
    window.speechSynthesis.cancel();
    speech = undefined;
  }
}

function speakInvitation(message) {
  if (!preferences.sound || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  const lang = t('en','ko');
  const voice = window.speechSynthesis.getVoices().find(v=>v.localService && v.lang.startsWith(lang));
  if (!voice) return;
  silenceAll();
  speech = new SpeechSynthesisUtterance(message);
  speech.voice = voice;
  speech.volume = 0.42;
  window.speechSynthesis.speak(speech);
}

function navigate(view) {
  morsePress=undefined;
  silenceAll();
  lastAction = null;
  drag = undefined;
  s.view = view;
  render(true);
}

function go(index) {
  s.index = index;
  const chapter=state();
  // An era that was already entered, or a visitor who skips introductions, opens at the device.
  s.exhibitEntered = Boolean(s.skipIntros || chapter.entered);
  if (s.exhibitEntered) chapter.entered = true;
  // Coming back to a finished era must not start counting the visitor out of it again.
  s.autoPaused = chapter.completed;
  if (!chapter.visited && index>0 && s.message) {
    if (current().year===2000 && s.message.length>160) chapter.longMessage=s.message;
    else { chapter.draft=s.message; chapter.sample=s.sample; }
  }
  chapter.visited = true;
  navigate('chapter');
}

const rotateToStop = dialLimit;

function returnDial(wheel, angle) {
  if (wheel && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    wheel.animate([{transform:`rotate(${angle}deg)`},{transform:'rotate(0deg)'}],{duration:Math.round(120+angle*1.85),easing:'cubic-bezier(.2,.57,.46,1)'});
  }
}

function dialDigit(value, returnAngle = rotateToStop(value)) {
  const ch = state();
  if (s.view !== 'chapter' || !ch.opened || current().year !== 1985 || ch.stage !== 1 || ch.completed || ch.busy || ch.digits.length >= 7) return;
  record();
  // Only the next correct digit is kept, so a slip never has to be undone.
  if (value!==fictionalNumber[ch.digits.length]) {
    ch.signal='digit:'+value;
    feedback('nudge',preferences.sound);
    render();
    return returnDial(root.querySelector('[data-dial]'),returnAngle);
  }
  ch.dialStarted ||= performance.now();
  ch.digits += value;
  ch.signal = '';
  feedback('dial',preferences.sound,value);
  render();
  returnDial(root.querySelector('[data-dial]'),returnAngle);
}

const transit=.21;
const arrival=.76;

const transmission=createTransmission({
  sample(progress) {
    const {overlay,spec,payload,scenario,postal}=dispatch;
    const movement=Math.min(1,progress/arrival);
    const elapsed=Math.floor(scenario.seconds*movement);
    const stop=postal?nextPostalStop(elapsed):null;
    const phase=progress>=arrival?2:progress>=transit?1:0;
    const names=scenario.live?callNames:eventNames;
    if (overlay.dataset.phase!==String(phase)) {
      overlay.dataset.phase=phase;
      overlay.querySelector('[data-dispatch-phase]').textContent=t(...names[phase]);
      overlay.querySelector('[data-dispatch-note]').textContent=t(...spec.phases[phase]);
      overlay.querySelector('[data-handset-send]').textContent=phase?t('Sent','전송됨'):t('Sending…','발신 중…');
      overlay.querySelector('[data-handset-receiver]').textContent=phase===2?t('1 message','문자 1개'):'';
      overlay.querySelector('.receiver-caption').classList.toggle('visible',phase===2);
      if (!postal) [...overlay.querySelectorAll('[data-journey-event]')].forEach((event,i)=>event.hidden=i>phase);
    }
    if (postal && dispatch.stop!==stop) {
      dispatch.stop=stop;
      overlay.dataset.postalStop=stop;
      overlay.querySelector('[data-dispatch-note]').textContent=t(...postalRoute.stops[stop].title);
      [...overlay.querySelectorAll('[data-journey-event]')].forEach((event,i)=>{
        event.hidden=i>stop;
        if(i===stop) event.setAttribute('aria-current','step');
        else event.removeAttribute('aria-current');
      });
    }
    if (elapsed!==dispatch.elapsed) {
      dispatch.elapsed=elapsed;
      overlay.querySelector('[data-dispatch-clock]').textContent=postal?postalDay(Math.floor(elapsed/day),preferences.language):elapsed||!scenario.seconds?formatDuration(elapsed,preferences.language):t('0s','0초');
    }
    overlay.dataset.progress=progress.toFixed(3);
    overlay.style.setProperty('--signal',movement);
    overlay.style.setProperty('--daylight',spec.kind==='postal'?Math.sin(Math.PI*movement):0);
    const frame=reducedMotion.matches?(postal?postalRoute.stops[stop].day*day/scenario.seconds:[0,.48,1][phase]):movement;
    paintTransmission(overlay.querySelector('canvas'),spec.kind,frame,spec.kind==='rotary'?dispatch.chapter.digits:payload);
  },
  cue(phase) {
    transmissionSound(dispatch.spec.kind,phase,preferences.sound);
  },
  finish(skipped) {
    const {chapter}=dispatch;
    chapter.busy=null;
    chapter.completed=true;
    dispatch=undefined;
    if (skipped) silenceAll();
    lastAction=null;
    render(true);
    // A short resolution of the motif marks a successful delivery.
    if (preferences.sound && !document.hidden) musicResolve();
  }
});

function beginDispatch(method) {
  const chapter=state();
  const spec=transmissionFor(current().year,method);
  const scenario=scenarioFor(current().year,method);
  const payload=method==='telegram'?'MEET':chapter.sent;
  chapter.delivery=scenario;
  silenceAll();
  chapter.busy=spec.phases[0];
  render();
  const overlay=root.querySelector('[data-transmission]');
  const write=(name,value)=>{ overlay.querySelector(`[data-dispatch-${name}]`).textContent=value; };
  overlay.dataset.kind=spec.kind;
  overlay.querySelector('[data-dispatch-backdrop]').src='./media/'+spec.art+'.jpg';
  write('year',current().year);
  write('title',t(...spec.title));
  write('payload',payload);
  write('from',s.profile.sender);
  write('to',s.profile.recipient);
  const postal=spec.kind==='postal';
  const names=postal?postalRoute.stops.map(stop=>stop.title):scenario.live?callNames:eventNames;
  if (postal) write('route',t(...postalRoute.from)+' → '+t(...postalRoute.to)+' · '+t('Via Halifax','핼리팩스 경유'));
  for (const [i,event] of [...overlay.querySelectorAll('[data-journey-event]')].entries()) {
    event.querySelector('span').textContent=names[i]?t(...names[i]):'';
    event.querySelector('time').textContent=postal?postalDay(postalRoute.stops[i].day,preferences.language):i===2?formatDuration(scenario.seconds,preferences.language):'';
    event.hidden=i!==0;
  }
  overlay.hidden=false;
  for (const element of root.children) if (element!==overlay) element.inert=true;
  overlay.querySelector('[data-dispatch-skip]').focus({preventScroll:true});
  const cues=[[0,0],[transit,1],[arrival,2]];
  if (spec.kind==='morse') cues.push(...morsePulses.map(([offset,mark])=>[offset*arrival,mark]));
  cues.sort((a,b)=>a[0]-b[0]);
  dispatch={overlay,spec,chapter,scenario,payload,postal};
  transmission.play(spec,cues);
}

function send(method) {
  const ch=state();
  if (!ch.opened || ch.booting || dispatch || ch.delivery) return;
  if (method==='call' && ch.digits!==fictionalNumber) {
    ch.signal='wrong';
    return render();
  }
  if (method==='post' && (ch.stage!==5 || !ch.draft.trim())) return;
  if (method==='telegram' && ch.morse.join(' ')!==morseWord.join(' ')) return;
  if (['sms','im','text','group','spatial','assisted','intent'].includes(method) && !ch.draft.trim()) return;
  ch.sent=method==='telegram'?'MEET':ch.draft.trim()||s.message||t(...talk);
  if (method==='post' && !s.originalLetter) { s.originalLetter=ch.sent; s.letterSample=ch.sample; }
  if (method!=='telegram' && !(method==='sms' && ch.longMessage)) { s.message=ch.sent; s.sample=ch.sample; }
  ch.method=method;
  if (method==='call') ch.dialSeconds=Math.round((performance.now()-(ch.dialStarted||performance.now()))/1000);
  ch.signal='';
  ch.pending=null;
  beginDispatch(method);
}

// Wording the exhibit wrote keeps its language pair, so it can follow the language switch. Anything the visitor edits is theirs.
function suggest(ch,pair) {
  if (s.message) { ch.draft=s.message; ch.sample=s.sample; }
  else { ch.draft=t(...pair); ch.sample=pair; }
}
function translateSamples() {
  for (const ch of s.chapters) if (ch.sample) { if (ch.draft) ch.draft=t(...ch.sample); if (ch.sent && ch.method!=='telegram') ch.sent=t(...ch.sample); }
  if (s.sample && s.message) s.message=t(...s.sample);
  if (s.letterSample) s.originalLetter=t(...s.letterSample);
}

const actions = {
  'morse-mark':(ch,v)=>{
    const pattern=morseWord[ch.morse.length];
    if (!pattern) return;
    if (v!==pattern[ch.marks.length]) {
      ch.signal='code';
      feedback('nudge',preferences.sound);
      return;
    }
    ch.signal='';
    ch.marks+=v;
    feedback('morse',preferences.sound,v);
    if (ch.marks===pattern) {
      ch.morse.push(pattern);
      ch.marks='';
    }
  },
  'page-key':(ch,key)=>{
    if (key==='clear') ch.digits='';
    else if (key==='erase') ch.digits=ch.digits.slice(0,-1);
    else if (ch.digits.length<7) ch.digits+=key;
    ch.signal='';
    feedback('key',preferences.sound,key);
  },
  'page-inspect':ch=>{ch.signal='pager-inspect';feedback('key',preferences.sound);},
  'page-fill':ch=>{ch.digits=pageNumber;ch.signal='';feedback('key',preferences.sound);},
  stage: (ch,v) => {
    ch.stage = Number(v);
    feedback(current().year===2000?'key':'lever',preferences.sound,v);
  },
  book: ch => { ch.book = !ch.book; },
  hang: ch => {
    ch.stage=0; ch.digits=''; ch.signal=''; ch.opened=false; ch.physical=1;
    silenceAll();
    physicalSound('receiver',preferences.sound);
  },
  erase: ch => { ch.digits = ch.digits.slice(0,-1); ch.signal = ''; },
  'clear-number': ch => { ch.digits = ''; ch.signal = ''; },
  intent: (ch,v) => { const [field,choice]=v.split(':'); if (intentFields.some(([id])=>id===field)) ch[field]=choice; },
  key: (ch,v) => { ch.sample=null; ch.keyed=true; tap(ch,v,performance.now()); feedback('key',preferences.sound,v); },
  delete: ch => { ch.sample=null; backspace(ch); },
  fill: ch => {
    if (current().year!==1850 && !ch.longMessage && s.message) { ch.draft=s.message; ch.sample=s.sample; } else suggest(ch,talk);
    ch.pending = null;
  },
  emoji: ch => { ch.sample=null; if (ch.draft.length < 159) ch.draft += ' ☺'; },
  attach: ch => { ch.attachment = ch.attachment ? '' : 'library'; },
  method: (ch,v) => { ch.choice = v; ch.justDone=''; },
  voice: ch => { ch.voice = true; speakInvitation(ch.draft.trim()||t(...talk)); },
  assist: ch => {
    if (!ch.draft) suggest(ch,talk);
    ch.assisted = true;
    feedback('scene-spatial',preferences.sound);
  },
  'intent-preview': ch => {
    if (!intentFields.every(([id])=>ch[id])) return;
    const wording = ch.act==='1' ? [
      ['Let’s spend some time together.','우리 같이 시간 보내요.'],
      ['Can we spend some time together?','같이 시간 보낼 수 있어요?'],
      ['If you’d like, we can spend some time together.','괜찮으시면 같이 시간을 보내면 좋겠어요.']
    ] : [
      talk,
      ['Can we meet sometime?','우리 언제 만날 수 있어요?'],
      ['If you’d like, we can meet sometime.','괜찮으시면 언젠가 만나면 좋겠어요.']
    ];
    if (!ch.draft) suggest(ch,wording[Number(ch.tone)]);
    ch.stage = 1;
    ch.signal = '';
  },
  'intent-cancel': ch => { ch.stage = 0; ch.signal = 'canceled'; },
  activity: ch => { ch.signal = 'activity'; },
  receipt: ch => { ch.signal = 'receipt'; }
};

function perform(action,value) {
  const ch = state();
  if (dispatch) {
    if (action === 'skip-dispatch') transmission.stop();
    return;
  }
  if (traveler.active() || manipulation.active()) return;
  if (action === 'previous' && s.view === 'chapter' && s.index > 0 && !s.replay) return go(s.index-1);
  // The signal line lets a visitor skip ahead or return to any era; a message in progress (sending) is never cut off.
  if (action === 'jump' && s.view === 'chapter' && !s.replay && !ch.busy) { const to=Number(value); if (to!==s.index && eras[to]) { silenceAll(); return go(to); } return; }
  if (action === 'advance' && s.view === 'chapter') return advance();
  if (action === 'replay-back') return endReplay();
  if (action === 'replay' && s.view === 'ending') return startReplay(Number(value));
  if (action === 'auto-pause') { s.autoPaused = true; return render(); }
  if (introducing() && (['transmit','digit'].includes(action) || Object.hasOwn(actions,action))) return;
  if (action === 'transmit') {
    if (s.view==='chapter' && !ch.busy) {
      record();
      return send(value);
    }
    return;
  }
  if (action === 'digit') return dialDigit(value);
  if (Object.hasOwn(actions,action)) {
    if (s.view !== 'chapter' || ch.busy || ch.booting || (!ch.opened && action!=='fill')) return;
    record();
    actions[action](ch,value);
    return render();
  }
  switch (action) {
    case 'sound':
      preferences.sound = !preferences.sound;
      try { localStorage.setItem('disconnected-sound',preferences.sound?'on':'off'); } catch {}
      configureMusic({ enabled: preferences.sound && preferences.music });
      if (preferences.sound) arm().then(sceneSound);
      else { silenceAll(); pauseSound(); }
      break;
    case 'music':
      preferences.music = !preferences.music;
      try { localStorage.setItem('disconnected-music',preferences.music?'on':'off'); } catch {}
      configureMusic({ enabled: preferences.sound && preferences.music });
      if (preferences.sound) arm().then(updateMusic);
      break;
    case 'language':
      preferences.language = t('ko','en');
      translateSamples();
      try { localStorage.setItem('disconnected-language',preferences.language); } catch {}
      break;
    case 'close-menu':
      root.querySelector('#exhibit-menu')?.hidePopover();
      root.querySelector('.exhibit-menu-trigger')?.focus();
      return;
    case 'skip-intros':
      s.skipIntros = true;
      // falls through: the current introduction closes as well
    case 'enter-era': {
      s.exhibitEntered = state().entered = true;
      render(true);
      root.querySelector('#era-exhibit')?.focus({preventScroll:true});
      return;
    }
    case 'home': return navigate('home');
    case 'start': return navigate('onboarding');
    case 'intros': s.skipIntros = !s.skipIntros; break;
    case 'assist-step': return root.querySelector('[data-grip]:not(:disabled)')?.click();
    case 'step-back':
      if (s.view!=='chapter' || !stepBack(current().year,ch)) return;
      lastAction=null;
      silenceAll();
      render();
      return focusStep();
    case 'restart-era':
      if (s.view!=='chapter' || ch.busy || ch.booting) return;
      s.chapters[s.index]=Object.assign(restartChapter(createSession().chapters[s.index],ch),{entered:true});
      s.autoPaused=false;
      lastAction=null;
      silenceAll();
      render(true);
      return focusStep();
    case 'to-gallery':
      pauseForGallery();
      root.querySelector('.gallery')?.scrollIntoView({behavior:reducedMotion.matches?'auto':'smooth',block:'start'});
      return root.querySelector('.gallery-track')?.focus({preventScroll:true});
    case 'to-device':
      window.scrollTo({top:0,behavior:reducedMotion.matches?'auto':'smooth'});
      return root.querySelector('#era-exhibit')?.focus({preventScroll:true});
    case 'sources': if (s.view !== 'sources') sourceView = s.view; return navigate('sources');
    case 'source-back': return navigate(sourceView || 'home');
    case 'reset-open': render(); return document.querySelector('#reset-dialog').showModal();
    case 'reset-close': return document.querySelector('#reset-dialog').close();
    case 'reset':
      s = createSession();
      sourceView = undefined;
      return navigate('home');
    default: return;
  }
  render();
}

root.addEventListener('click', e => {
  if (e.target.closest('[data-grip]') && preferences.sound) void arm();
  const target = e.target.closest('button[data-action]');
  if (!target || target.disabled) return;
  if (suppressDigitClick && target.dataset.action === 'digit') return;
  if (preferences.sound && target.dataset.action !== 'sound' && !dispatch) void arm().then(updateMusic);
  perform(target.dataset.action,target.dataset.value ?? '');
});

root.addEventListener('submit',e=>{
  if (!e.target.matches('[data-onboarding]')) return;
  e.preventDefault();
  const blank=[...e.target.querySelectorAll('[data-profile]')].find(input=>!input.value.trim());
  if (blank) return blank.focus();
  finishProfile();
});

root.addEventListener('input',e=>{
  if (e.target.matches('[data-music-level]')) {
    preferences.musicLevel = Number(e.target.value)/100;
    try { localStorage.setItem('disconnected-music-level',String(e.target.value)); } catch {}
    configureMusic({ level: preferences.musicLevel });
    return;
  }
  const profileField=e.target.dataset.profile;
  if (profileField) {
    s.profile[profileField]=Array.from(e.target.value).slice(0,40).join('');
    return;
  }
  if (e.target.dataset.field==='digits') {
    record();
    const digits=e.target.value.replace(/[^0-9]/g,'').slice(0,7);
    e.target.value=digits;
    state().digits=digits;
    const send=root.querySelector('[data-action="transmit"]');
    if (send) send.disabled=digits.length!==7;
    return;
  }

  if (e.target.dataset.field !== 'draft') return;
  const ch = state();
  record();
  ch.draft = e.target.value;
  ch.sample = null;
  ch.pending = null;
  const count = root.querySelector('#count');
  if (count) count.value = ch.draft.length + ' / ' + e.target.maxLength;
  const lcd = root.querySelector('.lcd output');
  if (lcd) lcd.textContent = ch.draft || t('Write message','메시지 작성');
  const ink = root.querySelector('[data-letter-ink]');
  if (ink) {
    ink.textContent=ch.draft;
    const fold=root.querySelector('[data-grip="fold"]');
    if (fold) {
      fold.disabled=!ch.draft.trim();
      const destination=root.querySelector('[data-drop]');
      if (destination) destination.hidden=fold.disabled;
      fold.closest('[data-workbench]').toggleAttribute('data-locked',fold.disabled);
      const instruction=root.querySelector('#work-instruction');
      if (instruction) instruction.textContent=fold.disabled ? t(...letterPrompt.title) : fold.getAttribute('aria-label');
      const hint=root.querySelector('.work-stage-hint');
      if (hint) hint.textContent=t(...(fold.disabled ? letterPrompt.hint : currentSetup(current().year,ch).hint));
    }
  }
  const physicalLCD = root.querySelector('.hardware-lcd');
  if (physicalLCD) physicalLCD.textContent = ch.draft || t('New message','새 메시지');
  for (const control of root.querySelectorAll('[data-action="transmit"], [data-action="stage"][data-value="4"], [data-action="letter-step"][data-value="1"]')) {
    control.disabled = !ch.draft.trim();
  }
});

root.addEventListener('change', e=>{
  const target = e.target;
  if (intentFields.some(([field])=>field===target.dataset.field)) {
    record();
    state()[target.dataset.field] = target.value;
    render();
  }
});
root.addEventListener('toggle', e=>{
  if (!e.target.open && !e.target.isConnected) return;
  if (e.target.matches('.alternative')) state().alt = e.target.open;
  if (e.target.matches('.morse-assist')) state().morseAssist = e.target.open;
},true);

const isEditable=target=>target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');

function startMorse(target,pointer) {
  if (morsePress || dispatch || traveler.active() || traveler.held() || !state().opened || state().morse.length===morseWord.length) return;
  if (preferences.sound) void arm();
  morsePress={target,pointer,time:performance.now()};
  target.dataset.pressed='true';
  target.style.setProperty('--dash-ms',dashThreshold+'ms');
  const pressed=morsePress;
  setTimeout(()=>{ if (morsePress===pressed) target.dataset.held='true'; },dashThreshold);
  physicalSound('contact',preferences.sound);
}

function endMorse() {
  if (!morsePress) return;
  const {time,target}=morsePress;
  morsePress=undefined;
  delete target.dataset.pressed;
  delete target.dataset.held;
  const mark=pulseSymbol(performance.now()-time);
  physicalSound('release',preferences.sound);
  perform('morse-mark',mark);
}

document.addEventListener('keydown', e => {
  const space = e.code === 'Space';
  if (e.key==='Escape' && manipulation.active()) manipulation.cancel();
  const first = space && !spaceDown && !e.repeat;
  if (space) spaceDown = true;
  if (dispatch) {
    if (e.key === 'Escape') transmission.stop();
    if (e.key === 'Tab') e.preventDefault();
    return;
  }
  if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented || document.querySelector('dialog[open]')) return;
  if (e.key==='Enter' && !e.repeat && introducing() && (e.target===document.body || e.target.id==='main')) {
    e.preventDefault();
    return perform('enter-era','');
  }
  if (e.key==='Enter' && e.target.matches?.('[data-morse-key]')) {
    e.preventDefault();
    if (!e.repeat) startMorse(e.target,null);
    return;
  }
  if (e.key==='Enter' && e.target.matches?.('[data-hold]')) {
    e.preventDefault();
    if (!e.repeat && !spaceDown && holdPointer===undefined) enterTravel=startTravel();
    return;
  }
  if (space && !isEditable(e.target)) {
    if (s.view==='chapter' && (e.target.closest('#main') && !e.target.closest('button, a, summary, [data-gallery]') || traveler.held() || e.target===document.body)) {
      e.preventDefault();
      if (first && !enterTravel && holdPointer === undefined) startTravel();
      return;
    }
  }
  if (s.view !== 'chapter' || introducing() || state().busy || state().completed || e.target.matches('input, textarea, select, [contenteditable]')) return;
  if (current().year === 1985 && state().stage === 1 && /^\d$/.test(e.key)) {
    e.preventDefault();
    dialDigit(e.key);
  } else if (current().year === 2000 && state().stage === 4 && (/^[\d*#]$/.test(e.key) || e.key === 'Backspace')) {
    e.preventDefault();
    perform(e.key==='Backspace'?'delete':'key',e.key);
  } else if (current().year === 2000 && state().stage === 4 && /^\p{L}$/u.test(e.key)) {
    // Letters typed on a computer keyboard do nothing here: point to the phone's own keypad instead.
    const hint=root.querySelector('[data-keypad-hint]');
    if (hint) { hint.removeAttribute('data-nudge'); void hint.offsetWidth; hint.setAttribute('data-nudge',''); }
    root.querySelector('.phone-keys')?.setAttribute('data-invite','');
  }
});

document.addEventListener('keyup',e=>{
  if(e.key==='Enter' && enterTravel) { enterTravel=false; e.preventDefault(); traveler.release(); return; }
  if(e.key==='Enter' && morsePress?.pointer===null) { e.preventDefault(); endMorse(); return; }
  if (e.code!=='Space') return;
  spaceDown = false;
  if(traveler.held() && !enterTravel && holdPointer===undefined) {
    e.preventDefault();
    traveler.release();
  }
});

root.addEventListener('pointerdown',e=>{
  if (e.target.closest('[data-grip]') && preferences.sound) void arm();
  if (e.button!==0 || !e.isPrimary) return;
  const hold=e.target.closest('[data-hold]');
  const morse=e.target.closest('[data-morse-key]');
  if (hold && !spaceDown && startTravel()) {
    holdPointer=e.pointerId;
    root.setPointerCapture(e.pointerId);
    e.preventDefault();
  } else if (morse) {
    startMorse(morse,e.pointerId);
    if (morsePress) morse.setPointerCapture(e.pointerId);
    e.preventDefault();
  }
});
root.addEventListener('pointerup',e=>{
  if (holdPointer===e.pointerId) {
    holdPointer=undefined;
    traveler.release();
  }
  if (morsePress?.pointer===e.pointerId) endMorse();
});
for (const event of ['pointercancel','lostpointercapture']) root.addEventListener(event,e=>{
  if (holdPointer===e.pointerId) {
    holdPointer=undefined;
    traveler.release();
  }
  if (morsePress?.pointer===e.pointerId) {
    delete morsePress.target.dataset.pressed;
    delete morsePress.target.dataset.held;
    morsePress=undefined;
  }
});

const pointerAngle = (event,rect) => Math.atan2(event.clientY-rect.top-rect.height/2,event.clientX-rect.left-rect.width/2)*180/Math.PI;
root.addEventListener('pointerdown',e=>{
  const digit = e.target.closest('.dial-digit');
  if (!digit || e.button !== 0 || !e.isPrimary) return;
  const wheel = digit.closest('[data-dial]');
  const rect = wheel.getBoundingClientRect();
  const start = pointerAngle(e,rect);
  const limit = rotateToStop(digit.dataset.value);
  drag = {wheel, rect, start, limit, digit:digit.dataset.value, pointer:e.pointerId, degrees:0};
  digit.setPointerCapture(e.pointerId);
});
root.addEventListener('pointermove',e=>{
  if (drag?.pointer !== e.pointerId) return;
  const angle = pointerAngle(e,drag.rect);
  const delta = (angle-drag.start+540)%360-180;
  drag.start = angle;
  const previous=drag.degrees;
  drag.degrees = Math.max(0,Math.min(drag.limit,drag.degrees+delta));
  if (Math.floor(previous/27)!==Math.floor(drag.degrees/27)) physicalSound('rotary',preferences.sound);
  drag.wheel.style.transform = `rotate(${drag.degrees}deg)`;
});
root.addEventListener('pointerup',e=>{
  if (drag?.pointer !== e.pointerId) return;
  const {digit,degrees,wheel,limit} = drag;
  drag = undefined;
  wheel.style.transform = '';
  if (degrees < 6) return;
  suppressDigitClick = true;
  setTimeout(()=>{suppressDigitClick=false;},0);
  // The finger stop is forgiving: releasing close to it still dials the digit.
  if (degrees >= limit-18) dialDigit(digit,degrees);
  else returnDial(wheel,degrees);
});
root.addEventListener('pointercancel',e=>{
  if (drag?.pointer !== e.pointerId) return;
  drag.wheel.style.transform = '';
  drag = undefined;
});
function interrupt() {
  manipulation.cancel();
  lastAction = null;
  holdPointer = undefined;
  spaceDown = false;
  enterTravel = false;
  if (morsePress) delete morsePress.target.dataset.pressed;
  morsePress = undefined;
  if (drag) drag.wheel.style.transform = '';
  drag = undefined;
  traveler.interrupt();
  if (dispatch) transmission.pause();
  silenceAll();
  pauseSound();
}
document.addEventListener('focusin',e=>{
  if (manipulation.active() && !e.target.closest('[data-grip]')) manipulation.cancel();
  if (traveler.state()==='charging' && isEditable(e.target)) traveler.release();
});
function resumeScene() {
  sceneSound();
  if (!document.hidden && dispatch) transmission.resume();
}
document.addEventListener('visibilitychange',()=>{ musicHidden(document.hidden); document.hidden?interrupt():resumeScene(); });
window.addEventListener('blur',interrupt);
window.addEventListener('focus',resumeScene);
window.addEventListener('pagehide',interrupt);
retryImages();
render();
