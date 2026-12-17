import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import MockApp from './MockApp';
import { CheckIcon, CursorArrow, DownloadIcon, PencilIcon, PenIcon, PlusIcon, SaveIcon, TrashIcon } from './icons';

// The hero animation: an oversized mock app that plays the tool's whole flow on
// a loop. It is a picture of the tool, not the tool, so it imports nothing from
// src/prototype-settings. Phases run in order; everything visual is derived from
// the current phase and animated by CSS transitions in heroDemo.css.

const STAGE_W = 960;
const STAGE_H = 540;
const CHROME_H = 28;
const WINDOW_H = STAGE_H + CHROME_H;

const TIMELINE = [
  ['rest', 1200],
  ['pen', 800],
  ['wire', 1500],
  ['aim', 700],
  ['drag', 1000],
  ['picked', 900],
  ['toDone', 750],
  ['done', 1000],
  ['toExport', 700],
  ['export', 1700],
  ['toSwitch', 700],
  ['leave', 1900],
];

const WIRE_ON = new Set(['wire', 'aim', 'drag', 'picked', 'toDone', 'done', 'toExport', 'export', 'toSwitch']);
const PICKED = new Set(['picked', 'toDone', 'done', 'toExport', 'export', 'toSwitch', 'leave']);
const BAR_DONE = new Set(['done', 'toExport', 'export', 'toSwitch']);
const CLICKS = new Set(['wire', 'done', 'export', 'leave']);

const DEMO_STEPS = [
  { title: 'Click the pen', note: 'One button in the corner.', phases: ['rest', 'pen'] },
  { title: 'Instant lo-fi', note: 'Layout never moves.', phases: ['wire'] },
  { title: 'Drag to bring back what matters', note: 'Full fidelity, only where you point.', phases: ['aim', 'drag', 'picked'] },
  { title: 'Done, then share', note: 'Save flows. Export a PNG.', phases: ['toDone', 'done', 'toExport', 'export', 'toSwitch', 'leave'] },
];

function offsetIn(el, root) {
  let x = 0;
  let y = 0;
  for (let node = el; node && node !== root; node = node.offsetParent) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

const center = box => ({ x: box.x + box.w / 2, y: box.y + box.h / 2 });

const FALLBACK = {
  pen: { x: 896, y: 496 },
  start: { x: 162, y: 200 },
  end: { x: 664, y: 468 },
  done: { x: 760, y: 512 },
  exp: { x: 600, y: 512 },
  sw: { x: 910, y: 512 },
  marquee: { x: 162, y: 200, w: 502, h: 268 },
  pngX: 600,
};

export default function HeroDemo() {
  const slotRef = useRef(null);
  const stageRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [points, setPoints] = useState(FALLBACK);
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(true);
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const phase = reduced ? 'done' : TIMELINE[index][0];

  // Fit the window to its slot (and to the viewport height, so the whole flow is on screen).
  useLayoutEffect(() => {
    const slot = slotRef.current;
    const fit = () => {
      const byWidth = slot.clientWidth / STAGE_W;
      // Whatever room is left under the headline at the top of the page.
      // (offsets, not getBoundingClientRect, so the entrance animation doesn't skew it)
      const top = offsetIn(slot, document.body).y;
      const byHeight = (window.innerHeight - top - 28) / WINDOW_H;
      setScale(Math.max(0.3, Math.min(byWidth, Math.max(byHeight, 0.6), 1.3)));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(slot);
    window.addEventListener('resize', fit);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, []);

  // Where things are inside the stage, in the stage's own (unscaled) pixels.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const measure = () => {
      const find = name => stage.querySelector(`[data-target="${name}"]`);
      const pen = find('pen');
      const chart = find('chart');
      const done = find('done');
      const exp = find('export');
      const sw = find('switch');
      if (!pen || !chart || !done || !exp || !sw) return;
      const chartBox = offsetIn(chart, stage);
      const pad = 10;
      // The bar's layout differs by state (the switch is only there once done), so
      // each key is measured in the state where it is shown.
      const bar = stage.querySelector('.demo-bar');
      const was = bar.dataset.state;
      bar.dataset.state = 'done';
      const exportBox = offsetIn(exp, stage);
      const switchBox = offsetIn(sw, stage);
      bar.dataset.state = 'pick';
      const doneBox = offsetIn(done, stage);
      bar.dataset.state = was;
      setPoints({
        pen: center(offsetIn(pen, stage)),
        start: { x: chartBox.x - pad, y: chartBox.y - pad },
        end: { x: chartBox.x + chartBox.w + pad, y: chartBox.y + chartBox.h + pad },
        done: center(doneBox),
        exp: center(exportBox),
        sw: center(switchBox),
        marquee: { x: chartBox.x - pad, y: chartBox.y - pad, w: chartBox.w + pad * 2, h: chartBox.h + pad * 2 },
        pngX: exportBox.x + exportBox.w / 2,
      });
    };
    measure();
    document.fonts?.ready.then(measure);
  }, []);

  // Only run while on screen and the tab is visible.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    observer.observe(slotRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !inView) return undefined;
    const timer = setTimeout(() => setIndex(i => (i + 1) % TIMELINE.length), TIMELINE[index][1]);
    return () => clearTimeout(timer);
  }, [index, inView, reduced]);

  const wireOn = WIRE_ON.has(phase);
  const picked = PICKED.has(phase);
  const barDone = BAR_DONE.has(phase);
  const marqueeOn = phase === 'drag' || phase === 'picked';

  const cursor = useMemo(() => {
    switch (phase) {
      case 'rest': return { x: 700, y: 330 };
      case 'pen':
      case 'wire': return points.pen;
      case 'aim': return points.start;
      case 'drag':
      case 'picked': return points.end;
      case 'toDone':
      case 'done': return points.done;
      case 'toExport':
      case 'export': return points.exp;
      default: return points.sw;
    }
  }, [phase, points]);

  // Zero-size at the drag's start corner except while dragging, so it always grows from there.
  const marquee = marqueeOn
    ? { left: points.marquee.x, top: points.marquee.y, width: points.marquee.w, height: points.marquee.h }
    : { left: points.start.x, top: points.start.y, width: 0, height: 0 };

  const activeStep = Math.max(0, DEMO_STEPS.findIndex(step => step.phases.includes(phase)));

  return (
    <div className="demo">
      <div
        ref={slotRef}
        className="demo-slot"
        style={{ height: WINDOW_H * scale }}
      >
        <div className="demo-tilt" style={{ width: STAGE_W * scale, height: WINDOW_H * scale }}>
          <div className="demo-window" style={{ transform: `scale(${scale})` }}>
            <div className="demo-chrome">
              <i /><i /><i />
              <span className="demo-url">localhost:5173/payments</span>
            </div>

            <div ref={stageRef} className="demo-stage" data-phase={phase}>
              <div className="demo-layer"><MockApp variant="color" /></div>

              <div
                className="demo-layer demo-wire"
                style={{ clipPath: `circle(${wireOn ? 1100 : 0}px at ${points.pen.x}px ${points.pen.y}px)` }}
              >
                <MockApp variant="wire" picked={picked} />
              </div>

              <button type="button" tabIndex={-1} className="demo-pen" data-target="pen" data-on={wireOn || undefined} aria-hidden="true">
                <span className="demo-pen-orbit" />
                <PenIcon size={26} />
              </button>

              <i
                className="demo-ring"
                data-run={phase === 'wire' ? 'out' : phase === 'leave' ? 'in' : undefined}
                style={{ left: points.pen.x, top: points.pen.y }}
              />

              <div
                className="demo-marquee"
                data-on={marqueeOn || undefined}
                style={marquee}
              />

              <div className="demo-bar" data-up={wireOn || undefined} data-state={barDone ? 'done' : 'pick'} aria-hidden="true">
                <span className="demo-spacer" />
                <div className="demo-label">
                  <span className="demo-hint" data-on={!barDone || undefined}>Click or drag to select what you want to see</span>
                  <span className="demo-flow" data-on={barDone || undefined}>Revenue view</span>
                </div>
                <span className="demo-divider demo-flow-divider" />
                <div className="demo-keys">
                  <span className="demo-key-set" data-on={!barDone || undefined}>
                    <span className="demo-btn" data-target="done"><CheckIcon size={13} />Done</span>
                    <span className="demo-btn" data-dim>Reset</span>
                  </span>
                  <span className="demo-key-set" data-on={barDone || undefined}>
                    <span className="demo-btn"><PencilIcon />Edit</span>
                    <span className="demo-btn" data-target="export"><DownloadIcon size={13} />Export screenshot</span>
                    <span className="demo-btn"><SaveIcon />Save</span>
                    <span className="demo-btn"><TrashIcon />Discard</span>
                    <span className="demo-btn"><PlusIcon />New flow</span>
                  </span>
                </div>
                <div className="demo-tail">
                  <span className="demo-divider" />
                  <span className="demo-wf">
                    <PenIcon size={14} />
                    Wireframe
                    <span className="demo-switch" data-target="switch" data-on={wireOn || undefined}><i /></span>
                  </span>
                </div>
              </div>

              <div className="demo-png" data-run={phase === 'export' || undefined} style={{ left: points.pngX }}>
                <span className="demo-png-art">
                  <i /><i /><i /><b />
                </span>
                <span className="demo-png-name"><DownloadIcon size={13} /> wireframe.png</span>
              </div>

              <div
                className="demo-cursor"
                data-drag={phase === 'drag' || undefined}
                style={{ transform: `translate(${cursor.x - 7}px, ${cursor.y - 4}px)` }}
              >
                <CursorArrow />
                {CLICKS.has(phase) && <span key={phase} className="demo-click" />}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ol className="demo-steps">
        {DEMO_STEPS.map((step, i) => (
          <li key={step.title} data-active={i === activeStep || undefined}>
            <span className="demo-step-n">{i + 1}</span>
            <span>
              <strong>{step.title}</strong>
              <small>{step.note}</small>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
