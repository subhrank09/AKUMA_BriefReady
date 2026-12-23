import React from 'react';
import logo from '../assets/logo.png';
import {
  Sparkles,
  LayoutDashboard,
  FileEdit,
  BookmarkCheck,
} from 'lucide-react';
import { useBrief } from '../context/BriefContext';

const STEPS = [
  { id: 'input', num: 1, label: 'Input' },
  { id: 'analysis', num: 2, label: 'Analysis' },
  { id: 'review', num: 3, label: 'Review & Edit' },
  { id: 'final', num: 4, label: 'Share' },
];

const NAV_ITEMS = [
  { id: 'input', label: 'New Analysis', icon: Sparkles },
  { id: 'analysis', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'review', label: 'Review & Edit', icon: FileEdit },
  { id: 'final', label: 'Final Briefs', icon: BookmarkCheck },
];

export default function WorkspaceLayout({ children }) {
  const { page, setPage, analysis } = useBrief();

  const currentIndex = STEPS.findIndex((s) => s.id === page);
  const hasAnalysis = Boolean(
    analysis &&
      ((analysis.confirmed?.length || 0) +
        (analysis.unclear?.length || 0) +
        (analysis.missing?.length || 0) +
        (analysis.questions?.length || 0)) > 0
  );

  return (
    <div className="ws-shell">
      <aside className="ws-sidebar">
        <div className="ws-brand" onClick={() => setPage('home')}>
          <img src={logo} alt="BriefReady" className="br-logo-img" />
          <span>BriefReady</span>
        </div>

        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`ws-nav-btn ${page === id ? 'active' : ''}`}
            onClick={() => setPage(id)}
          >
            <Icon size={16} />
            <span>{label}</span>
          </button>
        ))}

        <div className="ws-promo">
          <div className="ws-promo-spark">
            <Sparkles size={15} />
          </div>
          <h4>
            Work Smarter,
            <br />
            Deliver Better
          </h4>
          <p>Turn vague requests into clear briefs.</p>
        </div>
      </aside>

      <div className="ws-main">
        <div className="ws-mobile-brand-bar">
          <button
            type="button"
            className="ws-mobile-brand-btn-inline"
            onClick={() => setPage('home')}
          >
            <img src={logo} alt="BriefReady" className="br-logo-img" />
            <span className="ws-mobile-title">BriefReady</span>
          </button>
        </div>

        <header className="ws-topbar">
          <div className="stepper-row">
            {STEPS.map((step, idx) => {
              const isDone = idx < currentIndex && (step.id !== 'analysis' || hasAnalysis);
              const isActive = idx === currentIndex;
              return (
                <React.Fragment key={step.id}>
                  <div
                    className={`stepper-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
                    onClick={() => setPage(step.id)}
                  >
                    <div className="stepper-dot">{isDone ? '✓' : step.num}</div>
                    <span>{step.label}</span>
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div className={`stepper-line ${isDone ? 'done' : ''}`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </header>

        <div className="ws-body">{children}</div>
      </div>
    </div>
  );
}