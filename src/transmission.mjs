const line = (en, ko) => [en, ko];

const channels = {
  post: [4650,'postal','scene-letter',line('Atlantic packet mail','대서양 정기 우편선'),
    line('Handed to the post','우편 인계'),line('Between sorting offices','우편물 분류 및 이동'),line('At the destination','목적지 도착')],
  telegram: [3400,'morse','physical/chester-key',line('Wire service','유선 전신'),
    line('Invitation encoded as MEET','초대를 MEET로 변환'),line('Pulses cross the Atlantic cable','신호가 대서양 해저 케이블을 건넙니다'),line('MEET decoded and delivered','MEET 해독 및 전달')],
  operator: [4100,'switchboard','scene-exchange',line('Manual exchange','수동 교환국'),
    line('The operator takes your request','교환수가 요청을 받습니다'),line('The cord links two lines','코드로 두 회선을 연결합니다'),line('The other line rings','상대 회선의 벨이 울립니다')],
  call: [3750,'rotary','scene-rotary',line('Fixed telephone line','고정 전화 회선'),
    line('Dialled number received','다이얼 번호 접수'),line('International exchange routes the call','국제 교환국에서 통화 연결'),line('Recipient answers and hears the message','수신자가 전화를 받고 메시지를 듣습니다')],
  page: [3000,'pager','scene-pager',line('One-way paging','단방향 호출'),
    line('Callback number entered','회신 번호 입력'),line('A short radio broadcast','짧은 무선 송신'),line('The paged device lights up','호출기 화면이 켜집니다')],
  sms: [3400,'sms','products/nokia-surface',line('GSM message service','GSM 문자 서비스'),
    line('Sending on the handset','단말에서 발신 중'),line('Through compatible GSM services','호환 GSM 서비스를 거쳐 이동'),line('SMS reaches the destination handset','수신 단말에 문자 도착')],
  im: [2900,'messenger','scene-desktop',line('Internet messenger','인터넷 메신저'),
    line('Outgoing window','발신 대화창'),line('Across the messenger service','메신저 서비스를 거쳐 이동'),line('Window receives the invitation','대화창에 초대 도착')],
  read: [2520,'receipt','scene-touch',line('Mobile messaging','모바일 메신저'),
    line('Sending the invitation','초대 발신'),line('Delivered','도착'),line('Message reaches the destination','메시지 목적지 도착')],
  text: [2080,'modern','products/phone-surface',line('Direct message','직접 메시지'),
    line('Outgoing text','텍스트 발신'),line('Across the network','네트워크를 거쳐 이동'),line('At the destination','목적지 도착')],
  voice: [2800,'voice','products/phone-surface',line('Voice note','음성 메시지'),
    line('Voice note prepared','음성 메시지 준비'),line('Waveform carried as audio','파형을 음성 데이터로 전달'),line('Voice note delivered','음성 메시지 도착')],
  video: [3000,'video','products/phone-surface',line('Live video call','실시간 영상 통화'),
    line('Opening a live call','통화 요청'),line('Ringing','벨 울림'),line('Video connection established','영상 통화 연결')],
  group: [2400,'group','products/phone-surface',line('Group invitation','그룹 초대'),
    line('Posting to the group','그룹에 게시 중'),line('One message, several endpoints','하나의 메시지, 여러 수신자'),line('Posted in the group','그룹에 게시됨')],
  location: [2420,'location','products/phone-surface',line('Place invitation','장소 초대'),
    line('Pin attached','장소 핀 첨부'),line('Place travels with invitation','초대와 함께 장소 전송'),line('Place link sent','장소 링크 발신')],
  spatial: [3200,'spatial','products/glasses-surface',line('Speculative · spatial invitation','가상 · 공간 초대'),
    line('Approved invitation','승인한 초대'),line('Crossing the spatial field','공간을 지나 이동'),line('Invitation reaches the spatial inbox','공간 받은편지함에 초대 도착')],
  agent: [3600,'agent','scene-relay',line('Speculative · representation','가상 · 디지털 대리'),
    line('Invitation to the representative','대리인에게 초대 발신'),line('Limited forwarding permission','제한된 전달 권한'),line('Forwarded to the destination','목적지로 전달됨')],
  direct: [3100,'direct','scene-relay',line('Speculative · direct channel','가상 · 직접 채널'),
    line('A private invitation','개인 초대'),line('Direct mailbox route','받는 사람의 보관함으로 전달'),line('Delivered to the mailbox','수신함에 도착')],
  intent: [3980,'intent','products/cuff-surface',line('Speculative · selected intention','가상 · 선택한 의도'),
    line('Selected words and tone','선택한 말과 어조'),line('Intention takes a new form','의도가 새로운 형태로 변환'),line('Intention reaches the destination','의도가 목적지에 도착')]
};

export function transmissionFor(year, method) {
  const key = year === 2015 ? 'read' : method === 'assisted' ? 'spatial' : method;
  const [duration,kind,art,title,depart,relay,arrive] = channels[key];
  return { duration, kind, art, title, phases: [depart, relay, arrive] };
}

export const morsePulses = [[.30,'-'],[.39,'-'],[.49,'.'],[.57,'.'],[.65,'-']];

export function createTransmission({ sample, cue, finish }) {
  let animation, index, events, started, duration, paused;
  function paint(now) {
    const progress = Math.min(1, Math.max(0, (now-started)/duration));
    sample(progress);
    while (index < events.length && events[index][0] <= progress) cue(events[index++][1]);
    if (progress === 1) {
      animation = undefined;
      finish(false);
    } else animation = requestAnimationFrame(paint);
  }
  function play(spec,cues) {
    duration=spec.duration;
    events=cues;
    paused=undefined;
    index = 0;
    started = performance.now();
    paint(started);
  }
  function pause() {
    if (animation===undefined) return;
    cancelAnimationFrame(animation);
    animation=undefined;
    paused=performance.now()-started;
  }
  function resume() {
    if (paused===undefined) return;
    started=performance.now()-paused;
    paused=undefined;
    animation=requestAnimationFrame(paint);
  }
  function stop() {
    if (animation === undefined && paused===undefined) return;
    cancelAnimationFrame(animation);
    animation = undefined;
    paused=undefined;
    finish(true);
  }
  return { play, stop, pause, resume };
}
