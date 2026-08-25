#!/usr/bin/env node

/**
 * CLI Tool for Dynamic ATS Résumé Tailoring
 * Analyzes a target JD, matches verified candidate profile achievements,
 * and compiles into a 100% ATS-parseable single-column PDF.
 */

import { execFile } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildTailoredResumeData,
  compileTailoredResumePdf,
  generateTailoredMarkdown
} from '../job-application-agent/scripts/resume-tailor.mjs';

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
  noticePeriod: "30 days",
  currentCtc: "24 LPA",
  expectedCtc: "32 LPA",
  roleFamilies: ["full-stack", "product-engineering", "backend", "ai-ml"],
  seniority: ["senior", "staff", "lead"],
  skills: ["TypeScript", "Python", "React", "Node.js", "PostgreSQL", "AWS", "Docker", "Kubernetes", "Redis", "Microservices", "RESTful APIs", "System Design", "AI Agents", "MCP", "Next.js", "CI/CD"],
  targetLocations: ["Bengaluru", "Remote", "India", "Hyderabad", "Pune"],
  workModes: ["remote", "hybrid"],
  degree: "Bachelor of Technology (B.Tech) in Computer Science",
  college: "Tier-1 Engineering Institute",
  graduationYear: 2019,
  cgpaOrPercentage: "8.7 / 10",
  yearsExperience: 6
};

async function main() {
  const args = process.argv.slice(2);
  let jdText = "";
  let profile = DEFAULT_PROFILE;
  let pdfOut = "tailored_resume.pdf";
  let mdOut = "tailored_resume.md";
  let autoImport = false;
  let targetRoleTitle = "";

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--jd' || args[i] === '-j') {
      const fileOrText = args[++i];
      if (existsSync(resolve(fileOrText))) {
        jdText = readFileSync(resolve(fileOrText), 'utf8');
      } else {
        jdText = fileOrText;
      }
    } else if (args[i] === '--profile' || args[i] === '-p') {
      const pFile = args[++i];
      if (existsSync(resolve(pFile))) {
        profile = JSON.parse(readFileSync(resolve(pFile), 'utf8'));
      }
    } else if (args[i] === '--output' || args[i] === '-o') {
      pdfOut = args[++i];
    } else if (args[i] === '--title' || args[i] === '-t') {
      targetRoleTitle = args[++i];
    } else if (args[i] === '--import') {
      autoImport = true;
    }
  }

  if (!jdText) {
    console.log("[*] No JD provided. Using standard High-Impact Full Stack JD for tailoring demonstration.");
    jdText = `
      We are looking for a Senior Full Stack Engineer to lead the architecture of our core microservices.
      Requirements:
      - Strong experience with TypeScript, React, Next.js, and Node.js.
      - Proven expertise in PostgreSQL, Redis caching, and database query optimization.
      - Experience deploying distributed systems on AWS, Docker, Kubernetes, and CI/CD pipelines.
      - Passion for AI Agents, Model Context Protocol (MCP), and modern system design.
    `;
  }

  console.log("[*] Analyzing Job Description & Extracting ATS Keywords...");
  const tailoredData = buildTailoredResumeData(profile, jdText, targetRoleTitle);
  const analysis = tailoredData.analysis;

  console.log("\n================ ATS MATCH & GAP REPORT ================");
  console.log(`🎯 Estimated ATS Keyword Match Score: ${analysis.matchScore}%`);
  console.log(`✅ Evidenced Matched Keywords (${analysis.matched.length}):`);
  console.log(`   ${analysis.matched.join(', ')}`);
  if (analysis.missing.length > 0) {
    console.log(`⚠️ Transparent Gaps / Unverified JD Requirements (${analysis.missing.length}):`);
    console.log(`   ${analysis.missing.join(', ')} (Flagged, NOT hallucinated)`);
  }
  console.log("========================================================\n");

  // 1. Write Markdown
  const mdContent = generateTailoredMarkdown(tailoredData);
  const mdPath = resolve(mdOut);
  writeFileSync(mdPath, mdContent, 'utf8');
  console.log(`[✓] Tailored ATS Markdown saved to: ${mdPath}`);

  // 2. Compile PDF
  const pdfBuffer = compileTailoredResumePdf(tailoredData);
  const pdfPath = resolve(pdfOut);
  writeFileSync(pdfPath, pdfBuffer);
  console.log(`[✓] 100% ATS-Parseable Single-Column Vector PDF generated: ${pdfPath} (${pdfBuffer.length} bytes)`);

  // 3. Auto-import into job-application-agent if requested
  if (autoImport) {
    console.log("[*] Importing tailored PDF into job-application-agent vault...");
    const importResult = await runCli(['resume', 'import', pdfPath]);
    console.log(`[✓] Active resume updated! SHA-256: ${importResult.sha256.slice(0, 16)}...`);
  }

  console.log(`\nReady for auto-submission with maximum keyword density and zero hallucinations!`);
}

main().catch(err => {
  console.error(`[!] Tailoring Error: ${err.message}`);
  process.exit(1);
});
