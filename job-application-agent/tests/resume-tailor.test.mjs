import assert from 'node:assert/strict';
import test from 'node:test';

import {
  extractJdKeywords,
  evaluateAtsMatch,
  buildTailoredResumeData,
  compileTailoredResumePdf,
  generateTailoredMarkdown,
  generateTailoredHtml,
  generateTailoredTxt,
  generateTailoredJson,
  generateTailoredDoc
} from '../scripts/resume-tailor.mjs';

const mockProfile = {
  name: "Candidate Name",
  email: "candidate@example.com",
  phone: "+91 98765 43210",
  location: "Bengaluru, India",
  skills: ["TypeScript", "React", "Node.js", "Python", "PostgreSQL", "AWS", "Docker", "Redis", "Microservices"],
  yearsExperience: 6,
  roleFamilies: ["full-stack", "backend"],
  degree: "B.Tech Computer Science",
  college: "National Institute of Technology",
  graduationYear: 2019
};

const mockJd = `
  Senior Software Engineer - Full Stack
  We are looking for an experienced developer with:
  - Strong TypeScript, React, and Node.js skills
  - Expertise in PostgreSQL and Redis database optimization
  - Experience deploying Docker containers on AWS
  - Knowledge of Kubernetes and GraphQL is a plus
`;

test('extracts and canonicalizes keywords and acronyms from JD', () => {
  const extracted = extractJdKeywords(mockJd);
  assert.ok(extracted.keywords.includes('TypeScript'));
  assert.ok(extracted.keywords.includes('React'));
  assert.ok(extracted.keywords.includes('Node.js'));
  assert.ok(extracted.keywords.includes('PostgreSQL'));
  assert.ok(extracted.keywords.includes('AWS'));
  assert.ok(extracted.keywords.includes('Docker'));
  assert.ok(extracted.keywords.includes('Kubernetes'));
  assert.ok(extracted.keywords.includes('GraphQL'));
});

test('evaluates ATS match rate and identifies transparent gaps without hallucinations', () => {
  const extracted = extractJdKeywords(mockJd);
  const evaluation = evaluateAtsMatch(mockProfile, extracted);

  assert.ok(evaluation.matchScore >= 70);
  assert.ok(evaluation.matched.includes('TypeScript'));
  assert.ok(evaluation.matched.includes('React'));
  assert.ok(evaluation.matched.includes('Node.js'));
  assert.ok(evaluation.matched.includes('PostgreSQL'));
  assert.ok(evaluation.matched.includes('AWS'));

  // Missing skills from profile should be transparently flagged
  assert.ok(evaluation.missing.includes('Kubernetes') || evaluation.missing.includes('GraphQL'));
});

test('builds tailored resume data and exports across multiple formats', () => {
  const tailored = buildTailoredResumeData(mockProfile, mockJd, 'Senior Full Stack Engineer');
  assert.equal(tailored.name, 'Candidate Name');
  assert.equal(tailored.title, 'Senior Full Stack Engineer');

  // 1. Markdown
  const md = generateTailoredMarkdown(tailored);
  assert.ok(md.includes('## PROFESSIONAL SUMMARY'));
  assert.ok(md.includes('## TECHNICAL SKILLS'));
  assert.ok(md.includes('## WORK EXPERIENCE'));

  // 2. HTML
  const html = generateTailoredHtml(tailored);
  assert.ok(html.includes('<!DOCTYPE html>'));
  assert.ok(html.includes('Professional Summary'));
  assert.ok(html.includes('Technical Skills'));

  // 3. Plain Text (TXT)
  const txt = generateTailoredTxt(tailored);
  assert.ok(txt.includes('================================================================================'));
  assert.ok(txt.includes('PROFESSIONAL SUMMARY'));

  // 4. JSON Resume
  const jsonStr = generateTailoredJson(tailored);
  const jsonObj = JSON.parse(jsonStr);
  assert.equal(jsonObj.basics.name, 'Candidate Name');
  assert.ok(jsonObj.skills.length > 0);
  assert.ok(jsonObj.work.length > 0);

  // 5. Word / Docx
  const docxHtml = generateTailoredDoc(tailored);
  assert.ok(docxHtml.includes('xmlns:w='));
  assert.ok(docxHtml.includes('PROFESSIONAL SUMMARY'));

  // 6. Vector PDF
  const pdfBuffer = compileTailoredResumePdf(tailored);
  assert.ok(Buffer.isBuffer(pdfBuffer));
  assert.ok(pdfBuffer.length > 1000);
  assert.ok(pdfBuffer.subarray(0, 8).toString('latin1').startsWith('%PDF-1.4'));
});
