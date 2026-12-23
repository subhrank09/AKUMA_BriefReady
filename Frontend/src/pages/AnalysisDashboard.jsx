
import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Inbox,
  Loader2,
  Lightbulb,
  Send,
  Download,
  Share2,
  Copy,
} from 'lucide-react';

import WorkspaceLayout from '../components/WorkspaceLayout';
import { useBrief } from '../context/BriefContext';

export default function AnalysisDashboard() {
  const {
    analysis,
    isAnalyzing,
    analysisError,
    setPage,
    submitClarifications,
    isSubmittingClarifications,
    workflowError,
    downloadQuestionnaire,
  } = useBrief();

  const [answers, setAnswers] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [questionnaireActionError, setQuestionnaireActionError] = useState('');
  const [questionnaireActionMessage, setQuestionnaireActionMessage] = useState('');

  const questions = analysis?.questions ?? [];
  const hasData = Boolean(analysis);

  const getQuestionnaireText = () => {
    const projectTitle = analysis?.classification?.project_type || 'Project';
    return [
      'AKUMA - CLIENT CLARIFICATION QUESTIONNAIRE',
      `Project: ${projectTitle}`,
      '',
      'Please answer the following questions so the project scope can be confirmed:',
      '',
      ...questions.map((question, index) =>
        `${index + 1}. ${question.question}\n${question.reason ? `   Context: ${question.reason}\n` : ''}   ${question.is_required ? 'Required' : 'Optional'}`
      ),
      '',
      'Thank you. Please share your responses with your freelancer.'
    ].join('\n');
  };

  const handleDownloadQuestionnaire = async () => {
    setQuestionnaireActionError('');
    setQuestionnaireActionMessage('');
    try {
      await downloadQuestionnaire();
      setQuestionnaireActionMessage('Questionnaire PDF downloaded.');
    } catch (error) {
      setQuestionnaireActionError(error.message || 'Could not download questionnaire.');
    }
  };

  const handleShareQuestionnaire = async () => {
    setQuestionnaireActionError('');
    setQuestionnaireActionMessage('');
    const text = getQuestionnaireText();
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Project Clarification Questionnaire',
          text,
        });
        setQuestionnaireActionMessage('Questionnaire share sheet opened.');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setQuestionnaireActionMessage('All questions copied. You can paste them into an email or message.');
      } else {
        throw new Error('Sharing is not supported in this browser. Use Download PDF instead.');
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        setQuestionnaireActionError(error.message || 'Could not share questionnaire.');
      }
    }
  };

  const handleCopyQuestionnaire = async () => {
    setQuestionnaireActionError('');
    setQuestionnaireActionMessage('');
    try {
      await navigator.clipboard.writeText(getQuestionnaireText());
      setQuestionnaireActionMessage('All questions copied to clipboard.');
    } catch {
      setQuestionnaireActionError('Clipboard access is unavailable. Use Download PDF instead.');
    }
  };

  const handleSubmit = async () => {
    setSubmitError('');

    const requiredMissing = questions.filter(
      (question) =>
        question.is_required &&
        !String(answers[question.question_id] || '').trim()
    );

    if (requiredMissing.length > 0) {
      setSubmitError(
        `Please answer all ${requiredMissing.length} required question(s) before continuing.`
      );
      return;
    }

    const payload = {};

    questions.forEach((question) => {
      const answer = String(
        answers[question.question_id] || ''
      ).trim();

      if (answer) {
        payload[question.question_id] = answer;
      }
    });

    try {
      await submitClarifications(payload);
      setPage('review');
    } catch (error) {
      setSubmitError(
        error.message || 'Could not generate the project brief.'
      );
    }
  };

  return (
    <WorkspaceLayout>
      {isAnalyzing ? (
        <div className="br-card ad-state-card">
          <Loader2 size={28} className="ad-spin" />
          <h2>Analysing client request...</h2>
          <p>
            Understanding the requirements and preparing
            relevant clarification questions.
          </p>
        </div>
      ) : analysisError ? (
        <div className="br-card ad-state-card">
          <h2>Analysis failed</h2>
          <p>{analysisError}</p>

          <button
            type="button"
            className="br-btn br-btn-primary"
            onClick={() => setPage('input')}
          >
            <ArrowLeft size={16} />
            Back to Input
          </button>
        </div>
      ) : !hasData ? (
        <div className="br-card ad-state-card">
          <div className="ad-empty-icon">
            <Inbox size={24} />
          </div>

          <h2>No analysis yet</h2>

          <p>
            Paste a client request on New Analysis.
            Your clarification questions will appear here.
          </p>

          <button
            type="button"
            className="br-btn br-btn-primary"
            onClick={() => setPage('input')}
          >
            Go to New Analysis
            <ArrowRight size={16} />
          </button>
        </div>
      ) : (
        <>
          {/* PAGE HEADER */}
          <div className="ad-topbar">
            <div>
              <h1 className="ad-title">
                ✓ Analysis Complete!
              </h1>

              <p className="ad-subtitle">
                Review the questions generated from your client's
                request and answer them once to create a detailed
                project brief.
              </p>
            </div>
          </div>

          {/* FULL-WIDTH QUESTIONNAIRE */}
          <div
            className="br-card"
            style={{
              width: '100%',
              maxWidth: '100%',
              marginTop: 24,
              padding: '28px',
            }}
          >
            <div
              className="ad-card-head"
              style={{
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <Send size={20} color="#93c5fd" />

                <h2>Clarify in One Step</h2>
              </div>

              <span className="br-badge br-badge-confirmed">
                {questions.length} questions
              </span>
            </div>

            <p
              className="ad-muted"
              style={{ marginTop: 12, marginBottom: 24 }}
            >
              Answer the questions below in one submission.
              Optional questions can be left blank.
            </p>
            {questions.length > 0 && (
              <div className="ad-questionnaire-actions">
                <button type="button" className="br-btn br-btn-secondary" onClick={handleDownloadQuestionnaire}>
                  <Download size={16} /> Download PDF
                </button>
                <button type="button" className="br-btn br-btn-secondary" onClick={handleShareQuestionnaire}>
                  <Share2 size={16} /> Share with Client
                </button>
                <button type="button" className="br-btn br-btn-secondary" onClick={handleCopyQuestionnaire}>
                  <Copy size={16} /> Copy All
                </button>
              </div>
            )}
            {(questionnaireActionError || questionnaireActionMessage) && (
              <p className={questionnaireActionError ? 'ad-questionnaire-feedback error' : 'ad-questionnaire-feedback'}>
                {questionnaireActionError || questionnaireActionMessage}
              </p>
            )}

            {questions.length > 0 ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 24,
                }}
              >
                {questions.map((question, index) => (
                  <div
                    className="ad-q-item"
                    key={question.question_id || index}
                    style={{
                      display: 'block',
                      paddingBottom: 20,
                      borderBottom:
                        index !== questions.length - 1
                          ? '1px solid var(--border-color, rgba(148,163,184,0.15))'
                          : 'none',
                    }}
                  >
                    <label
                      htmlFor={`clarification-${index}`}
                      style={{
                        display: 'block',
                        marginBottom: 10,
                        fontSize: 16,
                        lineHeight: 1.5,
                      }}
                    >
                      <strong>
                        {index + 1}. {question.question}
                      </strong>

                      {question.is_required && (
                        <span
                          style={{
                            color: 'var(--missing)',
                            marginLeft: 4,
                          }}
                        >
                          *
                        </span>
                      )}

                      {!question.is_required && (
                        <span
                          className="ad-muted"
                          style={{
                            fontSize: 12,
                            marginLeft: 8,
                          }}
                        >
                          (Optional)
                        </span>
                      )}
                    </label>

                    {question.reason && (
                      <p
                        className="ad-muted"
                        style={{
                          marginBottom: 12,
                          lineHeight: 1.5,
                        }}
                      >
                        {question.reason}
                      </p>
                    )}

                    <textarea
                      id={`clarification-${index}`}
                      className="br-textarea"
                      rows={4}
                      style={{
                        width: '100%',
                        resize: 'vertical',
                      }}
                      value={
                        answers[question.question_id] || ''
                      }
                      onChange={(event) =>
                        setAnswers((previous) => ({
                          ...previous,
                          [question.question_id]: event.target.value,
                        }))
                      }
                      placeholder="Enter your answer..."
                      disabled={isSubmittingClarifications}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div
                style={{
                  textAlign: 'center',
                  padding: '35px 15px',
                }}
              >
                <div className="ad-empty-icon">
                  <Inbox size={24} />
                </div>

                <h3>No clarification required</h3>

                <p className="ad-muted">
                  The request contains sufficient information.
                  You can continue directly to project brief generation.
                </p>
              </div>
            )}

            {/* ERROR MESSAGE */}
            {(submitError || workflowError) && (
              <p
                style={{
                  color: 'var(--missing)',
                  fontSize: 13,
                  marginTop: 16,
                }}
              >
                {submitError || workflowError}
              </p>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="button"
              className="br-btn br-btn-primary"
              style={{
                width: '100%',
                marginTop: 24,
                minHeight: 48,
              }}
              onClick={handleSubmit}
              disabled={isSubmittingClarifications}
            >
              {isSubmittingClarifications ? (
                <Loader2 size={17} className="ad-spin" />
              ) : (
                <ArrowRight size={17} />
              )}

              {isSubmittingClarifications
                ? 'Generating Project Brief...'
                : questions.length
                  ? 'Submit Answers & Generate Brief'
                  : 'Generate Project Brief'}
            </button>
          </div>

          {/* PRO TIP */}
          <div
            className="br-card ad-tip-card"
            style={{ marginTop: 18 }}
          >
            <div className="ad-tip-head">
              <Lightbulb size={18} color="#facc15" />
              <strong>Pro Tip</strong>
            </div>

            <p>
              Provide clear and specific answers. BriefReady uses
              your responses to generate a structured project brief
              with scope, requirements and deliverables.
            </p>
          </div>

          {/* FOOTER */}
          <div className="ws-footer-bar">
            <button
              type="button"
              className="br-btn br-btn-secondary"
              onClick={() => setPage('input')}
              disabled={isSubmittingClarifications}
            >
              <ArrowLeft size={16} />
              Back to Input
            </button>

            <span className="ad-muted">
              Your answers are submitted together — no repeated
              clarification rounds.
            </span>
          </div>
        </>
      )}
    </WorkspaceLayout>
  );
}
