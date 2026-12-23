
import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Inbox,
  Loader2,
  Send,
  Share2,
} from 'lucide-react';

import WorkspaceLayout from '../components/WorkspaceLayout';
import { useBrief } from '../context/BriefContext';

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const element = document.createElement('textarea');
  element.value = text;
  element.style.position = 'fixed';
  element.style.opacity = '0';

  document.body.appendChild(element);
  element.select();

  const copied = document.execCommand('copy');
  element.remove();

  if (!copied) {
    throw new Error('Could not copy the brief.');
  }
}

function hasFinalBrief(document) {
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

export default function FinalBrief() {
  const {
    analysis,
    briefDraft,
    setPage,
    finalizeBrief,
    isFinalizing,
    isFinalized,
    downloadBrief,
    workflowError,
  } = useBrief();

  const [copied, setCopied] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const [actionError, setActionError] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

  const sections = [
    ['Functional Requirements', briefDraft.functional_requirements],
    ['Non-functional Requirements', briefDraft.non_functional_requirements],
    ['Expected Deliverables', briefDraft.deliverables],
    ['Assumptions', briefDraft.assumptions],
    ['Constraints', briefDraft.constraints],
    ['Acceptance Criteria', briefDraft.acceptance_criteria],
  ];

  const briefText = [
    briefDraft.project_title || 'PROJECT BRIEF',
    '',
    'Project Overview',
    briefDraft.project_overview || 'No overview provided.',
    ...sections.flatMap(([heading, items]) => [
      '',
      heading,
      ...(items?.length
        ? items.map((item) => `- ${item}`)
        : ['- None specified']),
    ]),
  ].join('\n');

  const handleFinalize = async () => {
    setActionError('');

    try {
      await finalizeBrief();
    } catch (error) {
      setActionError(
        error.message || 'Could not confirm the brief.'
      );
    }
  };

  const handleDownload = async () => {
    setActionError('');
    setIsDownloading(true);

    try {
      await downloadBrief();
    } catch (error) {
      setActionError(
        error.message || 'Could not download the PDF.'
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopy = async () => {
    setActionError('');

    try {
      await copyToClipboard(briefText);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setActionError('Clipboard access was blocked by the browser.');
    }
  };

  const handleShare = async () => {
    setActionError('');

    try {
      if (navigator.share) {
        await navigator.share({
          title: briefDraft.project_title || 'BriefReady Project Brief',
          text: briefText,
        });

        setShareStatus('Shared');
      } else {
        await copyToClipboard(briefText);
        setShareStatus('Copied for sharing');
      }

      window.setTimeout(() => {
        setShareStatus('');
      }, 2000);
    } catch (error) {
      if (error?.name !== 'AbortError') {
        setActionError('Unable to share the brief.');
      }
    }
  };

  if (!analysis || !hasFinalBrief(briefDraft)) {
    return (
      <WorkspaceLayout>
        <div className="br-empty-stage">
          <div className="br-card ad-state-card br-empty-card">
            <div className="ad-empty-icon">
              <Inbox size={24} />
            </div>

            <h2>No final brief yet</h2>

            <p>
              Complete the analysis and review your generated
              project brief first.
            </p>

            <button
              type="button"
              className="br-btn br-btn-primary"
              onClick={() => setPage('input')}
            >
              Go to New Analysis
            </button>
          </div>
        </div>
      </WorkspaceLayout>
    );
  }

  return (
    <WorkspaceLayout>
      <div className="fb-header">
        <div className="fb-icon-box">
          <Send size={20} color="#93c5fd" />
        </div>

        <div>
          <h1 className="fb-title">
            Final Brief &amp; Share
          </h1>

          <p className="fb-subtitle">
            Confirm the reviewed brief to lock the final version,
            then download the PDF.
          </p>
        </div>
      </div>

      <div className="grid-final">
        {/* FINAL DOCUMENT */}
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

            <span
              className={`br-badge ${
                isFinalized
                  ? 'br-badge-confirmed'
                  : 'br-badge-unclear'
              }`}
            >
              <CheckCircle2 size={14} />
              {isFinalized ? 'Finalized' : 'Awaiting confirmation'}
            </span>
          </div>

          <div className="fb-block">
            <h4>Project Overview</h4>

            <p className="fb-list">
              {briefDraft.project_overview || 'No overview provided.'}
            </p>
          </div>

          {sections.map(([heading, items]) => (
            <div className="fb-block" key={heading}>
              <h4>{heading}</h4>

              {items?.length ? (
                <ul className="fb-list">
                  {items.map((item, index) => (
                    <li key={`${heading}-${index}`}>
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="ad-muted">
                  None specified.
                </p>
              )}
            </div>
          ))}

          <div className="fb-summary-strip">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <CheckCircle2
                size={16}
                color={
                  isFinalized
                    ? 'var(--confirmed)'
                    : '#93c5fd'
                }
              />

              <span>
                {isFinalized
                  ? 'This brief has been confirmed and finalized.'
                  : 'Review the content and confirm it when you are satisfied.'}
              </span>
            </div>

            <button
              type="button"
              className="fb-summary-link"
              onClick={() => setPage('review')}
              disabled={isFinalizing}
            >
              Back to Edit →
            </button>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="ad-side-stack">
          <div className="br-card fb-action-card">
            <div
              className="fb-header"
              style={{ marginBottom: 4 }}
            >
              <div className="fb-icon-box">
                <CheckCircle2 size={19} color="#93c5fd" />
              </div>

              <div>
                <strong
                  style={{
                    display: 'block',
                    fontSize: 15,
                  }}
                >
                  Confirm Final Brief
                </strong>

                <span className="ad-muted">
                  Save this version as the approved project brief.
                </span>
              </div>
            </div>

            <button
              type="button"
              className="br-btn br-btn-primary"
              onClick={handleFinalize}
              disabled={isFinalized || isFinalizing}
            >
              {isFinalizing ? (
                <Loader2 size={15} className="ad-spin" />
              ) : (
                <Check size={15} />
              )}

              {isFinalized
                ? 'Brief Confirmed'
                : isFinalizing
                  ? 'Confirming...'
                  : 'Confirm Final Brief'}
            </button>
          </div>

          <div className="br-card fb-action-card">
            <div
              className="fb-header"
              style={{ marginBottom: 4 }}
            >
              <div className="fb-icon-box">
                <Download size={19} color="#93c5fd" />
              </div>

              <div>
                <strong
                  style={{
                    display: 'block',
                    fontSize: 15,
                  }}
                >
                  Download PDF
                </strong>

                <span className="ad-muted">
                  {isFinalized
                    ? 'Your approved project brief is ready to download.'
                    : 'PDF download becomes available after final confirmation.'}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="br-btn br-btn-secondary"
              onClick={handleDownload}
              disabled={!isFinalized || isDownloading}
            >
              {isDownloading ? (
                <Loader2 size={15} className="ad-spin" />
              ) : (
                <Download size={15} />
              )}

              {isDownloading
                ? 'Preparing PDF...'
                : 'Download Final Brief'}
            </button>
          </div>

          <div className="br-card fb-action-card">
            <div
              className="fb-header"
              style={{ marginBottom: 4 }}
            >
              <div className="fb-icon-box">
                <Copy size={19} color="#a5b4fc" />
              </div>

              <div>
                <strong
                  style={{
                    display: 'block',
                    fontSize: 15,
                  }}
                >
                  Copy Brief
                </strong>

                <span className="ad-muted">
                  Copy the complete brief text.
                </span>
              </div>
            </div>

            <button
              type="button"
              className="br-btn br-btn-secondary"
              onClick={handleCopy}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Copied' : 'Copy Brief'}
            </button>
          </div>

          <div className="br-card fb-action-card">
            <div
              className="fb-header"
              style={{ marginBottom: 4 }}
            >
              <div className="fb-icon-box">
                <Share2 size={19} color="#c4b5fd" />
              </div>

              <div>
                <strong
                  style={{
                    display: 'block',
                    fontSize: 15,
                  }}
                >
                  Share with Client
                </strong>

                <span className="ad-muted">
                  Open your device share options or copy the brief.
                </span>
              </div>
            </div>

            <button
              type="button"
              className="br-btn br-btn-secondary"
              onClick={handleShare}
            >
              <Share2 size={15} />
              {shareStatus || 'Share Brief'}
            </button>
          </div>
        </div>
      </div>

      {(actionError || workflowError) && (
        <p
          style={{
            color: 'var(--missing)',
            marginTop: 12,
          }}
        >
          {actionError || workflowError}
        </p>
      )}

      <div className="ws-footer-bar">
        <button
          type="button"
          className="br-btn br-btn-secondary"
          onClick={() => setPage('review')}
          disabled={isFinalizing}
        >
          <ArrowLeft size={16} />
          Back to Edit
        </button>

        {isFinalized && (
          <button
            type="button"
            className="br-btn br-btn-primary"
            onClick={handleDownload}
            disabled={isDownloading}
          >
            {isDownloading ? (
              <Loader2 size={16} className="ad-spin" />
            ) : (
              <Download size={16} />
            )}

            {isDownloading ? 'Preparing PDF...' : 'Download Final PDF'}
          </button>
        )}
      </div>
    </WorkspaceLayout>
  );
}
