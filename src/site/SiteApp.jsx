import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import PrototypeSettings from '../prototype-settings/PrototypeSettings';
import HeroDemo from './HeroDemo';
import { ArrowUpRight, CheckIcon, CopyIcon, CursorArrow, PenIcon } from './icons';
import {
  AGENT_PROMPT,
  MOUNT_SNIPPET,
  README_URL,
  REPO_TREE_URL,
  REPO_URL,
  SKILL_URL,
} from './siteConfig';

function Reveal({ children, delay = 0, className }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

function useCopy(text) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const field = document.createElement('textarea');
      field.value = text;
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }, [text]);
  return [copied, copy];
}

function CopyPromptButton({ className = 'btn btn-primary', label = 'Copy agent prompt', copiedLabel = 'Copied. Paste it into your agent' }) {
  const [copied, copy] = useCopy(AGENT_PROMPT);
  return (
    <button type="button" className={className} onClick={copy}>
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? copiedLabel : label}
    </button>
  );
}

// True once the hero (and its own buttons) has scrolled up under the header.
function usePastHero() {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const hero = document.getElementById('top');
    if (!hero) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { rootMargin: '-56px 0px 0px 0px' },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);
  return past;
}

function Nav() {
  const pastHero = usePastHero();
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <a className="brand" href="#top">
          <span className="brand-mark"><PenIcon size={16} /></span>
          wireframe mode
        </a>
        <nav className="nav-links">
          <a href="#how">How it works</a>
          <a href="#agent">Add it</a>
          <a href="#why">Promises</a>
        </nav>
        <div className="nav-right" data-show={pastHero}>
          <a className="btn btn-sm keep" href={REPO_TREE_URL} target="_blank" rel="noreferrer">Repo ↗</a>
          <CopyPromptButton className="btn btn-sm btn-primary" label="Copy prompt" copiedLabel="Copied" />
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="wrap">
        <motion.div
          className="hero-top"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <a className="announce" href={README_URL} target="_blank" rel="noreferrer">
            <span>“Hi-fi in, lo-fi out”: wireframe mode for any React UI</span>
            <span>Read the README →</span>
          </a>
          <h1>
            <span className="cell">Hi-fi prototype.</span>
            <br />
            <span className="cell dots">Lo-fi conversation.</span>
          </h1>
          <p className="hero-sub">
            One pen button wireframes any React prototype, then <u>brings back only what you want to discuss.</u>
          </p>
          <div className="hero-cta">
            <CopyPromptButton />
            <a className="btn" href={REPO_TREE_URL} target="_blank" rel="noreferrer">
              View the repo
            </a>
          </div>
        </motion.div>
      </div>
      <div className="hero-band">
        <div className="wrap">
          <motion.div
            className="hero-demo"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <HeroDemo />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function How() {
  return (
    <section className="section" id="how">
      <div className="wrap">
        <Reveal>
          <span className="kicker">How it works</span>
          <h2 className="h2">Show the idea. <em>Hide the noise.</em></h2>
          <p className="lede">
            Reviews drift into pixel nitpicks when the whole polished UI is on screen.
            Wireframe mode takes the polish away until you choose to put it back.
          </p>
        </Reveal>

        <div className="how-grid">
          <Reveal className="how-card">
            <span className="how-n">01</span>
            <h3>Click the pen</h3>
            <p>One button in the bottom corner. It idles with a faint purple spark so people find it without a tour.</p>
            <div className="ill">
              <span className="ill-pen"><PenIcon size={44} strokeWidth={1.6} /></span>
            </div>
          </Reveal>

          <Reveal className="how-card" delay={0.08}>
            <span className="how-n">02</span>
            <h3>Instant lo-fi</h3>
            <p>Text, icons and media become blocks. Borders even out. Layout never moves a pixel.</p>
            <div className="ill">
              <div className="ill-split">
                <div className="ill-rows is-color"><i /><i /><i /><i /></div>
                <span className="ill-arrow">→</span>
                <div className="ill-rows is-gray"><i /><i /><i /><i /></div>
              </div>
            </div>
          </Reveal>

          <Reveal className="how-card" delay={0.04}>
            <span className="how-n">03</span>
            <h3>Drag to bring back what matters</h3>
            <p>Click or drag over content to restore it at full fidelity. Menus opened from picked buttons show up too.</p>
            <div className="ill">
              <div className="ill-pick">
                <i className="b" style={{ left: '4%', top: '2%', width: '38%', height: '26%' }} />
                <i className="b" style={{ left: '46%', top: '2%', width: '50%', height: '26%' }} />
                <span className="b hot" style={{ left: '8%', top: '42%', width: '50%', height: '48%' }}>
                  {[40, 62, 50, 78, 66, 92].map(h => <i key={h} style={{ height: `${h}%` }} />)}
                </span>
                <i className="b" style={{ left: '64%', top: '42%', width: '32%', height: '48%' }} />
                <i className="ill-marq" />
                <span className="ill-cur"><CursorArrow size={30} /></span>
              </div>
            </div>
          </Reveal>

          <Reveal className="how-card" delay={0.12}>
            <span className="how-n">04</span>
            <h3>Save flows. Export a PNG.</h3>
            <p>Name a set of picks, flip between them, and export the view as a grayscale screenshot to drop in a doc.</p>
            <div className="ill">
              <div className="ill-flows">
                <span className="chip on"><i className="dot" />Default</span>
                <span className="chip">Pricing review</span>
                <span className="chip">Onboarding</span>
                <span className="chip png">↓ wireframe.png</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const AGENT_STEPS = [
  ['Copies one folder', 'The repo\'s src/ folder goes into your project as-is.'],
  ['Installs one package', 'modern-screenshot, loaded only on the first export.'],
  ['Mounts one component', 'A single <PrototypeSettings /> with a storage key for your prototype.'],
  ['Looks, then tunes with props', 'Charts, hover cards and viewport-height layouts are props. The tool is never patched.'],
];

function Agent() {
  const [copied, copy] = useCopy(AGENT_PROMPT);
  return (
    <section className="section agent" id="agent">
      <div className="wrap agent-grid">
        <Reveal>
          <span className="kicker">Add it in a minute</span>
          <h2 className="h2">Point your agent <em>at the repo.</em></h2>
          <p className="lede">
            The repo ships an agent skill that knows how to install the tool. Paste the prompt into
            Cursor, Claude Code, Codex, or any agent that can read a repo, and watch it happen.
          </p>
          <ul className="agent-steps">
            {AGENT_STEPS.map(([title, note]) => (
              <li key={title}>
                <span className="tick"><CheckIcon size={14} /></span>
                <span><b>{title}.</b> {note}</span>
              </li>
            ))}
          </ul>
          <div className="links">
            <a className="link-pill" href={SKILL_URL} target="_blank" rel="noreferrer">Agent skill <ArrowUpRight size={14} /></a>
            <a className="link-pill" href={README_URL} target="_blank" rel="noreferrer">README and props <ArrowUpRight size={14} /></a>
            <a className="link-pill" href={REPO_TREE_URL} target="_blank" rel="noreferrer">stephencalvillo-stripe/wireframe-mode <ArrowUpRight size={14} /></a>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="term">
            <div className="term-bar"><i /><i /><i /><span>prompt for your agent</span></div>
            <pre>{AGENT_PROMPT}</pre>
            <div className="term-foot">
              <button type="button" className="btn btn-primary btn-sm" onClick={copy}>
                {copied ? <CheckIcon /> : <CopyIcon />}
                {copied ? 'Copied' : 'Copy prompt'}
              </button>
              <span className="spacer">Prefer to do it by hand? The mount is one line.</span>
            </div>
          </div>
          <div className="term" style={{ marginTop: 16 }}>
            <div className="term-bar"><i /><i /><i /><span>by hand</span></div>
            <pre><span className="dim">$ </span>npm install modern-screenshot{'\n\n'}{MOUNT_SNIPPET}</pre>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Why() {
  return (
    <section className="section" id="why">
      <div className="wrap">
        <Reveal className="center">
          <span className="kicker">Three promises</span>
          <h2 className="h2">Light enough to <em>leave in.</em></h2>
          <p className="lede">The tool is generic on purpose, so it can live in any prototype without becoming a thing to maintain.</p>
        </Reveal>

        <div className="prom-grid">
          <Reveal className="prom">
            <div className="prom-stat">1<small>folder</small></div>
            <h3>Portable</h3>
            <p>Copy it into any React app. It imports only react, react-dom and modern-screenshot, and knows nothing about your components.</p>
          </Reveal>
          <Reveal className="prom" delay={0.08}>
            <div className="prom-stat">14<small>kB gzipped</small></div>
            <h3>Light</h3>
            <p>Idle, the page pays only for the pen. Wireframe redraws when something changes, never on a free-running loop.</p>
          </Reveal>
          <Reveal className="prom" delay={0.16}>
            <div className="prom-stat">0<small>nodes moved</small></div>
            <h3>Non-invasive</h3>
            <p>Nothing in your page is moved, removed or restyled for good. Turn it off and every trace is cleaned up.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function TryIt() {
  return (
    <section className="section flush">
      <div className="wrap">
        <Reveal>
          <div className="try">
            <h2>That pen in the corner is the real thing.</h2>
            <p>
              This page has wireframe mode mounted. Click the pen, drag over this card to
              pick it, hit Done, and export a screenshot. It’s the same code your agent will install.
            </p>
            <span className="try-arrow" aria-hidden="true">
              Try it
              <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 5l14 14M19 9v10H9" /></svg>
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Final() {
  return (
    <section className="final">
      <div className="wrap">
        <Reveal>
          <h2 className="h2">Stop explaining <em>the polish.</em></h2>
          <div className="hero-cta">
            <CopyPromptButton />
            <a className="btn" href={REPO_TREE_URL} target="_blank" rel="noreferrer">
              Open the repo
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <a className="brand" href="#top">
          <span className="brand-mark"><PenIcon size={17} /></span>
          wireframe mode
        </a>
        <span className="spacer" />
        <nav className="foot-links">
          <a href={REPO_URL} target="_blank" rel="noreferrer">Repo</a>
          <a href={README_URL} target="_blank" rel="noreferrer">README</a>
          <a href={SKILL_URL} target="_blank" rel="noreferrer">Agent skill</a>
        </nav>
      </div>
    </footer>
  );
}

export default function SiteApp() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <How />
        <Agent />
        <Why />
        <TryIt />
        <Final />
      </main>
      <Footer />
      <PrototypeSettings storageKey="wireframe-mode-site" surface="wireframe-mode-site" />
    </>
  );
}
