import { fictionalNumber } from './session.mjs';
import { button } from './devices.mjs';

export const dialPoints=[[78,26],[61,13],[43,14],[25,21],[14,38],[14,57],[21,74],[38,86],[56,86],[74,76]];
export function dialLimit(value) {
  const [x,y]=dialPoints['1234567890'.indexOf(value)];
  const from=Math.atan2(y-50,x-50)*180/Math.PI;
  return (28-from+360)%360;
}

export function rotaryArtifact(chapter,t) {
  const next=chapter.book && fictionalNumber.startsWith(chapter.digits) ? fictionalNumber[chapter.digits.length] : undefined;
  return `<div class="rotary-specimen">
    <img src="./media/${chapter.opened && !chapter.delivery?'objects/rotary-bed.webp':'physical/rotary-open.jpg'}" alt="${t('Model 500 rotary telephone with the receiver lifted','수화기를 든 모델 500 회전식 전화기')}" draggable="false">
    ${chapter.opened && !chapter.delivery?`<div class="photo-dial" data-dial>
      <img src="./media/objects/rotary-wheel.webp" alt="" draggable="false">
      ${dialPoints.map(([x,y],i)=>button('digit',`<span class="sr-only">${t('Dial','다이얼')} ${'1234567890'[i]}</span>`,'dial-digit','1234567890'[i],`style="--x:${x}%;--y:${y}%" ${next==='1234567890'[i]?'data-next-digit':''}`)).join('')}
    </div><i class="photo-stop" aria-hidden="true"></i>`:''}
  </div>`;
}

export function telegraphArtifact(t,interactive,signals=0) {
  return `<div class="key-specimen">
    <img src="./media/objects/chester-base.webp" alt="${t('Chester straight telegraph key with brass lever and terminal screws','황동 레버와 나사 단자가 달린 체스터 전신 키')}" draggable="false">
    ${interactive?`<button type="button" class="key-knob" data-morse-key aria-keyshortcuts="Enter" aria-describedby="morse-prompt" aria-label="${t('Depress the telegraph lever','전신 레버 누르기')}">
      <i class="lever-halo ${signals===0?'first-signal':''}" aria-hidden="true"></i><i class="lever-timing" aria-hidden="true"><b></b></i>
    </button>`: ''}
    <img class="lever-photograph" src="./media/objects/chester-arm.webp" alt="" draggable="false"><img class="key-pivot" src="./media/objects/chester-pivot.webp" alt="" draggable="false">
  </div>`;
}
