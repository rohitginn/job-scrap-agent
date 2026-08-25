#!/usr/bin/env node

/**
 * One-Time Quick Onboarding Script for High-Autonomy Job Application Agent
 * Sets up profile in OS Keychain, imports canonical resume, and grants routine autonomy.
 */

import { execFile } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const __dirname = dirname(fileURLToPath(import.meta.url));
const CLI_PATH = resolve(__dirname, '..', 'job-application-agent', 'scripts', 'job-application.mjs');

async function runCli(args, stdinText = null) {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = execFile('node', [CLI_PATH, ...args], { encoding: 'utf8' }, (error, stdout, stderr) => {
      if (error) {
        return rejectPromise(new Error(stderr || error.message));
      }
      try {
        resolvePromise(JSON.parse(stdout.trim()));
      } catch {
        resolvePromise(stdout.trim());
      }
    });
    if (stdinText && child.stdin) {
      child.stdin.write(stdinText);
      child.stdin.end();
    }
  });
}

const DEFAULT_PROFILE = {
  name: "Candidate Name",
  email: "candidate@example.com",
  phone: "+91 98765 43210",
  location: "Bengaluru, Karnataka, India",
  primaryCity: "Bengaluru",
  workAuthorization: "India Citizen, Authorized to work in India",
  linkedin: "https://linkedin.com/in/example",
  github: "https://github.com/example",
  portfolio: "https://example.com",
  website: "https://example.com",
  twitter: "https://x.com/example",
  availability: "30 days",
  noticePeriod: "30 days",
  servingNotice: false,
  currentCtc: "24 LPA",
  expectedCtc: "32-36 LPA",
  fixedCtc: "22 LPA",
  variableCtc: "2 LPA",
  compensationFloor: { amount: 3000000, currency: "INR", period: "year" },
  roleFamilies: ["full-stack", "product-engineering", "ai-ml", "backend"],
  seniority: ["senior", "staff", "lead"],
  skills: ["TypeScript", "Python", "React", "Node.js", "PostgreSQL", "AWS", "Docker", "AI agents"],
  targetLocations: ["Bengaluru", "Hyderabad", "Pune", "Gurugram", "Remote India"],
  excludedLocations: [],
  workModes: ["remote", "hybrid"],
  willingToRelocate: true,
  requiresSponsorship: false,
  degree: "Bachelor of Technology (B.Tech) in Computer Science",
  college: "Tier-1 Engineering Institute",
  graduationYear: 2019,
  cgpaOrPercentage: "8.7 / 10",
  defaultMotivation: "I am drawn by your engineering scale, technical innovation, and strong product culture. My background directly covers the core technical requirements, and I can deliver immediate impact.",
  gender: "Prefer not to say",
  industries: ["AI", "developer tools", "fintech", "saas"],
  excludedCompanies: [],
  submissionMode: "routine-auto",
  yearsExperience: 6,
  autoSubmitMinScore: 80,
  manualReviewMinScore: 70,
  minMustHaveCoverage: 70
};

async function main() {
  const profileArg = process.argv[2];
  const resumeArg = process.argv[3];

  let candidateProfile = DEFAULT_PROFILE;

  if (profileArg && existsSync(resolve(profileArg))) {
    console.log(`[*] Loading profile from: ${profileArg}`);
    candidateProfile = JSON.parse(readFileSync(resolve(profileArg), 'utf8'));
  } else {
    console.log('[*] Using comprehensive Indian Tech Profile template (override by passing a profile.json file).');
  }

  // 1. Store Profile in OS Keychain
  console.log('[1/3] Storing candidate profile in OS Keychain...');
  const profileResult = await runCli(['profile', 'set', '--stdin'], JSON.stringify(candidateProfile));
  console.log(`[✓] Profile stored successfully! (${profileResult.fields?.length || 0} fields secured in Keychain)`);

  // 2. Grant Standing Routine Autonomy
  console.log('[2/3] Granting standing routine autonomy (routine-auto)...');
  const autonomyResult = await runCli(['autonomy', 'grant', '--stdin'], JSON.stringify({ mode: 'routine-auto' }));
  console.log(`[✓] Autonomy granted! Routine submissions and uploads will proceed without per-job interruption.`);

  // 3. Import Resume if provided
  if (resumeArg && existsSync(resolve(resumeArg))) {
    console.log(`[3/3] Importing canonical résumé from ${resumeArg}...`);
    const resumeResult = await runCli(['resume', 'import', resolve(resumeArg)]);
    console.log(`[✓] Canonical résumé imported and SHA-256 verified! (${resumeResult.bytes} bytes)`);
  } else {
    console.log('[3/3] Résumé import skipped (pass resume path as second argument: `node scripts/quick_onboard.mjs [profile.json] [resume.pdf]`).');
  }

  // Verify status
  const status = await runCli(['profile', 'check']);
  console.log('\n================ ONBOARDING COMPLETE ================');
  console.log(`Profile Configured: ${status.configured ? 'YES (Valid)' : 'NEEDS ATTENTION'}`);
  console.log(`Autonomy Mode: ${autonomyResult.mode}`);
  console.log(`Target Role Families: ${candidateProfile.roleFamilies.join(', ')}`);
  console.log(`Target Locations: ${candidateProfile.targetLocations.join(', ')}`);
  console.log(`Notice Period: ${candidateProfile.noticePeriod}`);
  console.log(`Expected CTC: ${candidateProfile.expectedCtc}`);
  console.log('=====================================================\n');
}

main().catch(err => {
  console.error(`[!] Onboarding Error: ${err.message}`);
  process.exit(1);
});
