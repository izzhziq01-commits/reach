// "In everyday life." — an optional photographic contact sheet under each era's device.
// Native horizontal scrolling with scroll snap; buttons, mouse drag, keys and a position count are small additions.
import { escape } from './devices.mjs';
import { gallery, galleryAbout, galleryKinds, galleryNotes } from './gallery-data.mjs';

const pad = n => String(n).padStart(2, '0');
const arrow = d => `<svg viewBox="0 0 20 20" width="20" height="20" fill="none" aria-hidden="true"><path d="${d < 0 ? 'M12.5 4.5 7 10l5.5 5.5' : 'M7.5 4.5 13 10l-5.5 5.5'}" stroke="currentColor" stroke-width="1.5"/></svg>`;
const DISPLAY_HEIGHT = 400; // the largest rendered photo height in CSS pixels, used for `sizes`

export function galleryView(year, t, onward) {
  const items = gallery[year];
  if (!items?.length) return '';
  const n = items.length;
  const note = galleryNotes[year];
  // Where an era mixes photographs with other kinds of image, every frame is labelled so captions line up.
  const labelled = items.some(item => galleryKinds[item.kind]);
  const slides = items.map((item, i) => {
    const ratio = item.w / item.h;
    const kind = galleryKinds[item.kind] || (labelled ? ['Photograph', '사진'] : null);
    const license = item.licenseUrl ? `<a href="${escape(item.licenseUrl)}" target="_blank" rel="noreferrer">${escape(item.license)}</a>` : escape(item.license);
    const source = item.source ? ` · <a href="${escape(item.source)}" target="_blank" rel="noreferrer">${t('Source', '출처')}</a>` : '';
    const base = `./media/gallery/${item.id}`;
    return `<figure class="gallery-item" role="group" aria-roledescription="${t('slide', '슬라이드')}" aria-label="${t(`${i + 1} of ${n}`, `${n}장 중 ${i + 1}번째`)}" style="--r:${ratio.toFixed(4)}" data-kind="${item.kind}">
      <div class="gallery-frame" data-missing="${t('Image unavailable', '이미지를 불러올 수 없습니다')}"><img src="${base}-s.webp" srcset="${base}-s.webp ${item.w}w, ${base}-l.webp ${item.wl}w" sizes="${Math.round(ratio * DISPLAY_HEIGHT)}px" width="${item.w}" height="${item.h}" alt="" loading="lazy" decoding="async" draggable="false"></div>
      <figcaption>${kind ? `<span class="gallery-kind">${t(...kind)}</span>` : ''}<span class="gallery-caption">${t(item.en, item.ko)}</span><small class="gallery-credit">${escape(item.credit)} · ${license}${source}</small></figcaption>
    </figure>`;
  }).join('');
  return `<section class="gallery shell" data-gallery="${year}" aria-roledescription="${t('carousel', '캐러셀')}" aria-labelledby="gallery-title">
    <div class="gallery-head">
      <h2 id="gallery-title">${t('In everyday life.', '일상 속의 소통')}</h2>
      <p class="gallery-note">${note ? t(...note) : ''}</p>
      <div class="gallery-controls">
        <span class="gallery-more">${t('More photographs', '사진 더 보기')}</span>
        <span class="gallery-count" aria-hidden="true"><b data-gallery-index>01</b> / ${pad(n)}</span>
        <button type="button" class="gallery-step" data-gallery-step="-1" aria-label="${t('Previous photograph', '이전 사진')}" disabled>${arrow(-1)}</button>
        <button type="button" class="gallery-step" data-gallery-step="1" aria-label="${t('Next photograph', '다음 사진')}">${arrow(1)}</button>
      </div>
    </div>
    <div class="gallery-track" tabindex="0" role="group" aria-label="${t(`Photographs, ${n} in total. Use the arrow keys to move.`, `사진 ${n}장. 화살표 키로 이동하세요.`)}">${slides}</div>
    <div class="gallery-foot"><button type="button" class="button quiet" data-action="to-device">${onward ? t('↑ Back to the result', '↑ 결과로 돌아가기') : t('↑ Back to the device', '↑ 기기로 돌아가기')}</button>${galleryAbout[year] ? `<p class="gallery-about">${t(...galleryAbout[year])}</p>` : ''}${onward ? `<button type="button" class="button primary" data-action="advance">${onward.label}</button>` : ''}</div>
    <p class="sr-only" role="status" aria-live="polite" data-gallery-status data-template="${t('Photograph {i} of {n}', '{n}장 중 {i}번째 사진')}"></p>
  </section>`;
}

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const parts = el => {
  const section = el?.closest?.('[data-gallery]');
  return section && { section, track: section.querySelector('.gallery-track'), items: [...section.querySelectorAll('.gallery-item')] };
};
const atEnd = track => track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
const offsetOf = (track, item) => item.getBoundingClientRect().left - track.getBoundingClientRect().left - (parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0);
function nearest({ track, items }) {
  if (atEnd(track) && track.scrollLeft > 0) return items.length - 1;
  let best = 0, distance = Infinity;
  items.forEach((item, i) => { const d = Math.abs(offsetOf(track, item)); if (d < distance) { distance = d; best = i; } });
  return best;
}

const states = new WeakMap(); // per rendered track: pending target and last announced slide
const stateOf = track => { if (!states.has(track)) states.set(track, { pending: null, settled: 0, frame: 0 }); return states.get(track); };

function paint(g, index, settled) {
  const { section, track, items } = g;
  section.querySelector('[data-gallery-index]').textContent = pad(index + 1);
  if (!settled) return;
  const [prev, next] = section.querySelectorAll('[data-gallery-step]');
  const focused = document.activeElement;
  prev.disabled = track.scrollLeft <= 1;
  next.disabled = atEnd(track);
  // A control that disables itself under focus hands focus to its partner.
  if (focused === prev && prev.disabled) next.focus({ preventScroll: true });
  if (focused === next && next.disabled) prev.focus({ preventScroll: true });
  const st = stateOf(track);
  if (st.settled !== index && st.user) {
    const status = section.querySelector('[data-gallery-status]');
    status.textContent = status.dataset.template.replace('{i}', index + 1).replace('{n}', items.length);
  }
  st.settled = index;
}

function goTo(g, index) {
  const { track, items } = g;
  const target = Math.max(0, Math.min(items.length - 1, index));
  const st = stateOf(track);
  st.pending = target; st.user = true;
  paint(g, target, false);
  track.scrollBy({ left: offsetOf(track, items[target]), behavior: reduced() ? 'auto' : 'smooth' });
}
const step = (g, delta) => goTo(g, (stateOf(g.track).pending ?? nearest(g)) + delta);

function settle(track) {
  const g = parts(track);
  if (!g) return;
  stateOf(track).pending = null;
  paint(g, nearest(g), true);
}

// Delegated once on the app root, so the listeners survive every re-render.
export function initGallery(root, { onInteract }) {
  let drag;
  const interact = () => onInteract?.();

  root.addEventListener('click', e => {
    if (drag?.moved) { e.preventDefault(); e.stopPropagation(); drag = undefined; return; }
    const button = e.target.closest('[data-gallery-step]');
    if (!button) return;
    interact();
    step(parts(button), Number(button.dataset.galleryStep));
  }, true);

  root.addEventListener('keydown', e => {
    if (!e.target.matches?.('.gallery-track')) return;
    const g = parts(e.target);
    const moves = { ArrowRight: 1, ArrowLeft: -1 };
    if (e.key in moves) { e.preventDefault(); interact(); step(g, moves[e.key]); }
    else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); interact(); goTo(g, e.key === 'Home' ? 0 : g.items.length - 1); }
  });

  // Mouse drag scrolls the track; touch and pens keep native panning.
  root.addEventListener('pointerdown', e => {
    const track = e.target.closest?.('.gallery-track');
    if (!track || e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('a')) return;
    drag = { track, id: e.pointerId, x: e.clientX, left: track.scrollLeft, moved: false };
    interact();
  });
  root.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 4) {
      drag.moved = true;
      drag.track.setPointerCapture(e.pointerId);
      drag.track.classList.add('dragging');
    }
    if (drag.moved) drag.track.scrollLeft = drag.left - dx;
  });
  const release = e => {
    if (!drag || drag.id !== e.pointerId) return;
    const { track, moved } = drag;
    track.classList.remove('dragging');
    if (moved) {
      const g = parts(track);
      // Let the release settle on the nearest photograph, leaning toward the drag direction.
      const lean = Math.sign(drag.left - track.scrollLeft);
      const here = nearest(g);
      const offset = offsetOf(track, g.items[here]);
      goTo(g, here + (lean > 0 && offset < -24 ? 1 : lean < 0 && offset > 24 ? -1 : 0));
      setTimeout(() => { if (drag?.track === track) drag = undefined; }, 0);
    } else drag = undefined;
  };
  root.addEventListener('pointerup', release);
  root.addEventListener('pointercancel', release);

  root.addEventListener('wheel', e => {
    if (e.target.closest?.('.gallery-track') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) { stateOf(e.target.closest('.gallery-track')).user = true; interact(); }
  }, { passive: true });
  root.addEventListener('touchstart', e => {
    if (e.target.closest?.('.gallery-track')) { stateOf(e.target.closest('.gallery-track')).user = true; interact(); }
  }, { passive: true });

  // Keyboard focus counts as intent; a click's focus is already covered by the pointer handlers.
  root.addEventListener('focusin', e => {
    if (e.target.closest?.('[data-gallery]') && e.target.matches(':focus-visible')) interact();
  });

  // The position count follows the scroll live; buttons and announcements wait for the scroll to settle.
  root.addEventListener('scroll', e => {
    const track = e.target;
    if (!track.classList?.contains('gallery-track')) return;
    const st = stateOf(track);
    if (st.pending === null) {
      cancelAnimationFrame(st.frame);
      st.frame = requestAnimationFrame(() => { const g = parts(track); if (g) paint(g, nearest(g), false); });
    }
    if (!('onscrollend' in window)) { clearTimeout(st.timer); st.timer = setTimeout(() => settle(track), 140); }
  }, true);
  root.addEventListener('scrollend', e => { if (e.target.classList?.contains('gallery-track')) settle(e.target); }, true);

  // A missing file leaves its frame, size and caption in place.
  root.addEventListener('error', e => {
    if (e.target.tagName === 'IMG' && e.target.closest('.gallery-frame')) e.target.closest('.gallery-frame').classList.add('missing');
  }, true);
}

// render() replaces the page; these keep the gallery where the visitor left it.
export function captureGallery(root) {
  const section = root.querySelector('[data-gallery]');
  if (!section) return null;
  const active = document.activeElement;
  const focus = !section.contains(active) ? null : active.matches('.gallery-track') ? 'track' : active.dataset.galleryStep ?? null;
  return { year: section.dataset.gallery, left: section.querySelector('.gallery-track').scrollLeft, focus };
}
export function restoreGallery(root, snapshot) {
  const section = root.querySelector('[data-gallery]');
  if (!section) return false;
  const track = section.querySelector('.gallery-track');
  if (snapshot && snapshot.year === section.dataset.gallery && snapshot.left) {
    track.style.scrollBehavior = 'auto';
    track.scrollLeft = snapshot.left;
    track.style.scrollBehavior = '';
  }
  const g = parts(track);
  const index = nearest(g);
  stateOf(track).settled = index;
  paint(g, index, true);
  if (!snapshot?.focus || snapshot.year !== section.dataset.gallery) return false;
  const target = snapshot.focus === 'track' ? track : section.querySelector(`[data-gallery-step="${snapshot.focus}"]`);
  target?.focus({ preventScroll: true });
  return Boolean(target);
}
