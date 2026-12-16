import { currentSetup } from './physical-scenes.mjs';
import { morseWord } from './early-devices.mjs';

// The on-screen stages a visitor actually meets after the physical setup, in order.
export const stageOrder = { 2000:[1,2,4], 2005:[1,3,4], 2040:[1,3,4] };
export const nextStage = (year,stage) => stageOrder[year][stageOrder[year].indexOf(stage)+1];

const returnToSetup = chapter => Object.assign(chapter,{ physical:chapter.physical-1, opened:false, stage:0 });

export function canStepBack(year,chapter) {
  if (chapter.busy || chapter.booting || chapter.completed) return false;
  return chapter.physical>0;
}

// One meaningful step back. Everything completed before it, and the message text, stays.
export function stepBack(year,chapter) {
  if (!canStepBack(year,chapter)) return false;
  chapter.signal='';
  chapter.justDone='';
  if (currentSetup(year,chapter)) { chapter.physical-=1; chapter.opened=false; return true; }
  if (year===1870 && (chapter.marks || chapter.morse.length)) {
    if (!chapter.marks) { chapter.morse.pop(); chapter.marks=morseWord[chapter.morse.length]; }
    chapter.marks=chapter.marks.slice(0,-1);
    return true;
  }
  if (year===1985 && chapter.digits) { chapter.digits=chapter.digits.slice(0,-1); return true; }
  if (year===1985 && chapter.book) { chapter.book=false; return true; }
  if (stageOrder[year]) {
    const at=stageOrder[year].indexOf(chapter.stage);
    if (at>0) { chapter.stage=stageOrder[year][at-1]; return true; }
  }
  if (year===2026 && chapter.choice) { chapter.choice=''; return true; }
  if (year===2100 && chapter.stage===1) { chapter.stage=0; return true; }
  returnToSetup(chapter);
  return true;
}

// The era starts over; the visitor's words are kept so nothing has to be typed twice.
export function restartChapter(fresh,chapter) {
  return Object.assign(fresh,{ visited:true, draft:chapter.draft, sample:chapter.sample, longMessage:chapter.longMessage });
}

const missed = {
  pen:['Almost. Bring the tip of the pen to the ink pot, inside the circle.','거의 됐어요. 펜촉을 잉크병의 원 안에 놓으세요.'],
  fold:['Keep going. Drag the right half further left, onto the circle.','조금 더요. 오른쪽 절반을 왼쪽 원까지 끄세요.'],
  post:['Almost. Drop the envelope on the slot of the post box.','거의 됐어요. 봉투를 우체통 투입구에 놓으세요.'],
  binding:['Drag the wire closer to the circle on the telegraph.','전선을 전신기의 원에 더 가까이 끌어 놓으세요.'],
  line:['Drag the cable closer to the circled socket.','전화선을 원이 표시된 소켓에 더 가까이 끌어 놓으세요.'],
  handset:['Lift the receiver a little higher, up to the circle.','수화기를 원까지 조금 더 들어 올리세요.'],
  'rear-cover':['Slide the cover a little further up.','덮개를 위로 조금 더 미세요.'],
  inspect:['Drag the phone a little further to the right.','휴대전화를 오른쪽으로 조금 더 끄세요.'],
  iec:['Drag the cable closer to the circled socket.','전원선을 원이 표시된 소켓에 더 가까이 끌어 놓으세요.'],
  ethernet:['Drag the cable closer to the circled socket.','인터넷 선을 원이 표시된 소켓에 더 가까이 끌어 놓으세요.'],
  authenticate:['Swipe a little further up, to the circle.','원까지 조금 더 위로 미세요.'],
  'view-ar':['Almost. Move the glasses onto the circle between the eyes.','거의 됐어요. 안경을 두 눈 사이의 원에 맞추세요.'],
  'position-tacit':['Almost. Move the ear piece onto the circle over the ear.','거의 됐어요. 기기를 귀 위의 원에 맞추세요.']
};

// What went wrong and what to do now, in one sentence. Earlier steps are never lost.
export function refusal(step,reason) {
  if (reason==='early') return ['Hold a little longer. Keep pressing until the circle fills.','조금 더 길게 누르세요. 원이 다 찰 때까지 떼지 마세요.'];
  if (reason==='off' || !step.to) return ['Click right on the highlighted part, then let go.','표시된 부분을 누른 다음 떼세요.'];
  if (reason==='tap') return ['This one is a drag. Press it, keep holding, and move it to the circle.','끌어야 하는 단계예요. 누른 채로 원까지 옮기세요.'];
  if (reason==='wrong') return ['That is the wrong socket. Use the one with the circle.','다른 소켓이에요. 원이 표시된 곳에 꽂으세요.'];
  return missed[step.id] || ['Almost. Let go when it is inside the circle.','거의 됐어요. 원 안에 들어왔을 때 손을 떼세요.'];
}
