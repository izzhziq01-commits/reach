const width = 1000;
const height = 520;
const clamp = (number,max) => Math.max(0,Math.min(max,number));
const distance = ([x,y],[otherX,otherY]) => Math.hypot(x-otherX,y-otherY);
const mix = (from,to,amount) => from.map((value,i)=>value+(to[i]-value)*amount);

export function cablePath([a,b],[x,y],type,seated=false) {
  if (type==='handset') {
    const endX=x-113,endY=y+7;
    const points=Array.from({length:136},(_,i)=>{
      const t=i/135,s=1-t;
      const spineX=s*s*a+2*s*t*(Math.min(a,endX)-88)+t*t*endX;
      const spineY=s*s*b+2*s*t*((b+endY)/2+69)+t*t*endY;
      const taper=Math.sin(Math.PI*t)**.56;
      return `${(spineX+8*taper*Math.cos(t*106)).toFixed(1)} ${(spineY+7*taper*Math.sin(t*106)).toFixed(1)}`;
    });
    return 'M '+points.join(' L ');
  }
  if (!seated && (type==='iec' || type==='ethernet')) {x-=45;y-=5;}
  if (type==='binding' || type==='line') x-=36;
  const bend=120;
  const rest = Math.min(height+40,Math.max(b,y)+bend);
  // The cable runs in from beyond the edge of the picture, so it never ends in mid-air.
  const lead=`M -700 ${b-30} C -420 ${b-30}, ${a-150} ${b-(rest-b)*1.1}, ${a} ${b}`;
  return `${lead} C ${a+138} ${rest}, ${x-106} ${rest}, ${x} ${y}`;
}

const reach = step => (step.radius ?? (step.waypoint ? 42 : 66)) * 1.45;
// Whether the visitor brings the part's tip or the hand itself to the ring, the part is drawn onto its contact point.
export const pull = (step,point) => .44+.56*clamp((reach(step)-distance(step.to,point))/(reach(step)*.22),1);

export function fits(step,point,passed) {
  if (!step.to || (step.waypoint && !passed)) return false;
  if (step.slide) return step.slide.reduce((travel,axis,i)=>travel+(point[i]-step.from[i])*axis,0)>=58;
  const delta = distance(step.to,point);
  // Forgiving drop zone: a release reasonably near the target snaps into place; a nearer wrong target still refuses.
  return delta < reach(step) && !step.wrong?.some(other=>distance(other,point)<delta);
}

export function createManipulation(root,{configured,ready,complete,refuse}) {
  let active, frame;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  function paint(g,point,progress=0) {
    // A part that folds in place keeps its position; only the fold follows the hand.
    const [x,y]=g.step.rest ?? point;
    let rotation=0;
    if (g.step.angle) rotation=g.step.angle*clamp((x-g.step.from[0])/(g.step.to[0]-g.step.from[0]),1);
    if (g.step.cable && g.step.to) {
      const aligned = clamp(1-distance(point,g.step.to)/145,1);
      rotation = (1-aligned)*clamp((y-g.step.from[1])/3+30,60)-30*(1-aligned);
    }
    g.handle.style.setProperty('--move-x',x/10+'%');
    g.handle.style.setProperty('--move-y',y/5.2+'%');
    g.handle.style.setProperty('--turn',rotation+'deg');
    g.handle.style.setProperty('--press',1-progress*.18);
    g.handle.style.setProperty('--grip',progress);
    if (g.handle.querySelector('img')) {
      const resting = g.step.to && distance(g.step.to,point)<8 && g.step.id==='magsafe';
      g.handle.style.setProperty('--lift',resting ? 0 : clamp(distance(g.step.from,point)/68,1));
    }
    g.handle.style.setProperty('--fold',g.step.id==='fold' ? `${-168*clamp((g.step.from[0]-point[0])/(g.step.from[0]-g.step.to[0]),1)}deg` : '0deg');
    g.handle.style.setProperty('--flip',g.step.id==='inspect' ? `${g.accepted?180:180*clamp((x-g.step.from[0])/155,1)}deg` : '0deg');
    g.stage.style.setProperty('--optic',progress);
    for (const path of g.stage.querySelectorAll('[data-live-wire]')) path.setAttribute('d',cablePath(g.step.cable,point,g.step.id));
    g.point=point;
  }

  function clear() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame=undefined;
    if (!active) return;
    const {stage,handle,step,pointer}=active;
    active.accepted=false;
    paint(active,step.from);
    delete stage.dataset.grab;
    delete stage.dataset.aligned;
    delete stage.dataset.waypoint;
    active=undefined;
    if (pointer !== undefined && root.hasPointerCapture(pointer)) root.releasePointerCapture(pointer);
    handle.removeAttribute('aria-pressed');
  }

  function start(handle,pointer) {
    const stage=handle.closest('[data-workbench]');
    const step=configured();
    if (!step || active || !ready()) return null;
    active={stage,handle,step,pointer,point:step.from,passed:false,settling:false};
    stage.dataset.grab=pointer===undefined?'keyboard':'pointer';
    const status = stage.parentElement.querySelector('[data-work-status]');
    if (status) status.textContent='';
    handle.setAttribute('aria-pressed','true');
    return active;
  }

  // reason: 'tap' (not dragged), 'wrong' (another socket), 'far' (missed the target), 'early' (hold released), 'off' (press slid away)
  function finish(accepted,reason) {
    if (!active || active.settling) return;
    const g=active;
    if (frame!==undefined) cancelAnimationFrame(frame);
    g.settling=true;
    const start=g.point;
    const end=accepted?(g.step.settle || g.step.to || start):g.step.from;
    g.accepted=accepted;
    const seat=accepted && g.step.seatFrom;
    const begin=performance.now();
    const time=reduce.matches?1:seat?240:accepted?150:245;
    g.stage.dataset.aligned=accepted?'true':'false';
    function animate(now) {
      if (active!==g) return;
      const progress=clamp((now-begin)/time,1);
      const ease=amount=>1-(1-amount)**3;
      const position=seat && progress<.55 ? mix(start,seat,ease(progress/.55))
        : seat ? mix(seat,end,ease((progress-.55)/.45)) : mix(start,end,ease(progress));
      paint(g,position,accepted?1-progress:0);
      if (progress<1) frame=requestAnimationFrame(animate);
      else {
        clear();
        if (accepted) complete(g.step);
        else refuse(g.step,reason);
      }
    }
    frame=requestAnimationFrame(animate);
  }

  function point(event,stage) {
    const bounds=stage.getBoundingClientRect();
    return [(event.clientX-bounds.left)*width/bounds.width,(event.clientY-bounds.top)*height/bounds.height];
  }

  function hold(g) {
    const startTime=performance.now();
    function tick(now) {
      if (active!==g || g.settling) return;
      const progress=clamp((now-startTime)/g.step.hold,1);
      paint(g,g.step.from,progress);
      if (progress===1) finish(true);
      else frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }

  root.addEventListener('pointerdown',event=>{
    const handle=event.target.closest('[data-grip]');
    if (!handle || event.button!==0 || !event.isPrimary || handle.disabled) return;
    const g=start(handle,event.pointerId);
    if (!g) return;
    event.preventDefault();
    const anchor=point(event,g.stage);
    g.offset=anchor.map((value,i)=>value-g.step.from[i]);
    root.setPointerCapture(event.pointerId);
    if (g.step.hold) hold(g);
    else if (g.step.press) paint(g,g.step.from,1);
  });

  root.addEventListener('pointermove',event=>{
    const g=active;
    if (!g || event.pointerId!==g.pointer || !g.step.to || g.settling) return;
    const raw=point(event,g.stage).map((value,i)=>value-g.offset[i]);
    if (g.step.axis==='x') raw[1]=g.step.from[1];
    if (g.step.axis==='y' || g.step.slide) raw[0]=g.step.from[0];
    if (g.step.waypoint && distance(raw,g.step.waypoint)<39) {
      g.passed=true;
      g.stage.dataset.waypoint='true';
    }
    const valid=fits(g.step,raw,g.passed);
    g.stage.dataset.aligned=String(valid);
    const bounded=[clamp(raw[0],width),clamp(raw[1],height)];
    paint(g,valid && !g.step.slide ? mix(bounded,g.step.to,pull(g.step,raw)) : bounded);
  });

  root.addEventListener('pointerup',event=>{
    const g=active;
    if (!g || g.pointer!==event.pointerId || g.settling) return;
    if (g.step.press) {
      const inside=distance(point(event,g.stage),g.step.from)<85;
      finish(inside,'off');
    } else {
      const release=point(event,g.stage).map((value,i)=>value-g.offset[i]);
      if (g.step.axis==='x') release[1]=g.step.from[1];
      if (g.step.axis==='y' || g.step.slide) release[0]=g.step.from[0];
      const near=g.step.to && g.step.wrong?.some(other=>distance(other,release)<distance(g.step.to,release));
      finish(fits(g.step,release,g.passed),g.step.hold?'early':distance(release,g.step.from)<14?'tap':near?'wrong':'far');
    }
  });
  for (const type of ['pointercancel','lostpointercapture']) root.addEventListener(type,event=>{
    if (active?.pointer===event.pointerId && !active?.settling) clear();
  });

  root.addEventListener('click',event=>{
    const handle=event.target.closest('[data-grip]');
    if (!handle || event.detail!==0 || handle.disabled) return;
    const g=start(handle);
    if (!g) return;
    if (g.step.hold) return hold(g);
    if (!g.step.to || reduce.matches) return finish(true);
    const route=g.step.waypoint ? [g.step.from,g.step.waypoint,g.step.to] : [g.step.from,g.step.to];
    const begin=performance.now();
    const time=route.length===3?460:330;
    function assist(now) {
      const travel=clamp((now-begin)/time,1)*(route.length-1);
      const index=Math.min(route.length-2,Math.floor(travel));
      paint(g,mix(route[index],route[index+1],travel-index));
      if (travel<route.length-1) frame=requestAnimationFrame(assist);
      else finish(true);
    }
    frame=requestAnimationFrame(assist);
  });

  return { cancel:clear, active:()=>Boolean(active) };
}
