import React, { useState } from 'react';
import logo from '../assets/logo.png';
import {
  Sparkles,
  ArrowRight,
  Zap,
  Target,
  Handshake,
  ShieldCheck,
  FileText,
  Search,
  Edit3,
  Share2,
  Menu,
  X,
  Pencil
} from 'lucide-react';
import { useBrief } from '../context/BriefContext';
import heroPreview from '../assets/hero_briefready.webp';
import '../styles/Home.css';

const METRICS = [
  { icon: Zap, title: 'Save Time', desc: 'Go from request to brief faster' },
  { icon: Target, title: 'Reduce Ambiguity', desc: 'Spot missing details easily' },
  { icon: Handshake, title: 'Communicate Better', desc: 'Ask the right questions' },
  { icon: ShieldCheck, title: 'Deliver with Confidence', desc: 'Start your project on the right foot' },
];

const STEPS = [
  {
    number: '1',
    title: 'Paste Client Request',
    description:
      "Share the client's project idea or requirements.",
    icon: FileText,
  },
  {
    number: '2',
    title: 'Answer Questionnaire',
    description:
      'Answer AI-generated questions to clarify project requirements.',
    icon: Search,
  },
  {
    number: '3',
    title: 'Review & Edit',
    description:
      'Refine your project brief and verify the deliverables.',
    icon: Pencil,
  },
  {
    number: '4',
    title: 'Confirm & Share',
    description:
      'Finalize, download, or share your project brief.',
    icon: Share2,
  },
];

export default function Home() {
  const { setPage } = useBrief();
  const [menuOpen, setMenuOpen] = useState(false);

  const navigateTo = (targetPage) => {
    setMenuOpen(false);
    setPage(targetPage);
  };

  return (
    <div className="home-page">
      <header className="home-topbar">
        <div
          className="home-brand"
          role="button"
          tabIndex={0}
          onClick={() => navigateTo('home')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') navigateTo('home');
          }}
        >
          <img src={logo} alt="BriefReady" className="br-logo-img" />
          <span>BriefReady</span>
        </div>

        <nav className={`home-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Primary navigation">
          <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How It Works</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <button
            type="button"
            className="br-btn br-btn-primary home-nav-cta-mobile"
            onClick={() => navigateTo('input')}
          >
            Get Started <ArrowRight size={16} />
          </button>
        </nav>

        <div className="home-topbar-actions">
          <button
            type="button"
            className="br-btn br-btn-primary home-nav-cta-desktop"
            onClick={() => navigateTo('input')}
          >
            Get Started <ArrowRight size={16} />
          </button>
          <button
            type="button"
            className="home-menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <section className="home-hero">
        <div className="home-hero-copy">
          <div className="home-pill">
            <Sparkles size={14} /> AI-Powered Requirement Assistant
          </div>
          <h1 className="home-title">
            Turn client requests into <span>clear briefs</span>
          </h1>
        </div>

        <div className="home-hero-media">
          <img
            src={heroPreview}
            alt="BriefReady dashboard preview showing Confirmed, Unclear, and Missing items"
            className="home-hero-img"
          />
        </div>

        <div className="home-hero-cta">
          <p className="home-subtitle">
            Paste a client request and let BriefReady extract requirements, flag ambiguities, and prepare focused clarification questions.
          </p>
          <div className="home-actions">
            <button
              type="button"
              className="br-btn br-btn-primary"
              onClick={() => navigateTo('input')}
            >
              <Sparkles size={16} /> Start Analysing <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      <section id="features" className="home-metrics">
        {METRICS.map((m) => {
          const Icon = m.icon;
          return (
            <div className="home-metric" key={m.title}>
              <div className="home-metric-icon">
                <Icon size={20} />
              </div>
              <div>
                <strong>{m.title}</strong>
                <span>{m.desc}</span>
              </div>
            </div>
          );
        })}
      </section>

      <section id="how-it-works" className="home-section">
        <div className="home-section-head">
          <h2>How It Works</h2>
          <p>A simple 4-step process to create a clear project brief</p>
        </div>
        <div className="home-steps">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div className="home-step-card" key={s.n}>
                <div className="home-step-top">
                  <div className="home-step-num">{s.n}</div>
                  <Icon size={20} className="home-step-icon" />
                </div>
                <h3 className="home-step-title">{s.title}</h3>
                <p className="home-step-desc">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="about" className="home-section">
        <div className="home-section-head">
          <h2>About BriefReady</h2>
          <p>Built by Team AKUMA for requirement clarification before scoping begins</p>
        </div>
        <div className="home-about-grid">
          <div className="home-info-card">
            <h3 className="home-info-title">Why We Built It</h3>
            <p className="home-info-desc">
              Freelancers and small teams lose hours to vague messages like &ldquo;modern&rdquo; or
              &ldquo;ASAP&rdquo;. BriefReady surfaces what is confirmed with evidence, flags gaps,
              and generates an editable brief you can review before sharing.
            </p>
          </div>
          <div className="home-info-card">
            <h3 className="home-info-title">MVP Boundaries</h3>
            <p className="home-info-desc">
              Focused on pasted client requests, requirement classification, one-round clarification,
              and final brief export—without heavy PM suites or billing clutter.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}