# 💼 High-Autonomy Job Application Agent (India & Global Tech)

[![Agent Skills](https://img.shields.io/badge/Agent_Skills-compatible-111827)](job-application-agent/SKILL.md)
[![MIT License](https://img.shields.io/badge/license-MIT-2563EB.svg)](LICENSE)

A privacy-first, evidence-based **Agent Skill** and deterministic CLI customized for the **Indian & Global Tech Job Market** (Bengaluru, Hyderabad, Pune, Gurugram, and Global Remote).

Engineered for **maximum autonomy and zero repeated interruptions** once initial onboarding is complete.

---

## 🤖 How AI Coding Agents Use This Skill

This repository is built according to the **[Agent Skills Specification](https://agentskills.io/specification)** (`job-application-agent/SKILL.md`). Any browser-capable AI coding assistant can install and run this skill.

### 1. Compatible Coding Agents
* **Google Antigravity / Gemini**
* **Claude Code / Claude Desktop**
* **Cursor / Composer**
* **GitHub Copilot CLI**
* **OpenAI Codex**
* **Cline / Roo Code / OpenHands**

---

### 2. Installing the Skill into Your Agent

Run the bundled installer to register the skill across all agent environments on your machine:

```bash
# Installs to ~/.agents/skills/job-application-agent 
# and automatically mirrors to .claude/skills, .cursor/skills, .gemini/skills, .copilot/skills
node bin/job-application-agent.mjs install
```

---

### 3. Prompting Your Agent in Natural Language

Once installed, you can talk to your AI agent naturally in chat or CLI without running manual scripts. The agent reads `SKILL.md` and uses the deterministic CLI engine under the hood:

```text
💬 "Use job-application-agent to onboard my resume and profile."

💬 "Search for senior backend and full stack roles in Bangalore and remote India."

💬 "Apply to this job posting: https://job-boards.greenhouse.io/company/jobs/12345"

💬 "Run an autonomous batch of 10 applications from discovered_jobs.json"

💬 "Show my attention queue and let me know if any OTPs/CAPTCHAs need manual action."

💬 "Record outcome: Razorpay — Senior Product Engineer — interview"

💬 "Review my application conversion rates and targeting feedback."
```

You can also trigger it via skill identifiers: `$job-application-agent` or `/job-application-agent`.

---

## ⚡ Key Architecture Highlights

* **Dynamic ATS Résumé Tailoring (`scripts/tailor_resume.mjs`)**: Extracts keywords from any target JD, matches verified candidate achievements, formats into a strict single-column ATS layout, and compiles directly into a clean vector PDF without hallucinations.
* **Zero-Friction Autonomy**: Exhaustive one-time onboarding collects all education, Indian employment details (Notice period, CTC in LPA), and compliance answers once.
* **Auto-Answer Resolver (`answer-resolver.mjs`)**: Automatically answers ~95% of screening prompts and form questions (Notice period, CTC, WFO/Hybrid relocation, degree/CGPA) without prompting the candidate.
* **Integrated Multi-Board Discovery (JobSpy)**: Scrapes **Naukri.com, LinkedIn India, and Indeed India** in parallel.
* **Direct ATS Support**: Seamlessly applies to top Indian tech startups & MNCs using **Greenhouse, Lever, Ashby, Workday, Instahyre, and Cutshort**.
* **OS-Backed Security**: Private credentials & profile stored in **macOS Keychain** or **Windows DPAPI**. Plaintext resumes and personal data never leave your local machine.
* **Deduplication & Cooldown**: Enforces 15-day employer cooldowns and strict requisition duplicate checks.
* **Non-Blocking Attention Queue**: If a portal requires human action (e.g., visual CAPTCHA or SMS OTP), it queues the item for later and immediately continues with the next job.

---

## 🚀 Quick Start in 4 Steps

### 1. One-Time Onboarding (Store in OS Keychain)
Run the guided onboarding script to store your profile and import your canonical résumé:

```bash
node scripts/quick_onboard.mjs [path/to/my-profile.json] [path/to/my-resume.pdf]
```

### 2. Multi-Platform Job Discovery (JobSpy)
Scrape live Indian jobs across Naukri, LinkedIn, and Indeed:

```bash
# Install Python scraper dependencies
pip install -r requirements.txt

# Run discovery for your target role & location
python3 scripts/discover_jobs.py --role "Senior Full Stack Engineer" --location "Bangalore" --results 25
```

### 3. Dynamic Multi-Format Résumé Tailoring (On-Demand)
Generate keyword-optimized, 100% ATS-parseable résumés in whatever format you need:

```bash
# Vector PDF (Default - ATS single-column layout)
node scripts/tailor_resume.mjs --jd "job_description.txt" --format pdf

# Microsoft Word (.doc / .docx) for recruiters/consultancies
node scripts/tailor_resume.mjs --jd "job_description.txt" --format docx

# Markdown (.md) / HTML (.html) / Plain Text (.txt)
node scripts/tailor_resume.mjs --jd "job_description.txt" --format md
node scripts/tailor_resume.mjs --jd "job_description.txt" --format txt

# JSON-Resume Standard Schema (.json)
node scripts/tailor_resume.mjs --jd "job_description.txt" --format json

# Generate ALL formats simultaneously:
node scripts/tailor_resume.mjs --jd "job_description.txt" --format all
```

### 4. Run Autonomous Application Batch
Qualify and apply with zero interruptions:

```bash
node scripts/run_batch.mjs discovered_jobs.json 10
```

---

## 🧭 Core CLI Commands

| Stage | Command | Action |
|---|---|---|
| **Onboarding** | `npm run onboard` | Store exhaustive candidate profile in OS Keychain |
| **Discovery** | `npm run discover` | Scrape Naukri, LinkedIn, Indeed for live openings |
| **ATS Tailoring** | `npm run tailor` | Generate keyword-aligned ATS single-column PDF & Gap Report |
| **Assessment** | `node job-application-agent/scripts/job-application.mjs score --stdin` | Run deterministic qualification gates ($\ge 80$ auto-eligible) |
| **Auto-Answer** | `node job-application-agent/scripts/job-application.mjs answer --stdin` | Auto-resolve ATS form questions from profile |
| **Autonomy** | `node job-application-agent/scripts/job-application.mjs autonomy status` | Inspect / grant standing routine autonomy |
| **Attention** | `node job-application-agent/scripts/job-application.mjs attention list` | Inspect paused tasks requiring manual action (e.g. CAPTCHA) |
| **Ledger** | `node job-application-agent/scripts/job-application.mjs ledger review` | Review unique submissions, mature applications, and outcomes |

---

## 🇮🇳 Indian Tech Profile Schema

Edit your profile with complete confidence:

```json
{
  "name": "Candidate Name",
  "email": "candidate@example.com",
  "phone": "+91 98765 43210",
  "location": "Bengaluru, Karnataka, India",
  "primaryCity": "Bengaluru",
  "workAuthorization": "India Citizen, Authorized to work in India",
  "linkedin": "https://linkedin.com/in/example",
  "github": "https://github.com/example",
  "portfolio": "https://example.com",
  "noticePeriod": "30 days",
  "servingNotice": false,
  "currentCtc": "24 LPA",
  "expectedCtc": "32-36 LPA",
  "compensationFloor": { "amount": 3000000, "currency": "INR", "period": "year" },
  "roleFamilies": ["full-stack", "product-engineering", "ai-ml", "backend"],
  "seniority": ["senior", "staff", "lead"],
  "skills": ["TypeScript", "Python", "React", "Node.js", "PostgreSQL", "AWS", "Docker"],
  "targetLocations": ["Bengaluru", "Hyderabad", "Pune", "Gurugram", "Remote India"],
  "workModes": ["remote", "hybrid"],
  "willingToRelocate": true,
  "requiresSponsorship": false,
  "degree": "Bachelor of Technology (B.Tech) in Computer Science",
  "college": "Tier-1 Engineering Institute",
  "graduationYear": 2019,
  "cgpaOrPercentage": "8.7 / 10",
  "submissionMode": "routine-auto",
  "yearsExperience": 6,
  "autoSubmitMinScore": 80,
  "manualReviewMinScore": 70,
  "minMustHaveCoverage": 70
}
```

---

## 🛡️ Safety & Privacy

1. **Air-Gapped Privacy**: Personal candidate data, resumes, answers, and credentials stay in your local OS Keychain and state directory.
2. **Zero Fabrication**: The agent is mathematically constrained to only submit claims backed by your canonical résumé.
3. **Standing Autonomy**: `routine-auto` submits eligible jobs automatically while cleanly queueing sensitive edge-cases without stopping your batch.

---

## 📜 License
MIT License.
