# 💼 High-Autonomy Job Application Agent (India & Global Tech)

A privacy-first, evidence-based Agent Skill and deterministic CLI customized for the **Indian & Global Tech Job Market** (Bengaluru, Hyderabad, Pune, Gurugram, and Global Remote).

Engineered for **maximum autonomy and zero repeated interruptions** once initial onboarding is complete.

---

## ⚡ Key Highlights

* **Zero-Friction Autonomy**: Exhaustive one-time onboarding collects all education, Indian employment details (Notice period, CTC in LPA), and compliance answers once.
* **Auto-Answer Resolver (`answer-resolver.mjs`)**: Automatically answers ~95% of screening prompts and form questions (Notice period, CTC, WFO/Hybrid relocation, degree/CGPA) without prompting the candidate.
* **Integrated Multi-Board Discovery (JobSpy)**: Scrapes **Naukri.com, LinkedIn India, and Indeed India** in parallel.
* **Direct ATS Support**: Seamlessly applies to top Indian tech startups & MNCs using **Greenhouse, Lever, Ashby, Workday, Instahyre, and Cutshort**.
* **OS-Backed Security**: Private credentials & profile stored in **macOS Keychain** or **Windows DPAPI**. Plaintext resumes and personal data never leave your local machine.
* **Deduplication & Cooldown**: Enforces 15-day employer cooldowns and strict requisition duplicate checks.
* **Non-Blocking Attention Queue**: If a portal requires human action (e.g., visual CAPTCHA or SMS OTP), it queues the item for later and immediately continues with the next job.

---

## 🚀 Quick Start in 3 Steps

### 1. One-Time Onboarding (Store in OS Keychain)
Run the guided onboarding script to store your profile and import your canonical résumé:

```bash
# 1. Edit or review the profile template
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

### 3. Run Autonomous Application Batch
Qualify and apply with zero interruptions:

```bash
node scripts/run_batch.mjs discovered_jobs.json 10
```

---

## 🧭 Core Workflow & Commands

| Stage | Command | Action |
|---|---|---|
| **Onboarding** | `npm run onboard` | Store exhaustive candidate profile in OS Keychain |
| **Discovery** | `npm run discover` | Scrape Naukri, LinkedIn, Indeed for live openings |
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
