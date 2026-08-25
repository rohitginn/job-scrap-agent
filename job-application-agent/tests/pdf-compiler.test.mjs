import assert from 'node:assert/strict';
import test from 'node:test';

import { ATSPdfBuilder } from '../scripts/pdf-compiler.mjs';

test('compiles a valid PDF 1.4 document buffer', () => {
  const builder = new ATSPdfBuilder({
    pageWidth: 612,
    pageHeight: 792
  });

  builder.addHeaderName('John Doe', 'Senior Full Stack Engineer');
  builder.addContactInfo(['Bengaluru, India', '+91 98765 43210', 'john@example.com', 'github.com/johndoe']);
  builder.addSectionHeading('Technical Skills');
  builder.addSkillCategory('Languages', ['TypeScript', 'Python', 'Go', 'SQL']);
  builder.addSectionHeading('Work Experience');
  builder.addJobRole('Staff Engineer', 'Tech Unicorn Inc.', 'Bengaluru, India | 2021 – Present');
  builder.addBullet('Architected scalable microservices handling 10M+ daily requests using Node.js and AWS.');
  builder.addBullet('Reduced p99 database latency by 45% through Redis caching and PostgreSQL query optimizations.');

  const pdfBuffer = builder.compile();
  assert.ok(Buffer.isBuffer(pdfBuffer));
  assert.ok(pdfBuffer.length > 500);

  const header = pdfBuffer.subarray(0, 8).toString('latin1');
  assert.ok(header.startsWith('%PDF-1.4'));

  const pdfString = pdfBuffer.toString('latin1');
  assert.ok(pdfString.includes('/Type /Catalog'));
  assert.ok(pdfString.includes('/BaseFont /Helvetica'));
  assert.ok(pdfString.includes('/BaseFont /Helvetica-Bold'));
  assert.ok(pdfString.includes('%%EOF'));
});
