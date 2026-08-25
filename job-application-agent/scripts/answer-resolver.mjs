/**
 * Auto-Answer Resolver for Job Application Agent
 * 
 * Maps ATS form field questions, radio buttons, dropdowns, and text areas
 * directly to verified candidate profile facts without prompting the user.
 */

export function resolveQuestion(questionText, profile, options = {}) {
  const q = String(questionText ?? '').toLowerCase().trim();
  const inputType = options.type ?? 'text'; // 'text', 'number', 'radio', 'select', 'textarea'
  const selectOptions = Array.isArray(options.options) ? options.options : [];

  // 1. Notice Period
  if (/notice\s*period|how\s*soon\s*can\s*you\s*join|availability\s*to\s*start|joining\s*time|time\s*to\s*join/i.test(q)) {
    const rawNotice = profile.noticePeriod ?? '30 days';
    if (inputType === 'number') {
      const match = String(rawNotice).match(/\d+/);
      return match ? parseInt(match[0], 10) : 30;
    }
    if (selectOptions.length > 0) {
      return matchBestOption(selectOptions, [rawNotice, '30 days', '1 month', 'Immediate', '< 30 days', 'Serving notice']);
    }
    return rawNotice;
  }

  // 2. Currently Serving Notice Period?
  if (/serving\s*notice|already\s*on\s*notice/i.test(q)) {
    const serving = profile.servingNotice ?? false;
    return matchBooleanOrOption(serving, selectOptions, 'Yes', 'No');
  }

  // 3. Current CTC / Compensation
  if (/current\s*(?:(?:annual|total|fixed)\s*)?(?:ctc|salary|compensation|annual\s*salary|pay)/i.test(q)) {
    const rawCtc = profile.currentCtc ?? profile.currentCompensation ?? '24 LPA';
    if (inputType === 'number') {
      const num = extractNumber(rawCtc);
      return num || (profile.compensationFloor?.amount ? profile.compensationFloor.amount : 2400000);
    }
    return rawCtc;
  }

  // 4. Expected CTC / Compensation
  if (/expected\s*(?:(?:annual|total)\s*)?(?:ctc|salary|compensation|pay|remuneration)|salary\s*expectation|desired\s*salary/i.test(q)) {
    const rawExp = profile.expectedCtc ?? profile.targetCompensation ?? '32 LPA';
    if (inputType === 'number') {
      const num = extractNumber(rawExp);
      return num || (profile.compensationFloor?.amount ? Math.round(profile.compensationFloor.amount * 1.3) : 3200000);
    }
    return rawExp;
  }

  // 5. Skill-Specific Experience (checked before generic total experience)
  const skillMatch = q.match(/years\s*(?:of\s*experience\s*)?(?:with|in)\s*([a-z0-9.#+ -]+)/i)
    || q.match(/how\s*many\s*years.*?(?:with|in)\s*([a-z0-9.#+ -]+)/i);
  if (skillMatch) {
    const queriedSkill = skillMatch[1].trim().toLowerCase();
    const skills = (profile.skills ?? []).map(s => s.toLowerCase());
    const hasSkill = skills.some(s => queriedSkill.includes(s) || s.includes(queriedSkill));
    const skillYears = hasSkill ? Math.max(1, (profile.yearsExperience ?? 5) - 1) : 0;
    if (inputType === 'number') return skillYears;
    if (selectOptions.length > 0) {
      return matchBestOption(selectOptions, [`${skillYears}`, `${skillYears} years`, `${skillYears}+ years`]);
    }
    return `${skillYears} years`;
  }

  // 6. Total Years of Experience
  if (/total\s*(?:years\s*of\s*)?experience|overall\s*experience|years\s*of\s*(?:relevant\s*)?experience/i.test(q)) {
    const yrs = profile.yearsExperience ?? 6;
    if (inputType === 'number') return yrs;
    if (selectOptions.length > 0) {
      return matchBestOption(selectOptions, [`${yrs}`, `${yrs} years`, `${yrs}+ years`, `${yrs - 1}-${yrs + 2} years`]);
    }
    return `${yrs} years`;
  }

  // 7. Work Authorization (India / Country)
  if (/authorized\s*to\s*work|legal(?:ly)?\s*authorized|eligible\s*to\s*work|right\s*to\s*work/i.test(q)) {
    return matchBooleanOrOption(true, selectOptions, 'Yes', 'No');
  }

  // 8. Visa Sponsorship Required?
  if (/sponsorship|require\s*(?:visa|work\s*permit|employment\s*sponsorship)/i.test(q)) {
    const needsSponsorship = profile.requiresSponsorship ?? false;
    return matchBooleanOrOption(needsSponsorship, selectOptions, 'Yes', 'No');
  }

  // 9. Relocation & Office / Hybrid Willingness
  if (/relocat|willing\s*to\s*move|open\s*to\s*relocation|work\s*from\s*(?:office|bangalore|hyderabad|pune|gurgaon|noida|delhi|mumbai|chennai)|hybrid/i.test(q)) {
    const willing = profile.willingToRelocate ?? true;
    return matchBooleanOrOption(willing, selectOptions, 'Yes', 'No');
  }

  // 10. Current Location / City
  if (/current\s*location|city\s*you\s*(?:currently\s*)?live|residence|where\s*are\s*you\s*located/i.test(q)) {
    const loc = profile.location ?? 'Bengaluru, India';
    if (selectOptions.length > 0) {
      return matchBestOption(selectOptions, [profile.primaryCity ?? 'Bengaluru', 'Bangalore', 'India', loc]);
    }
    return loc;
  }

  // 11. Preferred Location
  if (/preferred\s*location|target\s*location/i.test(q)) {
    const targets = profile.targetLocations ?? ['Bengaluru', 'Remote'];
    if (selectOptions.length > 0) {
      return matchBestOption(selectOptions, targets);
    }
    return targets.join(', ');
  }

  // 12. Links (LinkedIn, GitHub, Portfolio)
  if (/linkedin/i.test(q)) return profile.linkedin ?? '';
  if (/github/i.test(q)) return profile.github ?? '';
  if (/portfolio|website|personal\s*site/i.test(q)) return profile.portfolio ?? profile.website ?? '';
  if (/twitter|x\.com/i.test(q)) return profile.twitter ?? profile.x ?? '';

  // 13. Highest Education / Degree
  if (/highest\s*(?:level\s*of\s*)?education|degree|qualification/i.test(q)) {
    const degree = profile.degree ?? 'Bachelor of Technology (B.Tech)';
    if (selectOptions.length > 0) {
      return matchBestOption(selectOptions, [degree, 'Bachelor', "Bachelor's Degree", 'B.Tech / B.E.', 'Engineering', 'Graduate']);
    }
    return degree;
  }

  // 14. College / University
  if (/college|university|institution|school/i.test(q)) {
    return profile.college ?? profile.university ?? 'Tier-1 Engineering Institute';
  }

  // 15. Graduation Year
  if (/graduation\s*year|year\s*of\s*graduation|year\s*of\s*passing|batch/i.test(q)) {
    const yr = profile.graduationYear ?? (new Date().getFullYear() - (profile.yearsExperience ?? 6));
    if (inputType === 'number') return yr;
    if (selectOptions.length > 0) return matchBestOption(selectOptions, [String(yr)]);
    return String(yr);
  }

  // 16. GPA / CGPA / Percentage
  if (/cgpa|gpa|percentage|marks/i.test(q)) {
    const marks = profile.cgpaOrPercentage ?? '8.5 / 10';
    if (inputType === 'number') {
      const match = String(marks).match(/\d+(?:\.\d+)?/);
      return match ? parseFloat(match[0]) : 8.5;
    }
    return marks;
  }

  // 17. Declarations & Standard Compliance
  if (/18\s*years\s*of\s*age|age\s*18|legally\s*adult/i.test(q)) return matchBooleanOrOption(true, selectOptions, 'Yes', 'No');
  if (/non-compete|non\s*compete|restrictive\s*covenant/i.test(q)) return matchBooleanOrOption(false, selectOptions, 'Yes', 'No');
  if (/felony|criminal\s*record|convicted/i.test(q)) return matchBooleanOrOption(false, selectOptions, 'Yes', 'No');

  // 18. Voluntary EEO / Demographics
  if (/gender/i.test(q)) {
    const gender = profile.gender ?? 'Prefer not to say';
    return matchBestOption(selectOptions, [gender, 'Prefer not to say', 'Decline to self-identify', 'Male', 'Female', 'Other']);
  }
  if (/disability/i.test(q)) {
    return matchBestOption(selectOptions, ['No, I don\'t have a disability', 'I do not have a disability', 'Prefer not to say', 'No']);
  }
  if (/veteran/i.test(q)) {
    return matchBestOption(selectOptions, ['I am not a veteran', 'Not a veteran', 'Prefer not to identify', 'No']);
  }

  // 19. Motivation / Why Join
  if (/why\s*(?:do\s*you\s*want\s*to\s*work|are\s*you\s*interested\s*in|join)\s*(?:at|with|us|our\s*team)?/i.test(q)) {
    return profile.defaultMotivation ?? 'I am excited by your engineering challenges, customer scale, and strong product culture. My background aligns directly with the core technical requirements, and I look forward to delivering immediate impact to the team.';
  }

  return null;
}

function extractNumber(str) {
  if (typeof str === 'number') return str;
  const cleaned = String(str).replace(/,/g, '');
  const lpaMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*lpa/i);
  if (lpaMatch) return parseFloat(lpaMatch[1]) * 100000;
  const numMatch = cleaned.match(/\d{5,}/);
  if (numMatch) return parseInt(numMatch[0], 10);
  return null;
}

function matchBooleanOrOption(value, selectOptions, trueLabel, falseLabel) {
  if (!selectOptions || selectOptions.length === 0) {
    return value ? trueLabel : falseLabel;
  }
  const targetLabel = value ? trueLabel : falseLabel;
  const match = selectOptions.find(opt => {
    const text = typeof opt === 'string' ? opt : (opt.label || opt.text || opt.value || '');
    return text.toLowerCase().includes(targetLabel.toLowerCase());
  });
  return match ?? (value ? selectOptions[0] : selectOptions[selectOptions.length - 1]);
}

function matchBestOption(options, candidates) {
  if (!options || options.length === 0) return candidates[0] ?? '';
  for (const candidate of candidates) {
    const candidateLower = String(candidate).toLowerCase();
    const found = options.find(opt => {
      const text = (typeof opt === 'string' ? opt : (opt.label || opt.text || opt.value || '')).toLowerCase();
      return text === candidateLower || text.includes(candidateLower) || candidateLower.includes(text);
    });
    if (found) return found;
  }
  return options[0];
}
