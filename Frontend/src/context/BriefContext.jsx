
import React, { createContext, useContext, useState } from 'react';

const BriefContext = createContext(null);

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/$/, '');

const EMPTY_BRIEF = {
  project_title: '',
  project_overview: '',
  category: 'other',
  functional_requirements: [],
  non_functional_requirements: [],
  deliverables: [],
  assumptions: [],
  constraints: [],
  acceptance_criteria: [],
};

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = payload?.detail;

    const message =
      typeof detail === 'string'
        ? detail
        : Array.isArray(detail)
          ? detail.map((item) => item.msg || JSON.stringify(item)).join(', ')
          : `Request failed (${response.status})`;

    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function itemText(item) {
  if (typeof item === 'string') return item.trim();

  if (item && typeof item === 'object') {
    return String(
      item.label || item.title || item.text || item.description || ''
    ).trim();
  }

  return '';
}

function normalizeList(value) {
  return asArray(value).map(itemText).filter(Boolean);
}

function normalizeQuestion(question, index = 0) {
  if (typeof question === 'string') {
    return {
      question_id: '',
      question,
      is_required: true,
      reason: '',
      related_requirement: '',
    };
  }

  return {
    question_id: String(
      question?.question_id || question?.id || ''
    ),
    question: String(
      question?.question || question?.text || ''
    ),
    is_required: question?.is_required !== false,
    reason: question?.reason || '',
    related_requirement: question?.related_requirement || '',
  };
}

function extractQuestionList(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];

  const candidates = [
    data.clarification_questions,
    data.questions,
    data.data?.clarification_questions,
    data.data?.questions,
    data.result?.clarification_questions,
    data.result?.questions,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) return candidate;

    if (Array.isArray(candidate?.questions)) {
      return candidate.questions;
    }
  }

  return [];
}

function mapAnalysis(data, questionOverride = null) {
  const extraction = data?.extracted_requirements || {};
  const gaps = data?.gaps || {};

  const rawQuestions =
    questionOverride ?? extractQuestionList(data);

  const questions = asArray(rawQuestions)
    .map(normalizeQuestion)
    .filter((question) => question.question);

  const confirmed = [
    ...asArray(extraction.functional_requirements),
    ...asArray(extraction.non_functional_requirements),
    ...asArray(extraction.technical_preferences),
  ]
    .map((item) => ({
      title: itemText(item),
      evidence: 'Extracted from the client request',
    }))
    .filter((item) => item.title);

  const unclear = asArray(gaps.ambiguous_requirements)
    .map((item) => ({
      title: itemText(item),
      evidence: 'Needs clarification',
    }))
    .filter((item) => item.title);

  const missing = asArray(gaps.missing_details)
    .map((item) => ({
      title: itemText(item),
      evidence: 'Not specified in the request',
    }))
    .filter((item) => item.title);

  return {
    confirmed,
    unclear,
    missing,
    questions,
    classification: data?.classification || {},
    extraction,
    gaps,
    proTip: questions.length
      ? 'Answer the clarification questions once. BriefReady will use your answers to create the project brief.'
      : 'No clarification is required. You can generate your project brief directly.',
  };
}

// Unwraps common API response structures without losing document fields.
function unwrapDocument(payload) {
  let current = payload;

  for (let i = 0; i < 5; i += 1) {
    if (!current || typeof current !== 'object' || Array.isArray(current)) {
      break;
    }

    if (
      current.final_document &&
      typeof current.final_document === 'object'
    ) {
      current = current.final_document;
      continue;
    }

    if (
      current.document &&
      typeof current.document === 'object'
    ) {
      current = current.document;
      continue;
    }

    if (
      current.data &&
      typeof current.data === 'object' &&
      !Array.isArray(current.data)
    ) {
      current = current.data;
      continue;
    }

    if (
      current.result &&
      typeof current.result === 'object' &&
      !Array.isArray(current.result)
    ) {
      current = current.result;
      continue;
    }

    break;
  }

  return current && typeof current === 'object' ? current : {};
}

function mapDocument(payload = {}) {
  const doc = unwrapDocument(payload);

  return {
    project_title:
      doc.project_title || doc.title || 'Project Brief',

    project_overview:
      doc.project_overview ||
      doc.overview ||
      doc.description ||
      '',

    category: doc.category || 'other',

    functional_requirements: normalizeList(
      doc.functional_requirements || doc.functionalRequirements
    ),

    non_functional_requirements: normalizeList(
      doc.non_functional_requirements || doc.nonFunctionalRequirements
    ),

    deliverables: normalizeList(
      doc.deliverables ||
      doc.expected_deliverables ||
      doc.expectedDeliverables
    ),

    assumptions: normalizeList(doc.assumptions),

    constraints: normalizeList(doc.constraints),

    acceptance_criteria: normalizeList(
      doc.acceptance_criteria || doc.acceptanceCriteria
    ),
  };
}

function hasBriefContent(doc) {
  return Boolean(
    doc &&
    (
      doc.project_overview?.trim() ||
      doc.functional_requirements?.length ||
      doc.non_functional_requirements?.length ||
      doc.deliverables?.length ||
      doc.assumptions?.length ||
      doc.constraints?.length ||
      doc.acceptance_criteria?.length
    )
  );
}

export function BriefProvider({ children }) {
  const [page, setPage] = useState('home');
  const [rawInput, setRawInput] = useState('');

  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');

  const [briefDraft, setBriefDraft] = useState(EMPTY_BRIEF);
  const [sessionId, setSessionId] = useState('');

  const [isSubmittingClarifications, setIsSubmittingClarifications] =
    useState(false);

  const [isSavingBrief, setIsSavingBrief] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [isFinalized, setIsFinalized] = useState(false);

  const [workflowError, setWorkflowError] = useState('');

  // Prevent duplicate clarification POSTs if generation needs retrying.
  const [clarificationsSubmitted, setClarificationsSubmitted] =
    useState(false);

  const analyzeRequest = async (text, skipQuestionnaire = false) => {
    const trimmed = (text || '').trim();

    if (!trimmed) return null;

    setIsAnalyzing(true);
    setAnalysisError('');
    setWorkflowError('');
    setSessionId('');
    setAnalysis(null);
    setBriefDraft(EMPTY_BRIEF);
    setIsFinalized(false);
    setClarificationsSubmitted(false);

    try {
      const data = await apiRequest('/api/analyze', {
        method: 'POST',
        body: JSON.stringify({
          raw_request: trimmed,
        }),
      });

      const newSessionId = data.session_id || data.id;

      if (!newSessionId) {
        throw new Error(
          'Analysis succeeded, but the backend did not return a project session ID.'
        );
      }

      setSessionId(newSessionId);

      // Reuse the initial AI-generated document when the user skips questions.
      if (skipQuestionnaire) {
        const initialResponse = await apiRequest(
          `/api/projects/${newSessionId}/use-initial-brief`,
          { method: 'POST' }
        );
        const initialBrief = mapDocument(initialResponse);
        if (!hasBriefContent(initialBrief)) {
          throw new Error('The initial brief could not be prepared. Please try again.');
        }
        setBriefDraft(initialBrief);
        setAnalysis(mapAnalysis(data, []));
        setIsFinalized(false);
        return { ...initialBrief, skipQuestionnaire: true };
      }

      let backendQuestions = extractQuestionList(data);

      try {
        const questionResponse = await apiRequest(
          `/api/projects/${newSessionId}/questions`
        );

        const fetchedQuestions = extractQuestionList(questionResponse);

        if (fetchedQuestions.length > 0 || backendQuestions.length === 0) {
          backendQuestions = fetchedQuestions;
        }
      } catch (questionError) {
        console.warn(
          'Could not fetch the questions endpoint. Using analysis response.',
          questionError
        );
      }

      const mappedAnalysis = mapAnalysis(data, backendQuestions);

      setAnalysis(mappedAnalysis);

      // Initial document is not treated as the final generated brief.
      setBriefDraft(mapDocument(data.initial_document || EMPTY_BRIEF));

      return mappedAnalysis;
    } catch (error) {
      setAnalysis(null);
      setAnalysisError(error.message || 'Could not analyse the request.');
      setSessionId('');
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const submitClarifications = async (answers = {}) => {
    if (!sessionId) {
      throw new Error(
        'Project session is missing. Please analyse the request again.'
      );
    }

    setIsSubmittingClarifications(true);
    setWorkflowError('');

    try {
      const questions = analysis?.questions || [];

      const requiredQuestions = questions.filter(
        (question) => question.is_required
      );

      const missingAnswers = requiredQuestions.filter(
        (question) =>
          !String(answers[question.question_id] || '').trim()
      );

      if (missingAnswers.length > 0) {
        throw new Error(
          `Please answer all ${missingAnswers.length} required clarification question(s).`
        );
      }

      const cleanAnswers = {};

      Object.entries(answers || {}).forEach(([id, value]) => {
        const answer = String(value || '').trim();

        if (answer) {
          cleanAnswers[id] = answer;
        }
      });

      // Submit answers once only. Optional unanswered questions are skipped.
      if (
        Object.keys(cleanAnswers).length > 0 &&
        !clarificationsSubmitted
      ) {
        await apiRequest(`/api/clarifications/${sessionId}`, {
          method: 'POST',
          body: JSON.stringify({
            clarification_answers: cleanAnswers,
          }),
        });

        setClarificationsSubmitted(true);
      }

      // If there are no questions, this endpoint is called directly.
      const result = await apiRequest(
        `/api/projects/${sessionId}/generate-brief`,
        { method: 'POST' }
      );

      console.log('GENERATE BRIEF RESPONSE:', result);

      const document = mapDocument(result);

      if (!hasBriefContent(document)) {
        throw new Error(
          'The backend returned a response, but no project brief content was found. Check the Generate Brief response in the browser console.'
        );
      }

      setBriefDraft(document);
      setIsFinalized(false);
      setWorkflowError('');

      return document;
    } catch (error) {
      setWorkflowError(
        error.message || 'Could not generate the project brief.'
      );
      throw error;
    } finally {
      setIsSubmittingClarifications(false);
    }
  };

  const saveBrief = async (document = briefDraft) => {
    if (!sessionId) {
      throw new Error('Project session is missing.');
    }

    const normalizedDocument = mapDocument(document);

    if (!hasBriefContent(normalizedDocument)) {
      throw new Error(
        'The project brief is empty. Generate the brief before saving.'
      );
    }

    setIsSavingBrief(true);
    setWorkflowError('');

    try {
      const response = await apiRequest(
        `/api/projects/${sessionId}/document`,
        {
          method: 'PUT',
          body: JSON.stringify({
            final_document: normalizedDocument,
          }),
        }
      );

      console.log('SAVE BRIEF RESPONSE:', response);

      const returnedDocument = mapDocument(response);

      // Some APIs return only a success message after saving.
      const savedDocument = hasBriefContent(returnedDocument)
        ? returnedDocument
        : normalizedDocument;

      setBriefDraft(savedDocument);

      return savedDocument;
    } catch (error) {
      setWorkflowError(error.message || 'Could not save your edits.');
      throw error;
    } finally {
      setIsSavingBrief(false);
    }
  };

  const finalizeBrief = async () => {
    if (!sessionId) {
      throw new Error('Project session is missing.');
    }

    setIsFinalizing(true);
    setWorkflowError('');

    try {
      const result = await apiRequest(
        `/api/projects/${sessionId}/finalize`,
        { method: 'POST' }
      );

      if (result?.final_document) {
        const finalizedDocument = mapDocument(result.final_document);

        if (hasBriefContent(finalizedDocument)) {
          setBriefDraft(finalizedDocument);
        }
      }

      setIsFinalized(true);

      return result;
    } catch (error) {
      setWorkflowError(error.message || 'Could not finalize the brief.');
      throw error;
    } finally {
      setIsFinalizing(false);
    }
  };

  const downloadBrief = async () => {
    if (!sessionId) {
      throw new Error('Project session is missing.');
    }

    if (!isFinalized) {
      throw new Error(
        'Please confirm the final brief before downloading the PDF.'
      );
    }

    const response = await fetch(
      `${API_BASE}/api/projects/${sessionId}/download`
    );

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));

      throw new Error(
        payload?.detail || `Download failed (${response.status})`
      );
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = 'briefready-project-brief.pdf';

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadQuestionnaire = async () => {
    if (!sessionId) throw new Error('Project session is missing.');

    const response = await fetch(
      `${API_BASE}/api/projects/${sessionId}/questions/download`
    );

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload?.detail || `Questionnaire download failed (${response.status})`);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'AKUMA_Client_Questionnaire.pdf';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const resetWorkspace = () => {
    setRawInput('');
    setAnalysis(null);
    setAnalysisError('');
    setBriefDraft(EMPTY_BRIEF);
    setSessionId('');
    setIsFinalized(false);
    setClarificationsSubmitted(false);
    setWorkflowError('');
    setPage('input');
  };

  return (
    <BriefContext.Provider
      value={{
        page,
        setPage,

        rawInput,
        setRawInput,

        analysis,
        setAnalysis,

        isAnalyzing,
        analysisError,
        analyzeRequest,

        briefDraft,
        setBriefDraft,

        sessionId,

        submitClarifications,
        isSubmittingClarifications,

        saveBrief,
        isSavingBrief,

        finalizeBrief,
        isFinalizing,
        isFinalized,

        downloadBrief,
        downloadQuestionnaire,

        workflowError,
        resetWorkspace,
      }}
    >
      {children}
    </BriefContext.Provider>
  );
}

export function useBrief() {
  const context = useContext(BriefContext);

  if (!context) {
    throw new Error('useBrief must be used inside BriefProvider');
  }

  return context;
}
