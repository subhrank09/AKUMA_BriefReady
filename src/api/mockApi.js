import { DEFAULT_ANALYSIS } from '../data/sampleData';

export async function runMockAnalysis(rawText) {
  await new Promise((resolve) => setTimeout(resolve, 350));

  const lower = rawText.toLowerCase();
  const hasBudget = /budget|₹|\$|rs\.?|inr|usd/.test(lower);
  const hasDeadline = /deadline|days|weeks|months|by [a-z]+/.test(lower);

  return {
    ...DEFAULT_ANALYSIS,
    unclear: hasBudget
      ? DEFAULT_ANALYSIS.unclear.filter((i) => !i.label.startsWith('Budget'))
      : DEFAULT_ANALYSIS.unclear,
    missing: hasDeadline
      ? DEFAULT_ANALYSIS.missing.filter((i) => !i.label.startsWith('Deadline'))
      : DEFAULT_ANALYSIS.missing,
    brief: {
      ...DEFAULT_ANALYSIS.brief,
      overview: `Draft brief generated from request: "${rawText.slice(0, 180)}${
        rawText.length > 180 ? '...' : ''
      }"`,
    },
  };
}