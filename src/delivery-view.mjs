import { day, formatDuration, postalRoute, scenarioFor } from './journey.mjs';

export const exhibitAssets = {
  1850:'scene-letter.jpg',
  1870:'objects/chester-key.webp',
  1985:'physical/rotary-open.jpg',
  2000:'objects/nokia-front.webp',
  2005:'products/desktop-front.webp',
  2026:'products/phone-hero.jpg',
  2040:'products/glasses-hero.jpg',
  2100:'products/cuff-hero.jpg',
};
const titles={
  2000:['Nokia 3310','노키아 3310'],
  2005:['Desktop Messenger','데스크톱 메신저'],
  2026:['Smartphone','스마트폰'],
};
export const deliveryTitle = (era,t) => t(...(titles[era.year]||era.title));
export const routeLabel = t => t(...postalRoute.from)+' → '+t(...postalRoute.to);
export const exhibitImage = (year, alt='') => `<img src="./media/${exhibitAssets[year]}" alt="${alt}" decoding="async">`;

export function deliveryPanel(era,state,t,cue) {
  const {live,seconds,fiction}=state.delivery;
  return `<article class="delivery-result" data-delivered>
    <div role="status"><h2>${live?t('Connected. Minji heard you','연결됐어요. 민지가 들었어요'):t('Message delivered to Minji','민지에게 도착했어요')}</h2>
    <strong class="delivery-duration">${formatDuration(seconds,t('en','ko'),true)}</strong>
    <p>${live?t('to connect the call. Simulated time.','만에 전화가 연결됐어요. 시뮬레이션 시간입니다.'):!seconds?t('Minji has it at once. Simulated time.','민지에게 바로 닿았어요. 시뮬레이션 시간입니다.'):t('to reach Minji. Simulated time.','만에 민지에게 닿았어요. 시뮬레이션 시간입니다.')} <small>${fiction?t('Speculative scenario','가상 시나리오'):era.year===1850?routeLabel(t)+' · '+t('Illustrative packet-mail trip','우편선 여정 예시'):t('Illustrative scenario','예시 시나리오')}</small></p></div>
    ${cue}
    <button type="button" class="button link-button again" data-action="restart-era">${t('Do this era again','이 시대 다시 하기')}</button>
  </article>`;
}

// The closing comparison; every row can be experienced again.
export function timeComparison(chapters,eras,t) {
  const scenarios=eras.map((era,i)=>chapters[i].delivery||scenarioFor(era.year));
  const longest=Math.max(...scenarios.map(item=>item.seconds));
  const position=seconds=>Math.log10(1+seconds)/Math.log10(1+longest)*100;
  const ticks=[[1,'1 s','1초'],[60,'1 min','1분'],[3600,'1 h','1시간'],[day,'1 day','1일']];
  return `<section class="time-comparison delivery-comparison ending-comparison" aria-labelledby="delivery-heading">
    <h2 id="delivery-heading">${t('Across eight eras','여덟 시대의 전달 시간')}</h2>
    <p>${routeLabel(t)} · ${t('Representative scenarios on a logarithmic time scale.','로그 시간 눈금으로 표시한 예시입니다.')}</p>
    <p class="replay-invite">${t('Select any era to experience it again.','다시 체험할 시대를 고르세요.')}</p>
    <ol>${eras.map((era,i)=>{
      const {seconds,live,fiction}=scenarios[i];
      const status=!chapters[i].completed?t('Not sent · scenario only','보내지 않음 · 시나리오 예시'):'';
      const label=[live?t('Connection time','연결 시간'):'',fiction?t('Speculative','가상'):'',status].filter(Boolean).join(' · ');
      return `<li class="time-row" data-comparison-year="${era.year}" data-completed="${chapters[i].completed}" style="--order:${i}">
        <figure class="ending-thumbnail">${exhibitImage(era.year)}</figure>
        <div class="time-identity"><strong>${era.year}</strong><div>${deliveryTitle(era,t)}<small>${label}</small></div></div>
        <div class="delivery-scale" aria-hidden="true">${ticks.map(([value,en,ko])=>`<i style="left:${position(value)}%"><small>${t(en,ko)}</small></i>`).join('')}<b style="width:${position(seconds)}%"></b></div>
        <div class="time-total"><b>${formatDuration(seconds,t('en','ko'),true)}</b></div>
        <button type="button" class="replay-era" data-action="replay" data-value="${i}" aria-label="${t(`Experience ${era.year} again`,`${era.year} 다시 체험하기`)} · ${deliveryTitle(era,t)}"><svg viewBox="0 0 24 16" aria-hidden="true"><path d="M1 8h21M15.5 1.5 22 8l-6.5 6.5"/></svg></button>
      </li>`;
    }).join('')}</ol>
  </section>`;
}
