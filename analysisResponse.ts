import type { CareerReport } from '../types/career';

export function parseAnalysisResponse(text: string, contentType: string, status: number): CareerReport {
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new Error('PRISM received a web page instead of analysis data. Reopen the published app in your browser and sign in if prompted. If this persists, its API route needs repair.');
  }
  let payload: unknown;
  try { payload = JSON.parse(text); }
  catch { throw new Error('The analysis server returned invalid or empty JSON. Please retry.'); }
  if (!payload || typeof payload !== 'object') throw new Error('The analysis server returned an invalid response. Please retry.');
  const body = payload as { report?: Partial<CareerReport>; error?: unknown };
  if (status < 200 || status >= 300) throw new Error(typeof body.error === 'string' ? body.error : `Analysis request failed (HTTP ${status}).`);
  const report = body.report;
  if (!report || typeof report.id !== 'string' || !Array.isArray(report.careerPaths) || !report.careerPaths.length || !Array.isArray(report.skillGaps) || !report.skillGaps.length || !Array.isArray(report.citations) || !report.intakeSnapshot || !report.roadmap?.[30]?.tasks || !report.roadmap?.[60]?.tasks || !report.roadmap?.[90]?.tasks || !report.careerCard) {
    throw new Error('PRISM received an incomplete career report. Please click Retry Analysis.');
  }
  return report as CareerReport;
}
