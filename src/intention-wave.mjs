// The 2100 device answers a choice with a shape, drawn in the contour language of the sending scene.
// What is said sets how the contours stand together; how it sounds sets how they move. It shows choices, never thoughts.
const still={spread:0,gap:5,three:0,two:0,fine:0,weight:1.6,ink:.34};
const says=[{spread:.17,gap:8},{spread:0,gap:13}];                 // meet: two sets lean into each other; time together: shared, wide rings
const sounds=[{three:15,two:6,fine:0,weight:2.2},{three:0,two:0,fine:3.2,weight:3},{three:3,two:12,fine:0,weight:1.5}]; // friendly, direct, gentle
const settle=900;
const now={...still};
let from={...still}, goal={...still}, began=0, key='', frame;

function target({act,tone}) {
  return {...still,...says[act],...sounds[tone],ink:act&&tone?1:act||tone?.68:still.ink};
}

function paint(canvas,time) {
  const ctx=canvas.getContext('2d'), w=canvas.width, h=canvas.height, u=w/509;
  ctx.clearRect(0,0,w,h);
  ctx.lineJoin='round';
  for (let i=0;i<5;i+=1) {
    const side=i%2?1:-1, phase=i*.43+time*(i%2?.5:-.5);
    ctx.beginPath();
    for (let step=0;step<=120;step+=1) {
      const a=step*Math.PI/60;
      const r=36+i*now.gap+now.three*Math.cos(3*a+phase)+now.two*Math.sin(2*a-phase)+now.fine*Math.sin(16*a+phase*3);
      const x=(256+side*now.spread*150+Math.cos(a)*r*1.12)*u, y=(206+Math.sin(a)*r)*u;
      if (step) ctx.lineTo(x,y); else ctx.moveTo(x,y);
    }
    ctx.strokeStyle=i%2?`rgba(43,35,35,${.62*now.ink})`:`rgba(158,58,24,${now.ink})`;
    ctx.lineWidth=now.weight*u;
    ctx.stroke();
  }
}

// Called after every render; the shape carries over from the previous picture instead of starting again.
export function syncIntentionWave(root,chapter) {
  cancelAnimationFrame(frame);
  const canvas=root.querySelector('[data-intention-wave]');
  if (!canvas) { key=''; Object.assign(now,still); return; }
  const next=`${chapter.act||''}/${chapter.tone||''}`;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (next!==key) {
    key=next; from={...now}; goal=target(chapter);
    began=reduced?-Infinity:performance.now();
  }
  const draw=time=>{
    const amount=Math.min(1,Math.max(0,(time-began)/settle)), ease=1-(1-amount)**3;
    for (const name in now) now[name]=from[name]+(goal[name]-from[name])*ease;
    // It moves while it answers, then rests.
    paint(canvas,reduced?0:ease*1.1);
    if (amount<1 && canvas.isConnected) frame=requestAnimationFrame(draw);
  };
  draw(performance.now());
}
