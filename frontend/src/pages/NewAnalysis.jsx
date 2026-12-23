import React, { useState } from 'react';
import { FileSearch, Sparkles, Lightbulb, CheckCircle2, Trash2, ArrowRight, FileText, MessageSquareQuote } from 'lucide-react';
import WorkspaceLayout from '../components/WorkspaceLayout';
import { useBrief } from '../context/BriefContext';

const PRO_TIPS = ['Project type (website, app, etc.)', 'Key features or goals', 'Deadline (if any)', 'Budget (if possible)'];

export default function NewAnalysis() {
  const { rawInput, setRawInput, analyzeRequest, analysisError, setPage } = useBrief();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [skipQuestionnaire, setSkipQuestionnaire] = useState(false);
  const text = rawInput || '';
  const maxChars = 20000;

  const handleAnalyse = async () => {
    if (!text.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const result = await analyzeRequest(text, skipQuestionnaire);
      if (result) setPage(skipQuestionnaire ? 'review' : 'analysis');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <WorkspaceLayout>
      <div className="na-wrap">
        <div className="na-header">
          <div className="na-header-icon"><FileSearch size={24} /></div>
          <div>
            <h1 className="na-title">Paste Your Client Request</h1>
            <p className="na-subtitle">Paste the client&apos;s message or project idea — BriefReady will analyse the requirements and identify what needs clarification.</p>
          </div>
        </div>
        <div className="na-grid">
          <div className="na-left-col">
            <div className="na-editor-card">
              <div className="na-textarea-wrap">
                <MessageSquareQuote size={18} className="na-quote-icon" />
                <textarea
                  className="na-textarea"
                  maxLength={maxChars}
                  value={text}
                  onChange={(e) => setRawInput(e.target.value)}
                  placeholder={'e.g. "I need a modern website for my clothing brand as soon as possible. It should include product pages, a cart and payment integration."'}
                />
                <span className="na-counter">{text.length} / {maxChars}</span>
              </div>
              <label className="na-skip-option">
                <input
                  type="checkbox"
                  checked={skipQuestionnaire}
                  onChange={(event) => setSkipQuestionnaire(event.target.checked)}
                  disabled={isSubmitting}
                />
                <span className="na-skip-copy">
                  <strong>Skip clarification questionnaire</strong>
                  <small>I already have the project details. Create the initial brief directly.</small>
                </span>
              </label>
              {analysisError && <p className="ad-muted" style={{ color: 'var(--missing)', marginTop: 12 }}>{analysisError}</p>}
            </div>
            <div className="na-actions-row">
              <button type="button" className="na-clear-btn" onClick={() => setRawInput('')} disabled={!text}>
                <Trash2 size={16} /><span>Clear</span>
              </button>
              <button type="button" className="na-submit-btn" onClick={handleAnalyse} disabled={!text.trim() || isSubmitting}>
                <Sparkles size={17} /><span>{isSubmitting ? 'Analysing...' : skipQuestionnaire ? 'Generate Initial Brief' : 'Analyse Request'}</span><ArrowRight size={17} />
              </button>
            </div>
          </div>
          <aside className="na-protip-card">
            <div className="na-protip-head"><Lightbulb size={20} className="na-bulb-icon" /><h2>Pro Tip</h2></div>
            <p className="na-protip-sub">For better results, include:</p>
            <ul className="na-protip-list">
              {PRO_TIPS.map((tip) => <li key={tip}><CheckCircle2 size={17} className="na-check-icon" /><span>{tip}</span></li>)}
            </ul>
            <div className="na-protip-footer">
              <div className="na-doc-badge"><FileText size={22} /></div>
              <p>One clear request is all you need. You&apos;ll answer the clarification questions together in a single step.</p>
              <span className="na-accent-bar" />
            </div>
          </aside>
        </div>
      </div>
    </WorkspaceLayout>
  );
}
