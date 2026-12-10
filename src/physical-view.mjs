import { postalRoute } from './journey.mjs';
import { currentSetup, desktopHardware, setups } from './physical-scenes.mjs';
import { cablePath } from './manipulation.mjs';

const placement = ([x,y],w) => `--move-x:${x/10}%;--move-y:${y/5.2}%;${w?'--size:'+w+'%;':''}`;
const still = (kind,at,contents='',w) => `<i class="work-prop ${kind}" style="${placement(at,w)}">${contents}</i>`;
const image = (file,extra='') => `<img src="./media/${file}" alt="" ${extra} draggable="false">`;
const isolated = (name,extra='') => image('objects/'+name+'.webp',extra);
const product = name => image('products/'+name+'.webp');
const productSize = { magsafe:29.5, 'undock-ar':36, 'view-ar':21, 'case-tacit':21, 'position-tacit':21 };
const surface = {2026:'phone',2040:'glasses',2100:'cuff'};
// Offsets and width ratios come from the registered product and accessory renders.
function accessory(name, [x,y], width, dx,dy,ratio) {
  return still('product-accessory '+name,[x+width*10*dx,y+width*10*dy],product(name),width*ratio);
}
const phoneAt = setups[2026][0].to;
const glassesAt = setups[2040][0].from;
const wearerAt = setups[2040][1].to;
const cuffAt = setups[2100][0].from;

const photo = (name,extra='') => `<img src="./media/physical/${name}.jpg" alt="" ${extra} draggable="false">`;
const wire = (step,to,live=false) => step?.cable ? `<svg class="work-wire ${step.id}" viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true"><path class="wire-shadow" ${live?'data-live-wire':''} d="${cablePath(step.cable,to,step.id,step.seated)}"/><path class="wire-jacket" ${live?'data-live-wire':''} d="${cablePath(step.cable,to,step.id,step.seated)}"/></svg>` : '';
const wireSocket = (type,x,y,label,linked=false) => `<i class="bench-socket ${type}" style="${placement([x,y])}" aria-hidden="true"><b></b><em>${label}</em>${linked?'<span class="link-lamp"></span>':''}</i>`;

const sizes = {
  pen:17,fold:27,letter:19,address:27,'turn-envelope':34,seal:6,stamp:7,post:25,binding:8,receiver:12,exchange:11,line:10,handset:24,'pager-call':32,inspect:14,'rear-cover':14,'remove-battery':11,sim:7,battery:11,'close-cover':14,power:7,iec:9.4,ethernet:9.2,'desktop-power':10,ejector:16,'nano-sim':5,tray:14,wake:7,unlock:22,authenticate:10,'calibrate-ar':15,'relay-on':9,'align-relay':31,'relay-lock':15,'calibrate-tacit':15
};
const postalAddress=t=>`<span class="postal-address"><b class="person-name">${t('Minji','민지')}</b>${postalRoute.address.map(line=>`<span>${line}</span>`).join('')}</span>`;
const postage='<span class="postal-stamp packet-paid" aria-hidden="true"><small>LIVERPOOL</small><b>PAID</b><small>1 SHILLING</small></span>';
function object(id,t,chapter) {
  switch (id) {
    case 'iec': case 'ethernet': return product('desktop-plug-'+id);
    case 'pen': return product('pen');
    case 'binding': return product('binding-fork');
    case 'line': return product('line-plug');
    case 'handset': return isolated('rotary-receiver');
    case 'pager-call': return photo('handset');
    case 'inspect': return `<span class="grip-flip">${isolated('nokia-rear','class="front"')}${isolated('nokia-front','class="back"')}</span>`;
    case 'rear-cover': case 'close-cover': return isolated('nokia-rear');
    case 'remove-battery': case 'battery': return isolated('battery');
    case 'undock-ar': return product('glasses');
    case 'view-ar': return image('products/glasses-front.png');
    case 'align-relay': return photo('aperture');
    case 'magsafe': return product('phone');
    case 'case-tacit': case 'position-tacit': return product('cuff');
    case 'fold': return `<span class="page-stock"><span class="person-name">${t('Dear Minji,','민지에게,')}</span><small data-letter-ink>${chapter.draft.replaceAll('&','&amp;').replaceAll('<','&lt;')}</small><i></i></span>`;
    case 'turn-envelope': return '<span class="envelope-shell envelope-back sealed" aria-hidden="true"></span>';
    case 'address': return '<span class="writing-target" aria-hidden="true"></span>';
    case 'post': return `<span class="envelope-shell envelope-front">${postalAddress(t)}${postage}</span>`;
    case 'stamp': return postage;
    case 'sim': return isolated('sim');
    case 'nano-sim': return '<span class="sim-profile" aria-hidden="true"></span>';
    case 'unlock': return `<span class="slide-handle">${t('slide to unlock','밀어서 잠금 해제')} <b>›</b></span>`;
    default: return '<span class="grip-material" aria-hidden="true"></span>';
  }
}

function workspace(year,chapter,id,t) {
  if (year===1850) {

    if (id==='pen') return still('ink-well',[275,206],product('inkwell')) + still('blank-stock',[502,282]);
    if (id==='fold') return still('crease-guide',[494,246]);
    if (id==='post') return still('post-slot',[720,219],`<b>${t('POST OFFICE','우체국')}</b>`);
    if (id==='turn-envelope') return '';
    if (id==='letter' || id==='seal') return still('envelope-shell envelope-back '+(id==='letter'?'envelope-open':''),[654,252],'',34);
    return still('envelope-shell envelope-front',[654,252],id==='stamp'?postalAddress(t):'',34);
  }
  if (year===1870) return still('terminal-specimen',[615,247],isolated('chester-key')) +
    wire({id:'binding',cable:[344,418]},[430,283]) +
    still('terminal-label',[600,359],t('LINE','회선'));
  if (year===1920 && id==='exchange') return still('switch-panel',[632,237]) + wireSocket('switch-jack',514,213,t('12','12')) + wireSocket('switch-jack',632,213,t('Minji','민지')) + wireSocket('switch-jack',750,213,t('14','14')) + still('exchange-placard',[633,113],`<small>${t('OPERATOR SIDE','교환수 측')}</small><br>“${t('Minji’s line, please.','민지의 회선을 부탁합니다.') }”`);
  if (year===1920) return still('lift-guide',[563,122]);
  if (year===1985 && id==='line') return still('wall-plate',[649,256]) + wireSocket('rj11-inlet',695,258,t('LINE','회선')) + wireSocket('rj11-inlet',590,258,t('SPARE','예비'));
  if (year===1985) return still('rotary-cradle',[505,315],isolated('rotary-cradle'),22);
  if (year===1995) return still('lift-guide',[588,166]);
  if (year===2000) {
    if (id==='inspect') return '';
    if (id==='power') return still('nokia-body',[484,246],isolated('nokia-front')+`<em class="bench-nokia-lcd">${chapter.booting?'NOKIA':''}</em>`);
    const body=still('nokia-body',[484,246],isolated('nokia-inner'));
    const sim=['battery','close-cover'].includes(id)?still('sim-seated',[484,356],isolated('sim')):'';
    const battery=id==='close-cover'?still('cell-seated',[484,245],isolated('battery')):'';
    const removed=['sim','battery'].includes(id)?still('rested-cover',[780,246],isolated('nokia-rear')):'';
    return body+sim+battery+removed;
  }
  if (year===2005) {
    if (chapter.booting) return still('desktop-boot',[549,256],`<span>MEMORY CHECK OK</span><b>LINK / 100 BASE-TX</b><span>${t('Starting desktop…','데스크톱을 시작하는 중…')}</span>`);
    const {center,width,leads}=desktopHardware;
    if (id==='desktop-power') return still('desktop-chassis',center,product('desktop-front'),width);
    const links = setups[2005].slice(0,chapter.physical).map(step=>
      wire({...step,seated:true},leads[step.id]) +
      still('desktop-seated',center,product('desktop-seated-'+step.id),width)).join('');
    return still('desktop-chassis',center,product('desktop-rear'),width)+links;
  }
  if (year===2015) {
    const awake = ['unlock'].includes(id);
    return still('iphone-body',[457,258],photo('iphone-6')+(awake?`<span class="lock-face">15:00<small>${t('Saturday','토요일')}</small></span>`:'<i class="unpowered-screen"></i>')) +
      (['ejector','tray','nano-sim'].includes(id)?still('sim-rim',[530,266]):'') +
      (id==='nano-sim' ? still('tray-out',[660,264]) : '');
  }
  if (year===2026) return accessory('phone-puck',phoneAt,productSize.magsafe,.0165,-.1508,.4711) +
    (id==='authenticate'?still('connected-phone',phoneAt,product('phone-charging'),productSize.magsafe):'');
  if (year===2040) {
    // The wearer is in view from the first step, so the goal (glasses onto the head) is clear before the lift.
    const dock=accessory('glasses-dock',glassesAt,productSize['undock-ar'],.0291,.082,1.2209);
    const wearer=still('ar-wearer',wearerAt,image('products/glasses-wearer.png'),38);
    if (id==='undock-ar') return dock+wearer;
    const fitted=id==='calibrate-ar'?still('ar-fitted',wearerAt,image('products/glasses-front.png'),productSize['view-ar']):'';
    const reveal=chapter.booting?image('products/glasses-reading-room-occupied.jpg','class="ar-pov-reveal"'):'';
    return dock+wearer+fitted+reveal;
  }
  if (year===2070) {
    const aperture = id==='relay-on' ? [536,241] : [644,207];
    return still(id==='align-relay'?'aperture-outline':'relay-mounted',aperture,id==='align-relay'?'':photo('aperture'));
  }
  return accessory('cuff-case',cuffAt,productSize['case-tacit'],-.0521,.0619,1.3084) +
    (id==='case-tacit'?'':still('ear-guide',[677,245],
    '<svg viewBox="0 0 130 184" aria-hidden="true"><path d="M103 95c-5 10-11 17-20 21-12 6-14 11-18 24-4 20-26 20-34 4-4-8-5-20-3-30 4-16 1-27-3-41-9-27 4-49 32-58 30-9 56 11 58 35 2 18-4 33-12 45ZM47 90c-7-15-9-37 4-48 12-10 32-6 38 6 8 16-5 35-17 40-7 4-12 6-16 20M52 80c6-9 20-10 26-4"/></svg>')) +
    (id==='calibrate-tacit'?still('cuff-seated',[677,246],product('cuff'),productSize['position-tacit']):'');
}

export function physicalView(era,chapter,t) {
  const step=currentSetup(era.year,chapter);
  const id=step.id;
  const locked=step.requiresDraft && !chapter.draft.trim();
  const grip = chapter.booting ? '' : `<button type="button" class="work-grip grip-${id}" data-grip="${id}" style="${placement(step.from,productSize[id] ?? sizes[id])}${step.to?`--dx:${(step.to[0]-step.from[0])/10}cqw;--dy:${(step.to[1]-step.from[1])/10}cqw;`:''}" aria-label="${t(...step.label)}" aria-describedby="work-instruction" ${locked?'disabled':''}>${object(id,t,chapter)}</button>`;
  const marks = step.to ? `<i class="work-target ${step.slide?'slide-target':''}" data-drop ${locked?'hidden':''} style="${placement(step.to)}" aria-hidden="true">${step.slide?'↑':''}</i>` : '';
  const waypoint = step.waypoint ? `<i class="work-guide" data-waypoint style="${placement(step.waypoint)}" aria-hidden="true"></i>` : '';
  return `<figure class="workshop" data-setup="${id}">
    <figcaption class="work-caption">
      ${era.year===2000?`<small class="prep-count" data-prep>${t('Preparation','준비')} ${String(chapter.physical+1).padStart(2,'0')} / ${String(setups[2000].length).padStart(2,'0')}</small>`:''}
      <p id="work-instruction">${chapter.booting?(id==='calibrate-ar'?t('Entering spatial view…','착용자 시점으로 전환 중…'):t('Starting up…','시작하는 중…')):locked?t('Type your message on the letter below, then fold the page.','아래 편지지에 메시지를 쓰면 종이를 접을 수 있어요.'):t(...step.label)}</p>
      <p data-work-status role="status"></p>
      ${!chapter.booting && (step.hint || step.hold)?`<p class="work-stage-hint">${step.hint?t(...step.hint):t('Keep pressing until the indicator completes.','표시가 끝날 때까지 계속 누르세요.')}</p>`:''}
      <details class="work-assistance"><summary>${t('Controls','조작 도움말')}</summary>
        <span>${t('Drag the part, or focus it and press Enter for an assisted gesture.','부품을 끌거나, 부품에 초점을 맞추고 Enter로 조작할 수 있습니다.')}</span>
        ${step.waypoint?`<span>${t('Guide the part through the smaller ring first.','먼저 작은 안내 원을 지나가세요.')}</span>`:''}
        <button class="link-button" type="button" data-action="artifact-reset">${t('Reset setup','준비 초기화')}</button>
      </details>
    </figcaption>
    <div class="workbench" data-workbench data-step="${id}" data-gesture="${step.hold?'hold':step.to?'drag':'press'}" ${chapter.booting?'data-booting':''}>
      ${surface[era.year]?`<img class="studio-surface" src="./media/products/${surface[era.year]}-surface.jpg" alt="" draggable="false">`:''}
      <div class="work-parts">${workspace(era.year,chapter,id,t)}</div>
      ${wire(step,step.from,true)}${marks}${waypoint}${grip}
    </div>
  </figure>`;
}
