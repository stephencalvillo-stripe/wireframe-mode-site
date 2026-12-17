import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { startWireframe } from './wireframeEngine';
import { clearReveals, startCustomPicker, startPopupFollower } from './customPicker';
import { describePick, startPickSync } from './flowPicks';
import { exportScreenshot } from './exportScreenshot';
import FlowDialog from './FlowDialog';
import DiscardDialog from './DiscardDialog';
import FlowMenu from './FlowMenu';
import { startCornerWatch } from './cornerSpace';
import { derivePalette, pageTheme } from './palette';
import { playEnter, prefersReducedMotion } from './revealEffect';
import './prototypeSettings.css';

// Prototypes that don't pass `storageKey` share these default keys, so wireframe
// mode and flows follow you between them. A prototype that passes `storageKey` gets its own,
// so prototypes served from the same origin don't see each other's flows.
// `picks` is what's shown right now; `flows` are saved sets of picks, and
// `activeFlowId` is the one last loaded or saved (empty for the default flow).
// Height of the docked bar, which the page makes room for.
const BAR_HEIGHT = 44;
// How long the bar takes to slide back down (matches `ps-bar-out`).
const BAR_EXIT_MS = 190;
// How long the pen button takes to shrink away when wireframe turns on.
const PEN_EXIT_MS = 220;

const storageKeys = storageKey => (storageKey
  ? { settings: `${storageKey}-settings-v1`, flows: `${storageKey}-flows-v1` }
  : { settings: 'prototype-settings-v1', flows: 'prototype-flows-v1' });

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The setting still applies for this page when storage is unavailable.
  }
}

function readSettings(key) {
  const saved = readJson(key);
  return {
    enabled: saved?.enabled === true,
  };
}

function readFlows(key) {
  const saved = readJson(key);
  const flows = Array.isArray(saved?.flows) ? saved.flows : [];
  return {
    picks: Array.isArray(saved?.picks) ? saved.picks : [],
    flows,
    activeFlowId: flows.some(f => f.id === saved?.activeFlowId) ? saved.activeFlowId : '',
  };
}

// Lucide "pen-tool", the same nib as the Customize cursor.
function PenIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z" />
      <path d="m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18" />
      <path d="m2.3 2.3 7.286 7.286" />
      <circle cx="11" cy="11" r="2" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
    </svg>
  );
}

function SaveIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" />
      <path d="M8 3v5h7M8 21v-7h8v7" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 12a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
    </svg>
  );
}

function Switch({ checked, labelledBy, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      className="ps-switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      onClick={onToggle}
    >
      <span className="ps-switch-thumb" />
    </button>
  );
}

/**
 * Floating prototype settings. The Wireframe toggle turns the page grayscale
 * and blocks out its content; clicking or dragging over content brings it
 * back at full fidelity. Done makes the page usable again with the
 * picks kept across pages, and the picks can be saved as a flow. Every prop
 * is optional (see README.md): without a `palette` or `theme` they follow the
 * page's own background, and `storageKey` keeps this prototype's saved state
 * separate from others on the same origin.
 */
export default function PrototypeSettings({
  surface = 'prototype',
  palette,
  charts = [],
  chartHoverCards = [],
  pickGroups = [],
  fitSelectors = [],
  defaultFlowLabel = 'Default',
  theme: givenTheme,
  bottomOffset = 16,
  storageKey,
}) {
  const { settings: settingsKey, flows: flowsKey } = storageKeys(storageKey);
  const [settings, setSettings] = useState(() => readSettings(settingsKey));
  const [flowState, setFlowState] = useState(() => readFlows(flowsKey));
  const [detectedTheme] = useState(pageTheme);
  const theme = givenTheme ?? detectedTheme;
  // The controls live in their own element on <html>, outside <body>, so they
  // aren't part of the page that makes room for the bar.
  const [host] = useState(() => {
    const element = document.createElement('div');
    element.setAttribute('data-wireframe-ui', '');
    // Outside <body>, the controls would inherit <html>'s font, which pages rarely
    // set (it falls back to the browser's serif). Borrow the page's body font.
    element.style.fontFamily = getComputedStyle(document.body).fontFamily;
    return element;
  });
  useLayoutEffect(() => {
    document.documentElement.append(host);
    return () => host.remove();
  }, [host]);
  const titleId = useId();
  // The pen steps left of anything the prototype fixes in the bottom-right corner.
  const [penRight, setPenRight] = useState(16);
  useLayoutEffect(
    () => startCornerWatch({ bottomOffset, onChange: right => setPenRight(prev => (prev === right ? prev : right)) }),
    [bottomOffset],
  );
  // Picking blocks the page, so it only starts on its own when nothing is picked yet.
  const [picking, setPicking] = useState(() => flowState.picks.length === 0);
  const [exporting, setExporting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const [creating, setCreating] = useState(false);
  // Done on picks that aren't in a flow yet asks for its name first.
  const [naming, setNaming] = useState(false);
  // The bar stays up while it slides back down, so wireframe is already off but
  // the bar (and the room the page made for it) lingers.
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef(0);
  // The pen button shrinks away as the bar arrives and pops back once the bar is gone.
  const [penLeaving, setPenLeaving] = useState(false);
  const [penPopIn, setPenPopIn] = useState(false);
  const penTimer = useRef(0);
  useEffect(() => () => {
    clearTimeout(closeTimer.current);
    clearTimeout(penTimer.current);
  }, []);
  // Where the outline dissolve starts and ends, handed to the engine by the
  // toggle: only a user toggle plays it, not loading the page with wireframe on.
  const dissolve = useRef({ intro: null, outro: null });
  const { enabled } = settings;
  const docked = enabled || closing;
  const { picks, flows, activeFlowId } = flowState;
  const activeFlow = flows.find(f => f.id === activeFlowId);
  const keep = chartHoverCardKeep().join(', ');
  const groupTargets = [...charts, ...pickGroups].join(', ');

  // Chart hover cards render outside their charts, so they follow the hovered
  // chart: always while picking (hovering previews it), otherwise only once picked.
  function chartHoverCardKeep() {
    if (picking) return chartHoverCards;
    const pickedChart = `:is(${charts.join(', ')})[data-wf-reveal]:hover`;
    return chartHoverCards.map(card => `body:has(${pickedChart}) ${card}`);
  }

  function updateFlows(update) {
    setFlowState(state => ({ ...state, ...update(state) }));
  }

  function togglePick(el) {
    const key = el.dataset.wfPick;
    updateFlows(state => ({
      picks: key ? state.picks.filter(p => p.key !== key) : [...state.picks, describePick(el)],
    }));
  }

  // A drag selection adds what it touched, or removes it when it was all picked.
  function selectPicks(els) {
    const unpicked = els.filter(el => !el.dataset.wfPick);
    if (unpicked.length === 0) {
      const keys = new Set(els.map(el => el.dataset.wfPick));
      updateFlows(state => ({ picks: state.picks.filter(p => !keys.has(p.key)) }));
      return;
    }
    const added = unpicked.map(describePick);
    updateFlows(state => ({
      picks: [...state.picks, ...added.filter(pick => !state.picks.some(p => p.key === pick.key))],
    }));
  }

  function selectFlow(id) {
    const flow = flows.find(f => f.id === id);
    updateFlows(() => ({ activeFlowId: id, picks: flow ? flow.picks : [] }));
    setPicking(!flow);
  }

  function saveFlow(name) {
    const id = `flow-${Date.now().toString(36)}`;
    updateFlows(state => ({ flows: [...state.flows, { id, name, picks: state.picks }], activeFlowId: id }));
    setSaving(false);
  }

  function overrideFlow() {
    updateFlows(state => ({
      flows: state.flows.map(f => (f.id === state.activeFlowId ? { ...f, picks: state.picks } : f)),
    }));
    setSaving(false);
  }

  // Deletes the loaded saved flow, if any, and starts over from a fully wireframed page.
  function discardFlow() {
    updateFlows(state => ({
      flows: state.flows.filter(f => f.id !== state.activeFlowId),
      activeFlowId: '',
      picks: [],
    }));
    setDiscarding(false);
    setPicking(true);
  }

  const doneRef = useRef(null);
  function onDone() {
    if (!activeFlow && picks.length > 0) {
      setNaming(true);
      return;
    }
    setPicking(false);
  }

  doneRef.current = onDone;

  // Saves the picks under the name given at Done, then carries on to the view.
  function nameFlow(name) {
    saveFlow(name);
    setNaming(false);
    setPicking(false);
  }

  // Throws away the picks that were about to be named, back to a fully wireframed page.
  function discardPicks() {
    updateFlows(() => ({ picks: [] }));
    setNaming(false);
  }

  // Starts a flow under a name: the high-fidelity picks are cleared, the page is
  // wireframed again, and the flow it replaces is kept as it was saved.
  function createFlow(name) {
    const id = `flow-${Date.now().toString(36)}`;
    updateFlows(state => ({ flows: [...state.flows, { id, name, picks: [] }], activeFlowId: id, picks: [] }));
    setCreating(false);
    setPicking(true);
  }

  async function onExport() {
    setExporting(true);
    try {
      await exportScreenshot(`${surface}-wireframe`);
    } catch (error) {
      console.error('Screenshot export failed', error);
    } finally {
      setExporting(false);
    }
  }

  // `keep` changes when switching between editing and done; it's applied to the
  // running engine rather than restarting it.
  const wireframe = useRef(null);
  useEffect(() => {
    if (!enabled) return undefined;
    const origins = dissolve.current;
    const engine = startWireframe({ palette: palette ?? derivePalette(), keep, intro: origins.intro });
    origins.intro = null;
    wireframe.current = engine;
    return () => {
      // The wireframe waits for the bar to slide away before it dissolves.
      engine.stop({ outro: origins.outro, delay: BAR_EXIT_MS });
      origins.outro = null;
      wireframe.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, palette]);

  useEffect(() => {
    wireframe.current?.setKeep(keep);
  }, [keep]);

  useEffect(() => {
    if (!enabled) return undefined;
    return clearReveals;
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return undefined;
    return startPickSync(picks);
  }, [enabled, picks]);

  useEffect(() => {
    if (!enabled || !picking) return undefined;
    return startCustomPicker({ groupTargets, onPick: togglePick, onSelect: selectPicks });
    // `togglePick` and `selectPicks` only use state setters, so stale copies behave the same.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, picking, groupTargets]);

  // Escape is Done while picking (a drag in progress takes the press first).
  useEffect(() => {
    if (!enabled || !picking) return undefined;
    const onKeyDown = event => {
      if (event.key === 'Escape') doneRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, picking]);

  useEffect(() => {
    if (!enabled || picking) return undefined;
    return startPopupFollower();
  }, [enabled, picking]);

  useEffect(() => writeJson(settingsKey, settings), [settingsKey, settings]);
  useEffect(() => writeJson(flowsKey, flowState), [flowsKey, flowState]);

  useEffect(() => {
    const onStorage = event => {
      if (event.key === settingsKey) setSettings(readSettings(settingsKey));
      if (event.key === flowsKey) setFlowState(readFlows(flowsKey));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [settingsKey, flowsKey]);

  // While the bar is up the page gives up its bottom edge: the root element is
  // marked and the CSS shrinks <body> by the reserved height. That height
  // eases in and out with the bar's slide, so no gap shows beneath the bar.
  //
  // <body> becomes the scroller while the bar is up, so the scroll position is
  // handed over with it: in when the bar arrives, back out when it leaves.
  const carriedScroll = useRef(null);
  useLayoutEffect(() => {
    if (!docked) return undefined;
    const root = document.documentElement;
    carriedScroll.current = window.scrollY;
    return () => {
      const scrolled = document.body.scrollTop;
      delete root.dataset.psBar;
      root.style.removeProperty('--ps-bar-h');
      if (scrolled) window.scrollTo({ top: scrolled, behavior: 'instant' });
    };
  }, [docked]);
  useLayoutEffect(() => {
    if (!docked) return;
    const root = document.documentElement;
    root.dataset.psBar = enabled ? 'on' : 'closing';
    root.style.setProperty('--ps-bar-h', enabled ? `${BAR_HEIGHT}px` : '0px');
    if (carriedScroll.current !== null) {
      if (carriedScroll.current) document.body.scrollTo({ top: carriedScroll.current, behavior: 'instant' });
      carriedScroll.current = null;
    }
  }, [docked, enabled]);

  // Elements the page sizes to the full viewport (h-screen, 100vh) are listed
  // by the prototype, since a rule on <body> can't shrink them.
  const fitCss = fitSelectors.join(', ');
  useLayoutEffect(() => {
    if (!docked || !fitCss) return undefined;
    const style = document.createElement('style');
    style.setAttribute('data-wireframe-ui', '');
    style.textContent = `html[data-ps-bar] :is(${fitCss}) { height: calc(100vh - var(--ps-bar-h)) !important; }`;
    document.head.append(style);
    return () => style.remove();
  }, [docked, fitCss]);

  function onToggleWireframe() {
    const origin = { x: document.documentElement.clientWidth - penRight - 16, y: window.innerHeight - bottomOffset - 16 };
    const animate = !prefersReducedMotion();
    clearTimeout(closeTimer.current);
    clearTimeout(penTimer.current);
    if (enabled) {
      dissolve.current.outro = origin;
      setClosing(animate);
      setPenLeaving(false);
      // The pen starts growing back while the bar is still sliding away, from beneath it.
      setPenPopIn(animate);
      closeTimer.current = setTimeout(() => setClosing(false), BAR_EXIT_MS);
    } else {
      // Left alone when turning off, so the bar doesn't change as it slides away.
      const showBar = () => {
        setClosing(false);
        setPenPopIn(false);
        setPenLeaving(animate);
        setPicking(picks.length === 0);
        penTimer.current = setTimeout(() => setPenLeaving(false), PEN_EXIT_MS);
      };
      // Where the browser can, the real page is held still while a ring reveals
      // the wireframe built underneath it.
      const entered = animate && playEnter({
        origin,
        color: (palette ?? derivePalette()).accent ?? '#533AFD',
        getPaths: () => wireframe.current?.getPaths() ?? [],
        setup: () => {
          flushSync(() => {
            showBar();
            setSettings(prev => ({ ...prev, enabled: true }));
          });
          // The first frame is what gets revealed.
          wireframe.current?.drawNow();
        },
      });
      if (entered) return;
      dissolve.current.intro = origin;
      showBar();
    }
    setSettings(prev => ({ ...prev, enabled: !prev.enabled }));
  }

  return createPortal(
    <>
      {/* Stays up while the bar slides away, until the wireframe starts to dissolve. */}
      {docked && <div className="ps-grayscale" data-wireframe-ui="" aria-hidden="true" />}
      {/* Presses here never reach the page, so its open menus don't treat them
          as outside clicks and close (e.g. before exporting a screenshot). */}
      <div
        className="ps-ui"
        data-theme={theme}
        data-docked={docked}
        data-wireframe-ui=""
        style={{ bottom: docked ? 0 : bottomOffset, '--ps-trigger-bottom': `${bottomOffset}px`, '--ps-trigger-right': `${penRight}px` }}
        onPointerDown={event => event.stopPropagation()}
        onMouseDown={event => event.stopPropagation()}
        onTouchStart={event => event.stopPropagation()}
      >
        {docked && (
          // Bar buttons don't take focus, which would close menus that close on blur.
          <div
            className="ps-bar"
            data-mode={picking ? 'edit' : 'view'}
            data-closing={!enabled}
            role="status"
            onMouseDown={event => event.preventDefault()}>
            {/* Everything sits together on the right, beside the Wireframe switch. */}
            <span className="ps-bar-spacer" />
            {picking ? (
              <span className="ps-bar-hint">Click or drag to select what you want to see</span>
            ) : (
              <FlowMenu
                label={activeFlow?.name ?? 'Customized view'}
                flows={flows}
                defaultLabel={defaultFlowLabel}
                selected={activeFlow ? activeFlow.id : picks.length === 0 ? '' : null}
                onSelect={selectFlow}
              />
            )}
            <span className="ps-toast-divider ps-flow-divider" />
            <div className="ps-toast-actions">
              <button type="button" className="ps-toast-action" aria-label={picking ? 'Done' : 'Edit'} onClick={() => (picking ? onDone() : setPicking(true))}>
                {picking ? <CheckIcon /> : <PencilIcon />}
                <span className="ps-action-label">{picking ? 'Done' : 'Edit'}</span>
              </button>
              {!picking && (
                <>
                  <button type="button" className="ps-toast-action" aria-label="Export screenshot" disabled={exporting} onClick={onExport}>
                    <DownloadIcon />
                    <span className="ps-action-label">{exporting ? 'Exporting…' : 'Export screenshot'}</span>
                  </button>
                  <button type="button" className="ps-toast-action" aria-label="Save" onClick={() => setSaving(true)}>
                    <SaveIcon />
                    <span className="ps-action-label">Save</span>
                  </button>
                  <button type="button" className="ps-toast-action" aria-label="Discard" onClick={() => setDiscarding(true)}>
                    <TrashIcon />
                    <span className="ps-action-label">Discard</span>
                  </button>
                  <button type="button" className="ps-toast-action" aria-label="New flow" onClick={() => setCreating(true)}>
                    <PlusIcon />
                    <span className="ps-action-label">New flow</span>
                  </button>
                </>
              )}
              {picking && (
                <button
                  type="button"
                  className="ps-toast-action"
                  disabled={picks.length === 0}
                  onClick={() => updateFlows(() => ({ picks: [] }))}
                >
                  Reset
                </button>
              )}
            </div>
            {/* While picking, Done is the only way out, so the switch stays away. */}
            {!picking && (
              <>
                <span className="ps-toast-divider" aria-hidden="true" />
                <div className="ps-bar-toggle">
                  <PenIcon />
                  <span id={titleId} className="ps-bar-toggle-label">Wireframe</span>
                  <Switch checked labelledBy={titleId} onToggle={onToggleWireframe} />
                </div>
              </>
            )}
          </div>
        )}
        {discarding && (
          <DiscardDialog existing={activeFlow} onDiscard={discardFlow} onClose={() => setDiscarding(false)} />
        )}
        {naming && <FlowDialog isDone onSave={nameFlow} onDiscard={discardPicks} onClose={() => setNaming(false)} />}
        {creating && <FlowDialog isNew onSave={createFlow} onClose={() => setCreating(false)} />}
        {saving && (
          <FlowDialog
            existing={activeFlow}
            onSave={saveFlow}
            onOverride={overrideFlow}
            onClose={() => setSaving(false)}
          />
        )}
        {(!docked || penLeaving || penPopIn) && (
          <button
            type="button"
            className="ps-trigger"
            data-state={penLeaving ? 'out' : penPopIn ? 'in' : undefined}
            aria-label="Turn on wireframe"
            onClick={onToggleWireframe}
          >
            <span className="ps-pen" aria-hidden="true" />
          </button>
        )}
      </div>
    </>,
    host,
  );
}
