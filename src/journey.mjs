const minute=60;
export const day=24*60*minute;
export const postalRoute = {
  from:['Liverpool','리버풀'],
  to:['Boston','보스턴'],
  address:['No. 7, Federal St.','Boston, Mass.','United States'],
  stops:[
    {day:0, title:['Posted in Liverpool','리버풀에서 발송']},
    {day:1, title:['Aboard the Cunard packet','쿠나드 우편선에 실림']},
    {day:8, title:['Crossing the Atlantic','대서양 횡단 중']},
    {day:12, title:['Mails exchanged at Halifax','핼리팩스에서 우편 교환']},
    {day:14, title:['Delivered in Boston','보스턴에서 배달']}
  ]
};
export const nextPostalStop=elapsed=>postalRoute.stops.reduce((last,stop,i)=>elapsed>=stop.day*day?i:last,0);
export const postalDay=(days,lang)=>lang==='ko'?days+'일차':'Day '+String(days).padStart(2,'0');
const durations={1850:postalRoute.stops.at(-1).day*day,1870:20*minute,1985:12,2000:10,2005:3,2026:2,2040:1,2100:0};

export function scenarioFor(year,method) {
  const live=year===1985 || method==='video';
  return {seconds:method==='video'?8:durations[year],live,fiction:year>2026,year};
}

export const eventNames=[['Dispatched','발신'],['In transit','전송 중'],['Delivered','도착']];
export const callNames=[['Dialled','전화 걸기'],['Routing and ringing','연결 및 벨 울림'],['Connected · message heard','연결 · 메시지 전달']];

export function formatDuration(seconds,lang='en',long=false) {
  if (!seconds) return lang==='ko'?'즉시':'Instant';
  const units=[[day,'d','일'],[3600,'h','시간'],[minute,'m','분'],[1,'s','초']];
  const terms=[];
  for (const [size,en,ko] of units) {
    const count=Math.floor(seconds/size);
    if (count) {
      const units={d:'day',h:'hour',m:'minute',s:'second'};
      terms.push(String(count)+(lang==='ko'?ko:long?' '+units[en]+(count===1?'':'s'):en));
    }
    seconds%=size;
  }
  return terms.join(' ');
}

