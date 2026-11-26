import { eras } from './archive.mjs';

export const fictionalNumber = '5550135';
export const idleCutoff = 5000;

export function createSession() {
  return { view: 'home', index: 0, mode: 'use', message: '', originalLetter: '', profile: { sender:'', recipient:'' },
    chapters: Array.from({length: eras.length}, () => ({
      visited: false, completed: false, actions: 0, active: 0, method: '', delivery: null,
      discoveries: [], stage: 0, draft: '', sent: '', digits: '', book: false,
      pending: null, attachment: '', signal: '', component: 0, explode: 0, pagerDoor: 0, isolate: false, zoom: false, tone: '', morse: [], physical: 0, booting: false, marks:'', opened:false
    })) };
}

export function measureAction(state, time, previous) {
  state.actions += 1;
  if (previous !== null) {
    const interval = time - previous;
    if (interval >= 0 && interval <= idleCutoff) state.active += interval;
  }
}

const keys = { '1': '.,?!1', '2': 'ABC2', '3': 'DEF3', '4': 'GHI4', '5': 'JKL5',
  '6': 'MNO6', '7': 'PQRS7', '8': 'TUV8', '9': 'WXYZ9', '0': ' 0', '*': '*+-', '#': '#@' };
export const keyLabels = Object.fromEntries(Object.entries(keys).map(([key, characters]) => [key, characters.replace(key, '').trim()]));
keyLabels['0'] = 'SPACE';
export function tap(state, key, now) {
  const choices = keys[key];
  if (!choices) return;
  const current = state.pending;
  const repeat = current?.key === key && now - current.time < 850;
  const position = repeat ? (current.position + 1) % choices.length : 0;
  if (!repeat && state.draft.length >= 160) return;
  state.draft = (repeat ? state.draft.slice(0, -1) : state.draft) + choices[position];
  state.pending = { key, time: now, position };
}

export function backspace(state) {
  state.draft = [...state.draft].slice(0, -1).join('');
  state.pending = null;
}

export function seconds(milliseconds) {
  return (milliseconds / 1000).toFixed(1);
}

export function progress(chapter) {
  if (chapter.completed) return 'completed';
  return chapter.visited ? 'visited' : 'unexplored';
}
