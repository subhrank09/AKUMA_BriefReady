
import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  Inbox,
  Lightbulb,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Loader2,
} from 'lucide-react';

import WorkspaceLayout from '../components/WorkspaceLayout';
import { useBrief } from '../context/BriefContext';

const LIST_SECTIONS = [
  {
    key: 'functional_requirements',
    label: 'Functional Requirements',
  },
  {
    key: 'non_functional_requirements',
    label: 'Non-functional Requirements',
  },
  {
    key: 'deliverables',
    label: 'Expected Deliverables',
  },
  {
    key: 'assumptions',
    label: 'Assumptions',
  },
  {
    key: 'constraints',
    label: 'Constraints',
  },
  {
    key: 'acceptance_criteria',
    label: 'Acceptance Criteria',
  },
];

function cloneDocument(document) {
  return JSON.parse(JSON.stringify(document));
}

function hasDocumentContent(document) {
  return Boolean(
    document &&
    (
      document.project_overview?.trim() ||
      document.functional_requirements?.length ||
      document.non_functional_requirements?.length ||
      document.deliverables?.length ||
      document.assumptions?.length ||
      document.constraints?.length ||
      document.acceptance_criteria?.length
    )
  );
}

export default function ReviewBrief() {
  const {
    analysis,
    briefDraft,
    setBriefDraft,
    saveBrief,
    isSavingBrief,
    workflowError,
    setPage,
  } = useBrief();

  const [snapshot, setSnapshot] = useState(null);

  const [editing, setEditing] = useState({
    overview: false,
    functional_requirements: false,
    non_functional_requirements: false,
    deliverables: false,
    assumptions: false,
    constraints: false,
    acceptance_criteria: false,
  });

  const [open, setOpen] = useState({
    overview: true,
    functional_requirements: true,
    non_functional_requirements: true,
    deliverables: true,
    assumptions: true,
    constraints: true,
    acceptance_criteria: true,
  });

  const [newItems, setNewItems] = useState({});
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (briefDraft && !snapshot && hasDocumentContent(briefDraft)) {
      setSnapshot(cloneDocument(briefDraft));
    }
  }, [briefDraft, snapshot]);

  const toggle = (key) => {
    setOpen((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const toggleEditing = (key) => {
    setEditing((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const updateList = (key, updatedList) => {
    setBriefDraft((previous) => ({
      ...previous,
      [key]: updatedList,
    }));
  };

  const addItem = (key) => {
    const value = String(newItems[key] || '').trim();

    if (!value) return;

    updateList(key, [
      ...(briefDraft[key] || []),
      value,
    ]);

    setNewItems((previous) => ({
      ...previous,
      [key]: '',
    }));
  };

  const removeItem = (key, index) => {
    updateList(
      key,
      (briefDraft[key] || []).filter((_, itemIndex) => itemIndex !== index)
    );
  };

  const resetChanges = () => {
    if (!snapshot) return;

    setBriefDraft(cloneDocument(snapshot));
    setEditing({
      overview: false,
      functional_requirements: false,
      non_functional_requirements: false,
      deliverables: false,
      assumptions: false,
      constraints: false,
      acceptance_criteria: false,
    });
    setNewItems({});
    setSaveError('');
  };

  const handleSave = async () => {
    setSaveError('');

    if (!hasDocumentContent(briefDraft)) {
      setSaveError(
        'The project brief appears empty. Please generate it again before continuing.'
      );
      return;
    }

    try {
      const savedDocument = await saveBrief(briefDraft);

      setBriefDraft(savedDocument);
      setSnapshot(cloneDocument(savedDocument));

      setPage('final');
    } catch (error) {
      setSaveError(error.message || 'Unable to save the brief.');
    }
  };

  if (!analysis) {
    return (
      <WorkspaceLayout>
        <div className="br-empty-stage">
          <div className="br-card ad-state-card br-empty-card">
            <div className="ad-empty-icon">
              <Inbox size={24} />
            </div>

            <h2>Nothing to review yet</h2>

            <p>
              Analyse a client request and answer the clarification
              questions first.
            </p>

            <button
              type="button"
              className="br-btn br-btn-primary"
              onClick={() => setPage('input')}
            >
              <Sparkles size={16} />
              Go to New Analysis
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </WorkspaceLayout>
    );
  }

  if (!hasDocumentContent(briefDraft)) {
    return (
      <WorkspaceLayout>
        <div className="br-empty-stage">
          <div className="br-card ad-state-card br-empty-card">
            <div className="ad-empty-icon">
              <FileText size={24} />
            </div>

            <h2>Project brief not generated</h2>

            <p>
              The analysis exists, but the generated document is not
              available. Return to the analysis page and generate the brief.
            </p>

            <button
              type="button"
              className="br-btn br-btn-primary"
              onClick={() => setPage('analysis')}
            >
              <ArrowLeft size={16} />
              Back to Analysis
            </button>
          </div>
        </div>
      </WorkspaceLayout>
    );
  }

  return (
    <WorkspaceLayout>
      <div className="ad-topbar">
        <div
          className="fb-header"
          style={{ marginBottom: 0 }}
        >
          <div className="fb-icon-box">
            <Pencil size={20} color="#93c5fd" />
          </div>

          <div>
            <h1 className="fb-title">Review &amp; Edit Brief</h1>
            <p className="fb-subtitle">
              Review the AI-generated brief, make your edits, and save
              it before final confirmation.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="br-btn br-btn-secondary"
          onClick={resetChanges}
          disabled={!snapshot || isSavingBrief}
        >
          <RotateCcw size={15} />
          Reset Changes
        </button>
      </div>

      <div className="grid-review">
        <div className="br-card">
          <div className="fb-doc-head">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <FileText size={19} color="#93c5fd" />

              <h2 style={{ fontSize: 18 }}>
                {briefDraft.project_title || 'Project Brief'}
              </h2>
            </div>

            <span className="br-badge br-badge-confirmed">
              Ready for review
            </span>
          </div>

          {/* PROJECT OVERVIEW */}
          <section className="rb-section">
            <div className="rb-section-head">
              <button
                type="button"
                className="rb-section-title"
                onClick={() => toggle('overview')}
              >
                {open.overview
                  ? <ChevronUp size={16} />
                  : <ChevronDown size={16} />}
                Project Overview
              </button>

              <button
                type="button"
                className="br-btn br-btn-secondary"
                style={{ padding: '5px 11px', fontSize: 12 }}
                onClick={() => toggleEditing('overview')}
              >
                <Pencil size={12} />
                {editing.overview ? 'Done' : 'Edit'}
              </button>
            </div>

            {open.overview && (
              editing.overview ? (
                <>
                  <input
                    className="br-input"
                    value={briefDraft.project_title || ''}
                    onChange={(event) =>
                      setBriefDraft((previous) => ({
                        ...previous,
                        project_title: event.target.value,
                      }))
                    }
                    placeholder="Project title"
                    style={{ marginBottom: 10 }}
                  />

                  <textarea
                    className="br-textarea"
                    rows={5}
                    value={briefDraft.project_overview || ''}
                    onChange={(event) =>
                      setBriefDraft((previous) => ({
                        ...previous,
                        project_overview: event.target.value,
                      }))
                    }
                    placeholder="Project overview..."
                  />
                </>
              ) : (
                <div
                  className="rb-pill-item"
                  style={{ display: 'block' }}
                >
                  {briefDraft.project_overview || 'No overview provided.'}
                </div>
              )
            )}
          </section>

          {/* REQUIREMENTS AND OTHER LIST SECTIONS */}
          {LIST_SECTIONS.map(({ key, label }) => {
            const items = briefDraft[key] || [];
            const isEditing = editing[key];
            const isOpen = open[key];

            return (
              <section className="rb-section" key={key}>
                <div className="rb-section-head">
                  <button
                    type="button"
                    className="rb-section-title"
                    onClick={() => toggle(key)}
                  >
                    {isOpen
                      ? <ChevronUp size={16} />
                      : <ChevronDown size={16} />}
                    {label}
                  </button>

                  <button
                    type="button"
                    className="br-btn br-btn-secondary"
                    style={{
                      padding: '5px 11px',
                      fontSize: 12,
                    }}
                    onClick={() => toggleEditing(key)}
                  >
                    <Pencil size={12} />
                    {isEditing ? 'Done' : 'Edit'}
                  </button>
                </div>

                {isOpen && (
                  <>
                    {isEditing && (
                      <div
                        style={{
                          display: 'flex',
                          gap: 8,
                          marginBottom: 12,
                        }}
                      >
                        <input
                          className="br-input"
                          value={newItems[key] || ''}
                          onChange={(event) =>
                            setNewItems((previous) => ({
                              ...previous,
                              [key]: event.target.value,
                            }))
                          }
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              event.preventDefault();
                              addItem(key);
                            }
                          }}
                          placeholder={`Add ${label.toLowerCase()}...`}
                        />

                        <button
                          type="button"
                          className="br-btn br-btn-primary"
                          onClick={() => addItem(key)}
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    )}

                    {items.length > 0 ? (
                      <div className="rb-pill-list">
                        {items.map((item, index) => (
                          <div
                            className="rb-pill-item"
                            key={`${key}-${index}`}
                          >
                            <span className="rb-check-circle done">
                              <Check size={11} />
                            </span>

                            <span style={{ flex: 1 }}>
                              {item}
                            </span>

                            {isEditing && (
                              <button
                                type="button"
                                className="na-upload-remove"
                                onClick={() => removeItem(key, index)}
                                aria-label={`Remove ${label} item`}
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="ad-muted">
                        No {label.toLowerCase()} listed.
                      </p>
                    )}
                  </>
                )}
              </section>
            );
          })}
        </div>

        <aside className="ad-side-stack">
          <div className="br-card">
            <div className="ad-card-head">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Check size={18} color="var(--confirmed)" />
                <h2>Review Checklist</h2>
              </div>
            </div>

            <p className="ad-muted">
              Before confirming, verify that the scope and deliverables
              reflect what the client agreed to.
            </p>

            <div className="rb-checklist-item">
              <span className="rb-check-circle done">
                <Check size={12} />
              </span>
              <span>Project overview reviewed</span>
            </div>

            <div className="rb-checklist-item">
              <span className="rb-check-circle done">
                <Check size={12} />
              </span>
              <span>Requirements checked</span>
            </div>

            <div className="rb-checklist-item">
              <span className="rb-check-circle done">
                <Check size={12} />
              </span>
              <span>Deliverables checked</span>
            </div>
          </div>

          <div
            className="br-card"
            style={{
              background:
                'linear-gradient(155deg, rgba(79, 124, 255, 0.28), rgba(124, 92, 255, 0.22))',
              borderColor: 'rgba(129, 140, 248, 0.42)',
            }}
          >
            <div className="ad-tip-head">
              <Lightbulb size={18} color="#facc15" />
              <strong>Pro Tip</strong>
            </div>

            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: 13,
                marginTop: 8,
              }}
            >
              The final brief becomes the shared source of truth
              for project scope, deliverables, and acceptance criteria.
            </p>
          </div>
        </aside>
      </div>

      {(saveError || workflowError) && (
        <p
          style={{
            color: 'var(--missing)',
            marginTop: 12,
          }}
        >
          {saveError || workflowError}
        </p>
      )}

      <div className="ws-footer-bar">
        <button
          type="button"
          className="br-btn br-btn-secondary"
          onClick={() => setPage('analysis')}
          disabled={isSavingBrief}
        >
          <ArrowLeft size={16} />
          Back to Analysis
        </button>

        <button
          type="button"
          className="br-btn br-btn-primary"
          onClick={handleSave}
          disabled={isSavingBrief}
        >
          {isSavingBrief
            ? <Loader2 size={16} className="ad-spin" />
            : <Check size={16} />}

          {isSavingBrief ? 'Saving...' : 'Save Brief & Continue'}

          {!isSavingBrief && <ArrowRight size={16} />}
        </button>
      </div>
    </WorkspaceLayout>
  );
}
