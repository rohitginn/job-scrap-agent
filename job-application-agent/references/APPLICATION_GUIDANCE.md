# Application answer guidance

## Screening and Form Question Auto-Resolution

For all standard ATS fields and screening questions (notice period, CTC, work authorization, relocation, education, experience years, social links, EEO/demographics), use `node scripts/job-application.mjs answer --stdin` to resolve the answer deterministically from the candidate profile without prompting the candidate.

### Common Indian Recruitment Patterns
1. **Notice Period**: Use `profile.noticePeriod` (e.g. `30 days` or `Serving notice period (LWD: DD/MM/YYYY)`). If numeric, output number of days.
2. **Current & Expected CTC**: Use standard LPA notation (e.g. `24 LPA Fixed / 32-36 LPA Expected`) or numeric INR equivalents (`2,400,000` / `3,200,000`) based on form constraints.
3. **Location & Hybrid Willingness**: State primary target cities (`Bengaluru`, `Hyderabad`, `Pune`, `Gurugram`, `Remote`) and confirm willingness to relocate/work hybrid if `profile.willingToRelocate` is true.
4. **Academics / College Tier**: State `profile.degree`, `profile.college`, `profile.graduationYear`, and `profile.cgpaOrPercentage`.

## Motivation and Fit Answers

Use this 3-step structure for narrative questions:

1. State one company-specific motivation tied to the product, customers, technical problem, or mission visible in a reliable company source.
2. Give two concrete, resume-backed achievements that demonstrate the most important requirements. Prefer outcomes and shipped work over tool lists.
3. If a material gap exists, add one honest bridge: name the adjacent evidence, state what is not yet demonstrated, and explain the credible learning path without implying experience the candidate does not have.

Keep the answer direct and human. Aim for roughly 100–150 words unless the form requires another length. Adapt the evidence to the question; do not paste a keyword-dense summary.

Never invent experience, scale, security ownership, technologies, employment terms, motivation, or company knowledge. Do not claim GraphQL, Temporal, Rust, P2P, networking, security, or other experience unless it is explicit in the canonical resume or candidate-provided evidence.


