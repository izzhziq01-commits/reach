import { postalRoute } from './journey.mjs';
import { morsePulses } from './transmission.mjs';

const limit = value => Math.max(0, Math.min(1, value));
const ink = '#fff1d8';
const soft = '#fff1d875';
const signal = '#ffc587';
const accent = '#ff8a59';

function pen(ctx) {
  function path(points, color = soft, width = 2) {
    ctx.beginPath();
    for (const [i,[x,y]] of points.entries()) {
      if (i === 0) ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    }
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.stroke();
  }

  function circle(x,y,radius,color=ink,filled=false,width=2) {
    ctx.beginPath();
    ctx.arc(x,y,radius,0,Math.PI*2);
    ctx.lineWidth=width;
    if (filled) { ctx.fillStyle=color; ctx.fill(); }
    else { ctx.strokeStyle=color; ctx.stroke(); }
  }

  function rectangle(x,y,w,h,color=soft,filled=false) {
    if (filled) { ctx.fillStyle=color; ctx.fillRect(x,y,w,h); }
    else { ctx.strokeStyle=color;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h); }
  }

  function text(value,x,y,size=20,color=ink) {
    ctx.font=`700 ${size}px monospace`;
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillStyle=color;
    ctx.fillText(value,x,y);
  }

  function travel(points, progress, color=signal) {
    path(points);
    const sections=points.length-1;
    const position=Math.min(sections-.0001,limit(progress)*sections);
    const index=Math.floor(position);
    const fraction=position-index;
    const [start,end]=[points[index],points[index+1]];
    const head=[start[0]+(end[0]-start[0])*fraction,start[1]+(end[1]-start[1])*fraction];
    path([...points.slice(0,index+1),head],color,3);
    return head;
  }

  return { path,circle,rectangle,text,travel };
}

function envelope({rectangle,path},x,y) {
  rectangle(x-31,y-19,62,38,ink,true);
  path([[x-31,y-18],[x,y+4],[x+31,y-18]],'#382737');
  rectangle(x+17,y-14,9,10,'#a04a31',true);
}

const scenes = {
  postal(ctx, draw, progress) {
    const points=[[701,155],[621,184],[405,225],[212,275],[108,328]];
    const days=postalRoute.stops.map(stop=>stop.day);
    const elapsed=progress*days.at(-1);
    const leg=days.findIndex((day,i)=>i>0 && elapsed<=day)-1;
    const index=Math.max(0,leg);
    const fraction=(elapsed-days[index])/(days[index+1]-days[index]);
    const routeProgress=(index+fraction)/(points.length-1);
    ctx.lineJoin='round';
    for(let row=0;row<5;row++) {
      const y=115+68*row;
      draw.path(Array.from({length:29},(_,i)=>[92+i*22,y+Math.sin(i*.43+row*.51)*10]),'#d3b99b32',1.6);
    }
    draw.path([[71,356],[85,316],[120,311],[141,284],[157,293],[187,260],[203,249],[212,258]],'#e3caa87e',3);
    draw.path([[688,184],[700,169],[688,151],[708,129],[704,113],[725,89],[748,76]],'#e3caa87e',3);
    const [x,y]=draw.travel(points,routeProgress);
    points.forEach(([px,py],i)=>draw.circle(px,py,i===0||i===4?7:4,soft));
    if (elapsed<days[1] || progress>=1) envelope(draw,x,y);
    else {
      draw.path([[x-31,y+4],[x-19,y+14],[x+16,y+14],[x+33,y+4],[x-31,y+4]],ink,3.2);
      draw.rectangle(x-13,y-8,32,10,ink,true);
      draw.rectangle(x-3,y-23,8,16,ink,true);
      draw.circle(x-21,y+7,8,accent);
      for(let i=0;i<3;i+=1) draw.path([[x+40+i*12,y+7],[x+45+i*12,y+7]],soft,2);
    }
    if(progress>=1) draw.circle(108,328,38,signal,false,2);
  },

  morse(ctx, draw, progress) {
    const y=267;
    draw.path([[73,y],[743,y]]);
    draw.path([[73,296],[743,296]]);
    morsePulses.forEach(([offset, mark],index)=>{
      const x=[151,217,366,504,641][index];
      const active=progress>=offset;
      const color=active?signal:soft;
      if(mark==='.') draw.circle(x,y,6,color,true);
      else draw.path([[x-22,y],[x+22,y]],color,10);
      if(active&&progress<offset+(mark==='.'?.028:.058)) draw.circle(x,y,18,accent);
    });
    for (const [x,letter,offset] of [[187,'M',.44],[366,'E',.53],[504,'E',.61],[641,'T',.72]]) {
      if(progress>=offset) draw.text(letter,x,345,38);
    }
  },

  switchboard(ctx, draw, progress) {
    for(let col=0;col<5;col+=1) for(let row=0;row<3;row+=1) {
      const x=205+col*101, y=117+row*74;
      draw.circle(x,y,10,soft);
      draw.circle(x,y,4,soft,true);
    }
    const amount=limit((progress-.13)/.58);
    const plugX=205+404*amount, plugY=191+157*Math.sin(Math.PI*amount);
    ctx.beginPath();
    ctx.moveTo(205,191);
    ctx.bezierCurveTo(217,448,plugX-44,419,plugX,plugY);
    ctx.strokeStyle=accent;
    ctx.lineWidth=8;
    ctx.stroke();
    draw.circle(205,191,9,ink,true);
    draw.circle(plugX,plugY,10,signal,true);
    if(progress>.74) pulses(draw,609,191,progress,25);
  },

  rotary(ctx, draw, progress, number) {
    const points=[[143,245],[292,245],[340,172],[480,172],[529,245],[672,245]];
    const [x,y]=draw.travel(points,limit(progress/.73));
    draw.circle(x,y,8,signal,true);
    for(const center of [143,672]) {
      draw.circle(center,245,47);
      for(let index=0;index<10;index+=1) {
        const angle=(index+1)*Math.PI*2/10;
        draw.circle(center+32*Math.cos(angle),245+32*Math.sin(angle),4,soft);
      }
    }
    draw.text(number,143,348);
    if(progress>.49 && progress<1) pulses(draw,672,245,progress,44);
    if(progress===1) {
      draw.path([[647,245],[655,233],[663,261],[672,225],[681,258],[690,232],[698,245]],signal,4);
      draw.circle(672,245,54,signal);
    }
  },

  pager(ctx, draw, progress, number) {
    const [x,y]=draw.travel([[111,300],[302,299],[405,151],[585,244]],limit(progress/.72));
    draw.circle(x,y,8,signal,true);
    pulses(draw,405,151,progress,9);
    draw.rectangle(558,209,178,90,'#302a2b',true);
    draw.rectangle(568,225,160,36,'#d7e287',true);
    if(progress>.70) draw.text(number,648,243,22,'#25231e');
    draw.rectangle(691,273,26,7,soft,true);
  },

  sms(ctx, draw, progress) {
    const nodes=[[162,277],[310,208],[410,155],[510,208],[654,277]];
    const [x,y]=draw.travel(nodes,limit((progress-.16)/.58));
    draw.rectangle(x-11,y-8,22,16,signal,true);
    for(const [x,y] of nodes.slice(1,4)) {
      draw.circle(x,y,9,ink);
      draw.circle(x,y,3,soft,true);
    }
    draw.path([[388,348],[432,348]]);
    draw.text('GSM',410,371,16,soft);
  },

  messenger(ctx, draw, progress) {
    for(const [i,x] of [105,462].entries()) {
      draw.rectangle(x,157,253,163,i===1&&progress<.72?'#283441':'#385773',true);
      draw.rectangle(x,157,253,21,'#a9ccf1',true);
      draw.rectangle(x+222,163,6,7,'#294966',true);
      draw.rectangle(x+235,163,6,7,'#294966',true);
      for(let j=0;j<3;j+=1) {
        const width=(i===1&&progress<.72?12:148)-j*17;
        draw.rectangle(x+16,211+j*14,width,5,ink,true);
      }
    }
    const [x,y]=draw.travel([[260,259],[402,259],[402,284],[577,284]],limit((progress-.19)/.59));
    draw.rectangle(x-7,y-5,14,10,signal,true);
  },

  bubbles(ctx, draw, progress, data) {
    const x=114+438*limit((progress-.10)/.63);
    const y=data.kind==='receipt'?215:250;
    draw.path([[113,y],[711,y]],soft);
    draw.rectangle(x,y-18,113,36,signal,true);
    draw.path([[x+16,y-4],[x+93,y-4]],'#432837');
    draw.path([[x+16,y+4],[x+74,y+4]],'#432837');
    if(progress>.38) draw.path([[600,y+62],[610,y+71],[628,y+52]],ink,4);
    if(progress>.76) draw.path([[622,y+62],[632,y+71],[650,y+52]],signal,4);
  },

  voice(ctx, draw, progress) {
    const threshold=Math.round(46*progress);
    for(let i=0;i<46;i+=1) {
      const amplitude=9+38*Math.abs(Math.sin(i*.51)*Math.cos(i*.18));
      draw.path([[100+i*13,252-amplitude],[100+i*13,252+amplitude]],i<=threshold?signal:soft,4);
    }
    if(progress>.76) draw.circle(700,252,12,ink);
  },

  video(ctx, draw, progress) {
    draw.rectangle(113,159,180,138);
    draw.rectangle(530,159,180,138);
    for(const center of [203,620]) draw.circle(center,228,20,soft);
    draw.path([[293,228],[530,228]]);
    if(progress<.76) pulses(draw,620,228,progress,24);
    else draw.path([[607,215],[633,241],[620,228],[633,215],[607,241]],signal,3);
  },

  group(ctx, draw, progress) {
    draw.circle(177,241,27,ink);
    for(const y of [139,241,343]) {
      const [x,headY]=draw.travel([[204,241],[427,241],[480,y],[679,y]],limit((progress-.04)/.72));
      draw.circle(x,headY,6,signal,true);
      draw.circle(680,y,18,soft);
    }
  },

  location(ctx, draw, progress) {
    for(let i=0;i<5;i+=1) draw.path([[148,147+i*45],[660,147+i*45]],soft);
    for(let i=0;i<7;i+=1) draw.path([[166+i*79,126],[166+i*79,343]],soft);
    const [x,y]=draw.travel([[169,324],[329,324],[329,192],[562,192],[562,237]],limit(progress/.78));
    draw.circle(x,y-11,13,signal,true);
    draw.path([[x-10,y-3],[x,y+12],[x+10,y-3]],signal,3);
  },

  spatial(ctx, draw, progress) {
    for(let i=0;i<4;i+=1) {
      const origin=194+i*118;
      const height=172-i*16, y=249-height/2;
      const color=i<=Math.floor(progress*4)?signal:soft;
      draw.path([[origin-54,y+19],[origin+65,y],[origin+65,y+height],[origin-54,y+height+19],[origin-54,y+19]],color);
    }
    const [x,y]=draw.travel([[128,297],[310,277],[491,237],[703,195]],limit(progress/.81));
    draw.circle(x,y,8,ink,true);
  },

  representative(ctx, draw, progress, data) {
    const delegated=data.kind==='agent';
    draw.path([[382,106],[382,373]],soft);
    draw.rectangle(437,118,247,114,soft);
    draw.rectangle(437,269,247,114,soft);
    draw.circle(549,174,25,delegated?signal:soft,true);
    draw.circle(549,326,25,ink);
    const points=delegated?[[125,246],[321,246],[390,174],[549,174],[659,175],[659,312]] :
      [[125,246],[321,246],[390,326],[603,326]];
    const [x,y]=draw.travel(points,limit((progress-.1)/.65));
    draw.circle(x,y,8,signal,true);
    if(progress>.76) {
      draw.path([[608,318],[623,318]],ink,3);
      draw.path([[608,329],[636,329]],ink,3);
    }
  },

  intent(ctx, draw, progress) {
    const center=410+108*limit((progress-.15)/.79);
    const reveal=limit((progress-.19)/.45);
    for(let i=0;i<5;i+=1) {
      const phase=i*.43;
      const contour=[];
      for(let step=0;step<=82;step+=1) {
        const angle=step*Math.PI*2/82;
        const round=59+i*14;
        const bend=round+reveal*(15*Math.cos(3*angle+phase)+10*Math.sin(angle*2-phase));
        contour.push([center+Math.cos(angle)*bend*(1.47-i*.08),249+Math.sin(angle)*bend]);
      }
      draw.path(contour,i%2?soft:signal,1.8);
    }
    if(progress<.40) for(let i=0;i<4;i+=1) draw.rectangle(110,194+i*26,99-i*13,4,soft,true);
    if(progress>.76) draw.circle(647,250,7,ink,true);
  }
};

function pulses(draw,x,y,progress,minimum) {
  for(let i=0;i<3;i+=1) {
    const amount=(progress*3.7+i/3)%1;
    draw.circle(x,y,minimum+amount*57,i===1?signal:soft,false,1.6);
  }
}

export function paintTransmission(canvas, kind, progress, value = '') {
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(canvas.width/820,0,0,canvas.height/462,0,0);
  ctx.clearRect(0,0,820,462);
  ctx.lineCap='round';
  ctx.lineJoin='round';
  const draw=pen(ctx);
  const chosen=['modern','receipt'].includes(kind)?'bubbles': ['agent','direct'].includes(kind)?'representative':kind;
  scenes[chosen](ctx,draw,progress,chosen==='representative' || chosen==='bubbles'?{kind}:value);
}

