// Keeps the pen button out of the way of whatever else lives in the bottom-right
// corner. Prototypes often park their own round buttons there (help, settings,
// chat); when something fixed to the viewport sits where the pen would, the pen
// moves to the left of it instead of covering it.
//
// It only looks at things fixed (or sticky) to the viewport, so the pen never
// jumps as the page scrolls. Checking is a handful of hit tests at the pen's
// spot, and it only re-runs when the window resizes or elements come and go.

const EDGE = 16;
const PEN = 32;
// Space between the pen and what it steps aside for.
const GAP = 12;
// How close counts as overlapping.
const MARGIN = 6;
// A fixed thing bigger than this is a page-wide bar or backdrop, not a button.
const MAX_WIDGET_W = 360;
const MAX_WIDGET_H = 480;
const MAX_BUTTON = 160;
const MAX_PASSES = 4;
const RECHECK_MS = 300;

const isFixed = el => {
  const { position } = getComputedStyle(el);
  return position === 'fixed' || position === 'sticky';
};

// The nearest fixed ancestor (or the element itself).
function fixedAncestor(el) {
  for (let node = el; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
    if (isFixed(node)) return node;
  }
  return null;
}

// What to avoid for a hit element: the whole fixed widget if it is a reasonable
// size, else just the element when it is button-sized, else nothing.
function footprint(el) {
  const fixed = fixedAncestor(el);
  if (!fixed) return null;
  const widget = fixed.getBoundingClientRect();
  if (widget.width <= MAX_WIDGET_W && widget.height <= MAX_WIDGET_H) return widget;
  const own = el.getBoundingClientRect();
  return own.width <= MAX_BUTTON && own.height <= MAX_BUTTON ? own : null;
}

function overlapping(box) {
  const rects = [];
  const seen = new Set();
  for (const fx of [0.1, 0.5, 0.9]) {
    for (const fy of [0.1, 0.5, 0.9]) {
      const x = box.left + (box.right - box.left) * fx;
      const y = box.top + (box.bottom - box.top) * fy;
      for (const el of document.elementsFromPoint(x, y)) {
        if (el === document.documentElement || el === document.body || seen.has(el)) continue;
        seen.add(el);
        if (el.closest('[data-wireframe-ui]')) continue;
        const rect = footprint(el);
        if (!rect || rect.width === 0 || rect.height === 0) continue;
        const touches = rect.left < box.right && rect.right > box.left && rect.top < box.bottom && rect.bottom > box.top;
        if (touches) rects.push(rect);
      }
    }
  }
  return rects;
}

/**
 * How far from the right edge the pen should sit, in pixels: 16 when the corner
 * is free, more when something fixed is in the way.
 */
export function measurePenRight(bottomOffset) {
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  let right = EDGE;
  for (let pass = 0; pass < MAX_PASSES; pass += 1) {
    const box = {
      left: width - right - PEN - MARGIN,
      right: width - right + MARGIN,
      top: height - bottomOffset - PEN - MARGIN,
      bottom: height - bottomOffset + MARGIN,
    };
    const rects = overlapping(box);
    if (rects.length === 0) break;
    right = Math.max(right, width - Math.min(...rects.map(rect => rect.left)) + GAP);
  }
  return Math.round(right);
}

// Elements arriving or leaving (not text changing) can change what's in the corner.
const involvesElements = record => {
  const touched = [...record.addedNodes, ...record.removedNodes];
  return touched.some(node => node.nodeType === 1 && !node.closest?.('[data-wireframe-ui]') && !node.hasAttribute?.('data-wireframe-ui'));
};

/**
 * Calls `onChange(right)` whenever the pen's distance from the right edge should
 * change. Runs once straight away.
 */
export function startCornerWatch({ bottomOffset, onChange }) {
  let timer = 0;
  const check = () => {
    timer = 0;
    onChange(measurePenRight(bottomOffset));
  };
  const later = () => {
    if (!timer) timer = setTimeout(check, RECHECK_MS);
  };

  check();
  const observer = new MutationObserver(records => {
    if (records.some(involvesElements)) later();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', later);
  window.addEventListener('load', later);
  // Apps often mount their corner buttons a beat after the first paint.
  const settle = setTimeout(check, 800);

  return () => {
    observer.disconnect();
    window.removeEventListener('resize', later);
    window.removeEventListener('load', later);
    clearTimeout(timer);
    clearTimeout(settle);
  };
}
