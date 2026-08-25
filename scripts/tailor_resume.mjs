#!/usr/bin/env node

/**
 * CLI Tool for Dynamic ATS Résumé Tailoring (Multi-Format Support)
 * Analyzes a target JD, matches verified candidate profile achievements,
 * and compiles into PDF, DOCX (Word), Markdown, HTML, Plain Text (TXT), or JSON Resume.
 */

import { execFile } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname, parse } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildTailoredResumeData,
  compileTailoredResumePdf,
  generateTailoredMarkdown,
  generateTailoredHtml,
  generateTailoredTxt,
  generateTailoredJson,
  generateTailoredDoc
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
  let requestedFormat = "pdf"; // 'pdf', 'docx', 'doc', 'html', 'md', 'txt', 'json', 'all'
  let customOutput = "";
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
    } else if (args[i] === '--format' || args[i] === '-f') {
      requestedFormat = String(args[++i]).toLowerCase();
    } else if (args[i] === '--output' || args[i] === '-o') {
      customOutput = args[++i];
    } else if (args[i] === '--title' || args[i] === '-t') {
      targetRoleTitle = args[++i];
    } else if (args[i] === '--import') {
      autoImport = true;
    }
  }

  // Auto-detect format from customOutput extension if provided
  if (customOutput && !args.includes('--format') && !args.includes('-f')) {
    const ext = parse(customOutput).ext.replace('.', '').toLowerCase();
    if (['pdf', 'docx', 'doc', 'html', 'md', 'txt', 'json'].includes(ext)) {
      requestedFormat = ext;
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

  console.log(`[*] Analyzing Job Description & Extracting ATS Keywords...`);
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

  const baseFilename = customOutput ? customOutput.replace(/\.[^/.]+$/, '') : 'tailored_resume';
  const shouldGen = (fmt) => requestedFormat === 'all' || requestedFormat === fmt || (fmt === 'docx' && requestedFormat === 'doc');

  let generatedPdfPath = null;

  // 1. Markdown
  if (shouldGen('md') || shouldGen('markdown')) {
    const mdPath = customOutput && (requestedFormat === 'md' || requestedFormat === 'markdown') ? resolve(customOutput) : resolve(`${baseFilename}.md`);
    const mdContent = generateTailoredMarkdown(tailoredData);
    writeFileSync(mdPath, mdContent, 'utf8');
    console.log(`[✓] Markdown Résumé: ${mdPath}`);
  }

  // 2. HTML
  if (shouldGen('html')) {
    const htmlPath = customOutput && requestedFormat === 'html' ? resolve(customOutput) : resolve(`${baseFilename}.html`);
    const htmlContent = generateTailoredHtml(tailoredData);
    writeFileSync(htmlPath, htmlContent, 'utf8');
    console.log(`[✓] Semantic ATS HTML Résumé: ${htmlPath}`);
  }

  // 3. Plain Text (TXT)
  if (shouldGen('txt') || shouldGen('text')) {
    const txtPath = customOutput && (requestedFormat === 'txt' || requestedFormat === 'text') ? resolve(customOutput) : resolve(`${baseFilename}.txt`);
    const txtContent = generateTailoredTxt(tailoredData);
    writeFileSync(txtPath, txtContent, 'utf8');
    console.log(`[✓] Plain Text (TXT) Résumé: ${txtPath}`);
  }

  // 4. JSON Resume Schema
  if (shouldGen('json')) {
    const jsonPath = customOutput && requestedFormat === 'json' ? resolve(customOutput) : resolve(`${baseFilename}.json`);
    const jsonContent = generateTailoredJson(tailoredData);
    writeFileSync(jsonPath, jsonContent, 'utf8');
    console.log(`[✓] JSON Resume (JSON-Schema): ${jsonPath}`);
  }

  // 5. Microsoft Word (.docx / .doc)
  if (shouldGen('docx') || shouldGen('doc')) {
    const docPath = customOutput && (requestedFormat === 'docx' || requestedFormat === 'doc') ? resolve(customOutput) : resolve(`${baseFilename}.doc`);
    const docContent = generateTailoredDoc(tailoredData);
    writeFileSync(docPath, docContent, 'utf8');
    console.log(`[✓] Word Document (.doc / .docx): ${docPath}`);
  }

  // 6. Vector PDF
  if (shouldGen('pdf')) {
    const pdfPath = customOutput && requestedFormat === 'pdf' ? resolve(customOutput) : resolve(`${baseFilename}.pdf`);
    const pdfBuffer = compileTailoredResumePdf(tailoredData);
    writeFileSync(pdfPath, pdfBuffer);
    generatedPdfPath = pdfPath;
    console.log(`[✓] 100% ATS-Parseable Vector PDF: ${pdfPath} (${pdfBuffer.length} bytes)`);
  }

  // Auto-import if PDF was generated and --import was requested
  if (autoImport && generatedPdfPath) {
    console.log("[*] Importing tailored PDF into job-application-agent vault...");
    const importResult = await runCli(['resume', 'import', generatedPdfPath]);
    console.log(`[✓] Active resume updated! SHA-256: ${importResult.sha256.slice(0, 16)}...`);
  }

  console.log(`\nSuccessfully generated in '${requestedFormat}' format!`);
}

main().catch(err => {
  console.error(`[!] Tailoring Error: ${err.message}`);
  process.exit(1);
});
