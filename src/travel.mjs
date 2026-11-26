export const chargeDuration = 1200;
export const crossingDuration = 780;
const ease = value => value * value * (3 - 2 * value);
const clamp = value => Math.max(0, Math.min(1, value));

export function calendarAt(eras, position) {
  const left = Math.floor(position);
  const right = Math.min(eras.length - 1,left + 1);
  return Math.round(eras[left].year + (eras[right].year - eras[left].year) * (position - left));
}

export function createTraveler({ paint, land, clear }, schedule = {
  now: () => performance.now(),
  request: callback => requestAnimationFrame(callback),
  cancel: id => cancelAnimationFrame(id)
}) {
  let state = 'idle';
  let held = false;
  let frame;
  let start;
  let refund;
  let trip;

  function update(now) {
    frame = undefined;
    if (state === 'charging') {
      const charge = refund ? refund.from * (1-ease(clamp((now-start)/refund.duration))) :
        clamp((now-start)/chargeDuration);
      if (refund && charge === 0) return idle();
      if (!refund && charge === 1) {
        start = now;
        state = 'transitioning';
        paint(trip, state, 0);
      } else paint(trip, refund ? 'reversing' : state, charge);
    } else if (state === 'transitioning') {
      const progress = clamp((now-start)/crossingDuration);
      paint(trip,state,ease(progress));
      if (progress === 1) return arrive();
    }
    frame = schedule.request(update);
  }

  function idle() {
    state = 'idle';
    refund = undefined;
    clear();
  }

  function arrive() {
    const destination = trip;
    state = 'waiting-for-release';
    clear();
    land(destination);
    if (!held) state = 'idle';
  }

  function press(destination) {
    if (state !== 'idle') return false;
    trip = destination;
    held = true;
    refund = undefined;
    start = schedule.now();
    state = 'charging';
    update(start);
    return true;
  }

  function release() {
    if (!held) return;
    held = false;
    if (state === 'waiting-for-release') {
      state = 'idle';
    } else if (state === 'charging') {
      const now = schedule.now();
      const progress = clamp((now-start)/chargeDuration);
      if (progress === 1) {
        start = now;
        state = 'transitioning';
        paint(trip,state,0);
      } else {
        refund = {from:progress,duration:150+160*progress};
        start = now;
      }
    }
  }

  function interrupt() {
    if (frame !== undefined) schedule.cancel(frame);
    frame = undefined;
    held = false;
    if (state === 'transitioning') arrive();
    else idle();
  }

  return { press, release, interrupt, state: () => state,
    active: () => state === 'charging' || state === 'transitioning', held: () => held };
}
