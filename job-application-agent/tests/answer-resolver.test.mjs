import assert from 'node:assert/strict';
import test from 'node:test';

import { resolveQuestion } from '../scripts/answer-resolver.mjs';

const mockProfile = {
  name: "Test Candidate",
  email: "candidate@example.com",
  phone: "+91 98765 43210",
  location: "Bengaluru, Karnataka, India",
  primaryCity: "Bengaluru",
  noticePeriod: "30 days",
  servingNotice: false,
  currentCtc: "24 LPA",
  expectedCtc: "32 LPA",
  yearsExperience: 6,
  skills: ["TypeScript", "Python", "React", "Node.js", "PostgreSQL"],
  degree: "B.Tech in Computer Science",
  college: "National Institute of Technology",
  graduationYear: 2019,
  cgpaOrPercentage: "8.7 / 10",
  willingToRelocate: true,
  requiresSponsorship: false,
  linkedin: "https://linkedin.com/in/test",
  github: "https://github.com/test",
  portfolio: "https://test.dev",
  gender: "Prefer not to say"
};

test('auto-resolves notice period in text, numeric, and select dropdowns', () => {
  assert.equal(resolveQuestion('What is your Notice Period?', mockProfile), '30 days');
  assert.equal(resolveQuestion('Notice period in days', mockProfile, { type: 'number' }), 30);
  assert.equal(resolveQuestion('How soon can you join?', mockProfile, { options: ['Immediate', '30 days', '60 days', '90 days'] }), '30 days');
});

test('auto-resolves current and expected CTC', () => {
  assert.equal(resolveQuestion('Current CTC', mockProfile), '24 LPA');
  assert.equal(resolveQuestion('Current CTC (in INR)', mockProfile, { type: 'number' }), 2400000);
  assert.equal(resolveQuestion('Expected CTC / Salary Expectations', mockProfile), '32 LPA');
  assert.equal(resolveQuestion('Expected annual salary (INR)', mockProfile, { type: 'number' }), 3200000);
});

test('auto-resolves total experience and skill-specific experience', () => {
  assert.equal(resolveQuestion('Total years of experience', mockProfile, { type: 'number' }), 6);
  assert.equal(resolveQuestion('Years of experience with React', mockProfile, { type: 'number' }), 5);
  assert.equal(resolveQuestion('How many years of experience do you have with Rust?', mockProfile, { type: 'number' }), 0);
});

test('auto-resolves work authorization, sponsorship, and relocation', () => {
  assert.equal(resolveQuestion('Are you legally authorized to work in India?', mockProfile), 'Yes');
  assert.equal(resolveQuestion('Will you require visa sponsorship now or in the future?', mockProfile), 'No');
  assert.equal(resolveQuestion('Are you willing to relocate to Bangalore or work hybrid?', mockProfile), 'Yes');
});

test('auto-resolves education and links', () => {
  assert.equal(resolveQuestion('Highest level of education / Degree', mockProfile), 'B.Tech in Computer Science');
  assert.equal(resolveQuestion('Year of Graduation', mockProfile, { type: 'number' }), 2019);
  assert.equal(resolveQuestion('LinkedIn profile URL', mockProfile), 'https://linkedin.com/in/test');
  assert.equal(resolveQuestion('GitHub URL', mockProfile), 'https://github.com/test');
});

test('auto-resolves standard compliance and EEO questions', () => {
  assert.equal(resolveQuestion('Are you 18 years of age or older?', mockProfile), 'Yes');
  assert.equal(resolveQuestion('Do you have any active non-compete agreements?', mockProfile), 'No');
  assert.equal(resolveQuestion('Gender identity', mockProfile, { options: ['Male', 'Female', 'Prefer not to say'] }), 'Prefer not to say');
});
