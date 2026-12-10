let context, master, artifact, ambience, flight, wind, noise, low, high, limiter;
let effectHook = () => {};
let ambienceScale = 1;
// The soundtrack shares this context and limiter; interaction sounds notify it so music can duck beneath them.
export const audioGraph = () => context && limiter ? { context, limiter } : null;
export function onEffect(hook) { effectHook = hook; }
// With music playing, the original era drone becomes a quieter environmental layer.
export function setAmbienceScale(value) { ambienceScale = value; }
let paused = true;
const voices = new Set();
const eraTunings = [
  [87, 250, .048], [103, 430, .045], [130, 740, .036], [174, 1280, .031],
  [195, 1500, .034], [246, 1000, .025], [261, 1480, .028], [130, 410, .022]
];

function bus(destination, volume=0) {
  const gain=context.createGain();
  gain.gain.value=volume;
  gain.connect(destination);
  return gain;
}

function tone(type,destination) {
  const oscillator=context.createOscillator();
  oscillator.type=type;
  oscillator.connect(destination);
  oscillator.start();
  return oscillator;
}

function prepareNoise() {
  const bed=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
  const data=bed.getChannelData(0);
  let previous=0;
  for(let i=0;i<data.length;i+=1) {
    previous=(previous+Math.random()*.04-.02)/1.02;
    data[i]=previous*4;
  }
  const source=context.createBufferSource();
  wind=context.createBiquadFilter();
  wind.type='bandpass';
  wind.frequency.value=300;
  wind.Q.value=.6;
  source.buffer=bed;
  source.loop=true;
  source.connect(wind);
  noise=bus(flight);
  wind.connect(noise);
  source.start();
}

export async function arm() {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!context) {
      context = new Audio();
      limiter=context.createDynamicsCompressor();
      limiter.threshold.value=-15;
      limiter.ratio.value=7;
      limiter.connect(context.destination);
      master=bus(limiter,.48);
      artifact=bus(master,.48);
      ambience=bus(master);
      flight=bus(master);
      low=tone('sine',ambience);
      high=tone('triangle',flight);
      prepareNoise();
    }
    if (context.state === 'suspended') await context.resume();
  } catch {}
}

function smooth(parameter, to, time = .07) {
  if (context?.state==='running') parameter.setTargetAtTime(to,context.currentTime,time);
}

export function soundscape(position, velocity=0, travel=0, enabled=true) {
  if (!context || context.state!=='running') return;
  if (!enabled) return pauseSound();
  paused=false;
  const index=Math.floor(position);
  const progress=position-index;
  const here=eraTunings[index] || eraTunings[0];
  const ahead=eraTunings[Math.min(index+1,eraTunings.length-1)];
  const [pitch,filter,level]=here.map((value,i)=>value+(ahead[i]-value)*progress);
  smooth(master.gain,.48);
  smooth(low.frequency,pitch);
  smooth(high.frequency,pitch*(1.48+velocity*.23));
  smooth(ambience.gain,level*ambienceScale*(1-.65*travel),.16);
  smooth(flight.gain,travel*(.025+velocity*.021),.08);
  smooth(noise.gain,travel*(.35+velocity*.28));
  smooth(wind.frequency,filter+velocity*400);
}

export function pauseSound() {
  if (!context || paused) return;
  paused=true;
  smooth(ambience.gain,0);
  smooth(flight.gain,0);
  smooth(master.gain,0,.06);
}

export function closingSound() {
  if (!context || context.state!=='running') return;
  paused=false;
  smooth(master.gain,.48);
  smooth(ambience.gain,0);
  smooth(flight.gain,0);
  const pace=matchMedia('(prefers-reduced-motion: reduce)').matches ? .025 : .095;
  [165,196,220,247,294,330,370,440].forEach((pitch,i)=>note(pitch,'sine',.24,.18+i*pace,.11));
  note(220,'triangle',.54,pace===.025?.52:1.31,.18);
  note(330,'sine',.48,pace===.025?.57:1.38,.10);
}

export function silence() {
  for (const voice of voices) {
    try { voice.stop(); } catch {}
  }
  voices.clear();
}

function note(frequency, type, length, delay, level) {
  effectHook(delay);
  const now=context.currentTime;
  const start=now+delay;
  const voice=context.createOscillator();
  const envelope=bus(artifact,.0001);
  voice.frequency.value=frequency;
  voice.type=type;
  envelope.gain.setValueAtTime(.0001,start);
  envelope.gain.exponentialRampToValueAtTime(level,start+.008);
  envelope.gain.exponentialRampToValueAtTime(.0001,start+length);
  voice.connect(envelope);
  voices.add(voice);
  voice.onended=()=>{voices.delete(voice);voice.disconnect();envelope.disconnect();};
  voice.start(start);
  voice.stop(start+length+.01);
}

function paper(duration, centre, volume) {
  effectHook(0);
  const samples=context.createBuffer(1,Math.round(context.sampleRate*duration),context.sampleRate);
  const data=samples.getChannelData(0);
  for(let i=0;i<data.length;i+=1) data[i]=(Math.random()*2-1)*(1-i/data.length)**2;
  const filter=context.createBiquadFilter();
  filter.type='bandpass';
  filter.frequency.value=centre;
  const source=context.createBufferSource();
  source.buffer=samples;
  const envelope=bus(artifact,volume);
  source.connect(filter).connect(envelope);
  voices.add(source);
  source.onended=()=>{voices.delete(source);source.disconnect();filter.disconnect();envelope.disconnect();};
  source.start();
}

const tones = {
  'scene-nokia':[629,1.5], 'scene-desktop':[784,1.25], 'scene-touch':[502,1.5], 'scene-modern':[268,1.42],
  'scene-spatial':[422,1.26], 'scene-relay':[348,1.33], 'scene-tacit':[230,1.5], nudge:[200,1.23],
  arrival:[187,1.5], travel:[112,1.48], page:[950,1.2], telegram:[472,1.15]
};

export function feedback(type, enabled, digit = 2) {
  if (!enabled || context?.state !== 'running') return;
  if(type==='paper'||type==='post') return paper(type==='post'?.34:.19,1380,.39);
  if(type==='lever') return paper(.08,1840,.34);
  if(type==='morse') {
    note(516,'sine',digit==='-'?.23:.083,0,.22);
    return;
  }
  if(type==='ring') {
    for(const delay of [0,1.35]) {
      note(440,'sine',.62,delay,.23);
      note(480,'triangle',.62,delay,.11);
    }
  } else if(type==='dial') {
    for(let pulse=0;pulse<(Number(digit)||10);pulse+=1) note(130,'square',.03,pulse*.055,.07);
  } else if(type==='key') {
    note(635+(Number(digit)||0)*39,'triangle',.085,0,.18);
  } else {
    const [frequency,ratio]=tones[type] || [390,1.5];
    const length=type==='arrival'?.52:type==='travel'?.26:.18;
    note(frequency,'sine',length,0,.24);
    note(frequency*ratio,'sine',length*1.1,.065,.115);
  }
}

const channelPitch = {
  postal:[218,289,404], morse:[310,426,585], switchboard:[145,191,440], rotary:[100,396,480],
  pager:[425,663,195], sms:[621,724,989], messenger:[420,690,845],
  receipt:[525,643,790], modern:[481,617,726], voice:[212,290,419], video:[277,370,145],
  group:[374,495,659], location:[329,440,565], spatial:[277,418,603],
  agent:[196,275,392], direct:[242,324,457], intent:[141,201,285]
};

export function transmissionSound(kind,phase,enabled) {
  if (!enabled || context?.state!=='running') return;
  if (phase==='.' || phase==='-') return feedback('morse',enabled,phase);
  if (kind==='postal') {
    paper([.15,.27,.31][phase], [1450,1050,1780][phase],.47);
    if(phase===2) note(177,'triangle',.24,.025,.15);
    return;
  }
  if (kind==='switchboard' || kind==='rotary') {
    if(phase===0) return paper(.075,kind==='rotary'?690:1100,.38);
    if(kind==='rotary' && phase===1) {
      note(440,'sine',.54,0,.23);
      note(480,'triangle',.54,0,.13);
      return;
    }
    if(kind==='rotary' && phase===2) {
      paper(.07,490,.33);
      note(237,'triangle',.26,.08,.17);
      return;
    }
    if(phase===2) {
      note(440,'sine',.6,0,.27);
      note(480,'triangle',.59,0,.15);
      return;
    }
  }
  if(kind==='pager' && phase===2) {
    note(139,'triangle',.19,0,.28);
    note(147,'triangle',.18,.22,.24);
    return;
  }
  const pitch=channelPitch[kind][phase];
  const length=kind==='intent' ? .44 : kind==='voice' ? .22 : .15;
  note(pitch, kind==='sms'||kind==='pager'?'triangle':'sine',length,0,.25);
  if(phase===2 || kind==='spatial') note(pitch*(kind==='intent'?1.498:1.25),'sine',length+.05,.05,.16);
}

export function anatomySound(cue,enabled) {
  if (!enabled || context?.state!=='running') return;
  const map={open:[1190,.085],release:[680,.12],guide:[1870,.056],inspect:[2100,.07],close:[770,.105]};
  const [centre,duration]=map[cue];
  paper(duration,centre,.45);
  if(cue==='close' || cue==='release') note(cue==='close'?112:139,'triangle',.14,0,.22);
}

export function physicalSound(type,enabled) {
  if (!enabled || context?.state!=='running') return;
  const materials = {
    paper:[.23,1450,.52], contact:[.058,1810,.42], release:[.12,810,.46],
    closure:[.095,730,.60], receiver:[.11,680,.46], case:[.10,970,.34],
    cell:[.081,1050,.48], power:[.08,530,.58], rotary:[.043,1380,.24]
  };
  if (materials[type]) paper(...materials[type]);
  if (['closure','cell','power'].includes(type)) note(type==='closure'?127:177,'triangle',.13,.01,.18);
  if (type==='dialtone') {
    note(350,'sine',1.3,0,.17);
    note(440,'sine',1.3,0,.11);
  }
  if (type==='phone' || type==='desktop') {
    const frequency=type==='desktop'?235:521;
    note(frequency,'triangle',.26,0,.16);
    note(frequency*1.333,'sine',.34,.12,.13);
  }
  if (type==='spatial') {
    note(283,'sine',.46,0,.17);
    note(423,'sine',.50,.10,.13);
  }
}
