export const morseWord = ['--', '.', '.', '-'];
export const dashThreshold = 285;
export const pulseSymbol = duration => duration < dashThreshold ? '.' : '-';
export const pageNumber = '5550135';

export function earlyDevice(year, s, {t,b,escape}) {
  const recipient=t('Minji','민지');
  if (year===1870) {
    const glyph = mark => mark==='.'?'·':'−';
    const ready = s.morse.length===morseWord.length;
    const expected = morseWord[s.morse.length]?.[s.marks.length];
    return `<div class="telegraph-work">
      <h2 class="dispatch-to">${t('Telegram to','받는 사람')} <span class="person-name">${recipient}</span></h2>
      <p class="morse-shortening">${t('This telegram sends MEET. Your full message carries forward.','이 전보는 MEET를 보냅니다. 원문은 다음 시대에 이어집니다.')}</p>
      <ol class="morse-guide" aria-label="${t('Morse code for MEET','MEET의 모스 부호')}">${[...'MEET'].map((letter,i)=>`
        <li class="${i<s.morse.length?'decoded':i===s.morse.length?'current':''}" ${i===s.morse.length?'aria-current="step"':''}>
          <strong>${letter}</strong><span>${[...morseWord[i]].map((mark,j)=>{
            const entered=i<s.morse.length || i===s.morse.length&&j<s.marks.length;
            const active=i===s.morse.length&&j===s.marks.length;
            return `<b class="${entered?'entered':active?'expected':''}" aria-label="${t(mark==='.'?'Dot':'Dash',mark==='-'?'선':'점')}">${glyph(mark)}</b>`;
          }).join('')}</span>
        </li>`).join('')}</ol>
      ${ready?b('transmit','MEET · Send telegram','MEET · 전보 보내기','morse-tape tape-send','telegram'):
        `<div class="morse-legend"><span><b>·</b> ${t('DOT · SHORT TAP','점 · 짧게 누르기')}</span><span><b>—</b> ${t('DASH · LONG HOLD','선 · 길게 누르기')}</span></div>
        <output class="morse-tape" aria-live="polite">${[...s.morse,s.marks].filter(Boolean).map(part=>[...part].map(glyph).join(' ')).join(' / ') || '······'}</output>
        <p id="morse-prompt" class="morse-prompt" role="status">${s.signal==='code'?`<span>${t('Try again.','다시 입력하세요.')}</span> `:''}${expected==='-'?t('Hold the ivory key for a dash.','긴 신호를 보내려면 상아색 손잡이를 길게 누르세요.'):t('Tap the ivory key for a dot.','짧은 신호를 보내려면 상아색 손잡이를 톡 누르세요.')}</p>
        <details class="morse-assist" ${s.morseAssist?'open':''}><summary>${t('Alternative controls','다른 입력 방법')}</summary>
          <p>${t('Tap or hold Enter on the key, or enter a signal below.','손잡이에 초점을 두고 Enter를 짧게 또는 길게 누르거나 아래 버튼을 사용하세요.')}</p>
          ${b('morse-mark','Dot','점','quiet','.')}${b('morse-mark','Dash','선','quiet','-')}
        </details>`}
    </div>`;
  }
  if (year===1920) {
    return `<div class="operator-work"><p class="dispatch-to">${t('Local exchange','지역 교환국')}</p>
      ${s.stage===0 ? b('stage','Lift the receiver','수화기 들기','primary','1') : `
      <blockquote>“${t('Number, please?','몇 번으로 연결할까요?')}”</blockquote>
      <p class="hint">${t('Ask the operator for Minji’s line.','교환수에게 민지의 회선으로 연결해 달라고 하세요.')}</p>${b('transmit','Connect me to Minji','민지에게 연결해 주세요','primary','operator')}`}
    </div>`;
  }
  return `<div class="pager-work"><p class="dispatch-to">${t('Paging service · Minji','호출 서비스 · 민지')}</p>
    <p class="hint">${t('Send a fictional number to the receiving pager.','수신 호출기로 가상의 번호를 보내세요.')}</p>
    <label class="field"><span>${t('Callback number','회신 번호')}</span><input data-field="digits" inputmode="numeric" pattern="[0-9]{7}" maxlength="7" value="${escape(s.digits)}" placeholder="5550135" autocomplete="off"></label>
    <div class="pager-keypad" role="group" aria-label="${t('Paging service keypad','호출 서비스 키패드')}">${[...'123456789', 'clear','0','erase'].map(key=>b('page-key',key==='clear'?'Clear':key==='erase'?'⌫':key,key==='clear'?'지우기':key==='erase'?'⌫':key,'quiet',key)).join('')}</div>
    <div class="row">${b('page-fill','Use exhibition number','전시용 번호 쓰기','quiet')}${b('transmit','Send page','호출 보내기','primary','page',s.digits.length===7?'':'disabled')}</div>
    ${s.signal==='number'?`<p role="status">${t('Use the fictional number 5550135.','가상 번호 5550135를 사용하세요.')}</p>`:''}</div>`;
}
