// Coordinates refer to the Wikimedia photograph's original 1250 × 938 crop.
const nokia = [
  { part:5, x:11.95, y:60.3, depth:1, asset:'cover' },
  { part:4, x:28.3, y:62.35, depth:2, asset:'chassis' },
  { part:3, x:90.05, y:56.3, depth:3, asset:'battery' },
  { part:2, x:44, y:62.15, depth:4, asset:'board' },
  { part:1, x:58.8, y:62.05, depth:5, asset:'lcd' },
  { part:6, x:30.3, y:22.1, depth:6, asset:'keymat' },
  { part:0, x:74, y:62.3, depth:7, asset:'face' }
];

// The teardown specimens are photographed face-on. This is an exploded projection,
// so the layers stay on a common axis rather than imitating a perspective orbit.
const spread = [8.2,35.2,22.2,48.7,62.4,76.5,91.2];
const stages = [0,.25,.11,.38,.47,.40,.22];
const degrees = [0,0,0,0,0,-90,0];
const clamp = amount => Math.max(0,Math.min(1,amount));
const ease = amount => amount*amount*(3-2*amount);

export function nokiaLayout(percent) {
  const fraction = percent/100;
  return nokia.map(({part,x,y,depth},index)=>{
    const separation = ease(clamp((fraction-stages[index])/(1-stages[index])));
    const center = 50 + (spread[index]-50)*separation;
    const vertical = depth === 3 ? 50 + 5*separation : 51;
    const scale=1-.20*ease(clamp((fraction-.18)/.82));
    return {part, x:center, y:vertical, sourceX:x, sourceY:y, dx:center-x, dy:vertical-y, rotation:degrees[index], scale};
  });
}

export function nokiaLayers(selected) {
  return nokia.map(({part,x,y,depth,asset},index)=>`<i class="nokia-component ${part===selected?'layer-current':''}" data-component-layer="${index}" style="--source-x:${x}%;--source-y:${y}%;z-index:${depth}" aria-hidden="true"><img class="photo-layer" alt="" src="./media/objects/nokia-part-${asset}.webp" draggable="false"></i>`).join('');
}

export function paintNokia(stage,amount) {
  const parts = nokiaLayout(amount);
  stage.dataset.exploded = amount;
  const selected = parts.find(part=>String(part.part)===stage.dataset.selected);
  stage.style.setProperty('--close-x',`${50-selected.sourceX}%`);
  stage.style.setProperty('--close-y',`${50-selected.sourceY}%`);
  stage.style.setProperty('--close-turn',`${selected.rotation}deg`);
  stage.style.setProperty('--specimen',1-clamp((amount-13)/25));
  stage.style.setProperty('--front-shift',`${(parts[6].x-50)*.3}%`);
  for (const [index,layer] of [...stage.querySelectorAll('[data-component-layer]')].entries()) {
    const part = parts[index];
    layer.style.transform = `translate(${part.dx}%,${part.dy}%) rotate(${part.rotation}deg) scale(${part.scale})`;
    const marker = stage.querySelector(`[data-part-marker="${part.part}"]`);
    marker?.style.setProperty('--x',`${part.x}%`);
    marker?.style.setProperty('--y',`${Math.min(93,part.y+29*part.scale)}%`);
  }
}

export const photography = {
  2000: { assembled:'objects/nokia-front.webp', opened:'nokia-layout', coords:[[89,80],[62,80],[48,80],[22,85],[35,80],[9,80],[75,80]],
    credit:'Multicherry / screw badluck / Ubcule · Wikimedia Commons', layers:true, source:'nokiaPhoto' },
  2026: { assembled:'products/phone-hero', opened:'products/phone-inside', coords:[null,[52,21],[63,42],[45,55],null],
    credit:'Original product rendering · exhibition design', source:'mobile', rendering:true },
  2040: { assembled:'products/glasses-hero', opened:'products/glasses-inside', coords:[[47,61],null,null,null], concept:true, rendering:true },
  2100: { assembled:'products/cuff-hero', opened:'products/cuff-inside', coords:[[65,57],null,null,[76,45]], concept:true, rendering:true }
};
