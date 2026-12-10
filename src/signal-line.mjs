import { eras } from './archive.mjs';
import { progress } from './session.mjs';

// Each era's stretch of the line is drawn in that era's own signal: ink, Morse, dial pulses, LCD pixels,
// data packets, a smooth carrier wave, points of light and, by 2100, almost nothing visible at all.
const wave = (step, amp) => { let d = 'M0 12'; for (let x = 0; x < 100; x += step) d += ` q${step/4} ${-amp} ${step/2} 0 t${step/2} 0`; return d; };
const pulses = () => { let d = 'M0 13'; for (let x = 6; x < 100; x += 12) d += ` H${x} V5 H${x+4} V13`; return d + ' H100'; };
const pixels = () => { let d = 'M0 15', y = 15; for (let x = 0; x < 100; x += 10) { y = y === 15 ? 9 : 15; d += ` H${x+10} V${y}`; } return d; };
const signals = {
  1850: { d: 'M0 13 C7 6 13 18 21 12 S33 6 41 13 S55 18 63 11 S77 7 85 13 S95 15 100 11', kind: 'ink' },
  1870: { d: 'M0 12 H100', kind: 'morse' },
  1985: { d: pulses(), kind: 'pulse' },
  2000: { d: pixels(), kind: 'pixel' },
  2005: { d: 'M0 12 H100', kind: 'packet' },
  2026: { d: wave(12.5, 6), kind: 'wave' },
  2040: { d: 'M0 12 H100', kind: 'light' },
  2100: { d: 'M0 12 H100', kind: 'trace' }
};

export function signalLine(s, t) {
  const label = state => state === 'completed' ? t('sent', '보냄') : state === 'unexplored' ? t('not visited', '아직 방문하지 않음') : t('visited', '방문함');
  return `<nav class="signal-line" aria-label="${t('Jump to an era', '시대로 바로 가기')}"><ol>${eras.map((era, i) => {
    const state = progress(s.chapters[i]);
    const here = s.index === i;
    const { d, kind } = signals[era.year];
    const name = t(...era.title);
    return `<li data-state="${state}" data-kind="${kind}" ${here ? 'data-here' : ''}>
      <button type="button" data-action="jump" data-value="${i}" ${here ? 'aria-current="step"' : ''} aria-label="${era.year} · ${name} · ${label(state)}">
        <svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path class="signal-ghost" pathLength="100" d="${d}"/><path class="signal-trace" d="${d}"/></svg>
        <span class="signal-year" aria-hidden="true">${era.year}</span>
        <span class="signal-name" aria-hidden="true">${name}</span>
      </button></li>`;
  }).join('')}</ol></nav>`;
}
