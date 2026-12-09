import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAnalysisResponse } from '../src/utils/analysisResponse.ts';

const report = {
  id: 'test-report',
  careerPaths: [{ title: 'Data Analyst' }],
  skillGaps: [{ skill: 'SQL' }],
  citations: [],
  intakeSnapshot: { currentSkills: ['Excel'] },
  roadmap: { 30: { tasks: [] }, 60: { tasks: [] }, 90: { tasks: [] } },
  careerCard: {},
};

test('HTTP 200 HTML produces an API-route explanation, not a status-200 error', () => {
  assert.throws(
    () => parseAnalysisResponse('<html>PRISM</html>', 'text/html', 200),
    /web page instead of analysis data/
  );
});

test('valid report JSON is accepted', () => {
  assert.equal(
    parseAnalysisResponse(JSON.stringify({ report }), 'application/json', 200).id,
    'test-report'
  );
});

test('null, empty, and missing report responses are rejected clearly', () => {
  assert.throws(() => parseAnalysisResponse('null', 'application/json', 200), /invalid response/);
  assert.throws(() => parseAnalysisResponse('', 'application/json', 200), /invalid or empty JSON/);
  assert.throws(() => parseAnalysisResponse('{}', 'application/json', 200), /incomplete career report/);
});

test('upstream errors preserve their message', () => {
  assert.throws(
    () => parseAnalysisResponse('{"error":"Invalid intake payload"}', 'application/json', 400),
    /Invalid intake payload/
  );
});
