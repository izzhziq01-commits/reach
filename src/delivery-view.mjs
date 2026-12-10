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

export function deliveryPanel(era,state,t) {
  const {live,seconds,fiction}=state.delivery;
  return `<article class="delivery-result" data-delivered role="status">
    <h2>${live?t('Connected · message heard','연결 · 메시지 전달'):t('Message delivered','메시지 도착')}</h2>
    <p>${live?t('Simulated connection time','시뮬레이션 연결 시간'):t('Simulated delivery time','시뮬레이션 전달 시간')} <strong>${formatDuration(seconds,t('en','ko'),true)}</strong></p>
    <small>${fiction?t('Speculative scenario','가상 시나리오'):era.year===1850?routeLabel(t)+' · '+t('Illustrative packet-mail trip','우편선 여정 예시'):t('Illustrative scenario','예시 시나리오')}</small>
    <div class="explore-invite">
      <p>${era.future?t('How might this device work?','이 기기는 어떻게 작동할까요?'):t('How did your message travel?','메시지는 어떻게 전달되었을까요?')}</p>
      <button type="button" class="button explore-inside" data-action="mode" data-value="inside">${t('Explore inside', era.year===1850?'편지 구성 살펴보기':'기기 내부 살펴보기')}</button>
      <button type="button" class="button link-button" data-action="mode" data-value="compare">${t('Compare delivery times','전달 시간 비교')}</button>
    </div>
  </article>`;
}

export function timeComparison(chapters,eras,t,ending=false) {
  const scenarios=eras.map((era,i)=>chapters[i].delivery||scenarioFor(era.year));
  const longest=Math.max(...scenarios.map(item=>item.seconds));
  const position=seconds=>Math.log10(1+seconds)/Math.log10(1+longest)*100;
  const ticks=[[1,'1 s','1초'],[60,'1 min','1분'],[3600,'1 h','1시간'],[day,'1 day','1일']];
  const heading=ending?'h2':'h1';
  return `<section class="time-comparison delivery-comparison ${ending?'ending-comparison':''}" aria-labelledby="delivery-heading">
    <${heading} id="delivery-heading">${ending?t('Across eight eras','여덟 시대의 전달 시간'):t('How long did it take to reach someone?','상대에게 닿기까지 얼마나 걸렸을까요?')}</${heading}>
    <p>${routeLabel(t)} · ${t('Representative scenarios on a logarithmic time scale.','로그 시간 눈금으로 표시한 예시입니다.')}</p>
    ${ending?`<p class="replay-invite">${t('Select any era to experience it again.','다시 체험할 시대를 고르세요.')}</p>`:''}
    <ol>${eras.map((era,i)=>{
      const {seconds,live,fiction}=scenarios[i];
      const status=ending&&!chapters[i].completed?t('Not sent · scenario only','보내지 않음 · 시나리오 예시'):'';
      const label=[live?t('Connection time','연결 시간'):t('Delivery','전달'),fiction?t('Speculative','가상'):'',status].filter(Boolean).join(' · ');
      return `<li class="time-row" data-comparison-year="${era.year}" data-completed="${chapters[i].completed}" style="--order:${i}">
        ${ending?`<figure class="ending-thumbnail">${exhibitImage(era.year)}</figure>`:''}
        <div class="time-identity"><strong>${era.year}</strong><div>${deliveryTitle(era,t)}<small>${label}</small></div></div>
        <div class="delivery-scale" aria-hidden="true">${ticks.map(([value,en,ko])=>`<i style="left:${position(value)}%"><small>${t(en,ko)}</small></i>`).join('')}<b style="width:${position(seconds)}%"></b></div>
        <div class="time-total"><b>${formatDuration(seconds,t('en','ko'),ending)}</b></div>
        ${ending?`<button type="button" class="replay-era" data-action="replay" data-value="${i}" aria-label="${t(`Experience ${era.year} again`,`${era.year} 다시 체험하기`)} · ${deliveryTitle(era,t)}"><span>${t('Experience again','다시 체험')} ›</span></button>`:''}
      </li>`;
    }).join('')}</ol>
  </section>`;
}
