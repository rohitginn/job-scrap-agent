#!/usr/bin/env python3
"""
JobSpy Multi-Platform Job Discovery Engine
Scrapes Naukri, LinkedIn, Indeed, and Glassdoor for live tech jobs in India / Worldwide
and outputs standardized JSON formatted for job-application-agent evaluation.
"""

import argparse
import json
import os
import sys

def parse_args():
    parser = argparse.ArgumentParser(description="Discover tech jobs across Naukri, LinkedIn, Indeed, and Glassdoor")
    parser.add_argument("--role", type=str, default="Senior Full Stack Engineer", help="Job search role or keywords")
    parser.add_argument("--location", type=str, default="Bangalore", help="Location (e.g. Bangalore, Hyderabad, Remote, Pune, Gurugram)")
    parser.add_argument("--country", type=str, default="india", help="Country code for Indeed/Glassdoor (default: india)")
    parser.add_argument("--results", type=int, default=20, help="Number of results to scrape per portal")
    parser.add_argument("--sites", nargs="+", default=["naukri", "linkedin", "indeed"], help="Sites to scrape (naukri, linkedin, indeed, glassdoor)")
    parser.add_argument("--output", type=str, default="discovered_jobs.json", help="Output JSON filepath")
    return parser.parse_args()

def normalize_source_channel(raw_site, url=""):
    s = str(raw_site).lower()
    if "naukri" in s or "naukri" in url:
        return "naukri"
    if "linkedin" in s or "linkedin" in url:
        return "linkedin"
    if "indeed" in s or "indeed" in url:
        return "other"
    if "greenhouse" in url:
        return "greenhouse"
    if "lever" in url:
        return "lever"
    if "ashby" in url:
        return "ashby"
    if "workday" in url:
        return "workday"
    return "other"

def main():
    args = parse_args()
    try:
        from jobspy import scrape_jobs
    except ImportError:
        sys.stderr.write("Error: python-jobspy is not installed.\n")
        sys.stderr.write("Run: pip install -r requirements.txt\n")
        sys.exit(1)

    print(f"[*] Discovering jobs for role: '{args.role}' in '{args.location}' (Sites: {', '.join(args.sites)})...")
    
    try:
        jobs_df = scrape_jobs(
            site_name=args.sites,
            search_term=args.role,
            location=args.location,
            results_wanted=args.results,
            country_indeed=args.country,
            is_remote="remote" in args.location.lower()
        )
    except Exception as e:
        sys.stderr.write(f"Scraping error: {e}\n")
        sys.exit(1)

    if jobs_df is None or jobs_df.empty:
        print("[!] No jobs found matching the criteria.")
        sys.exit(0)

    print(f"[+] Successfully scraped {len(jobs_df)} raw postings. Formatting for Agent evaluation...")

    normalized_jobs = []
    for _, row in jobs_df.iterrows():
        url = str(row.get("job_url", "")).strip()
        if not url or url.lower() == "nan":
            continue

        company = str(row.get("company", "Company")).strip()
        title = str(row.get("title", args.role)).strip()
        description = str(row.get("description", "")).strip()
        location_str = str(row.get("location", args.location)).strip()
        site_str = str(row.get("site", "job-board")).strip()

        # Compensation parsing if present
        min_salary = row.get("min_amount")
        max_salary = row.get("max_amount")
        currency = str(row.get("currency", "INR")).upper()

        job_obj = {
            "title": title,
            "company": company,
            "url": url,
            "description": description if description and description != "nan" else f"{title} at {company} in {location_str}",
            "source": normalize_source_channel(site_str, url),
            "discoverySource": "job-board" if "naukri" not in site_str else "naukri",
            "postingStatus": "active",
            "eligibility": "eligible",
            "locations": [location_str] if location_str and location_str != "nan" else [args.location],
            "workMode": "remote" if ("remote" in location_str.lower() or "remote" in title.lower()) else "hybrid",
            "remote": "remote" in location_str.lower(),
        }

        if max_salary and str(max_salary) != "nan":
            try:
                job_obj["salaryMaximum"] = int(float(max_salary))
                job_obj["salaryCurrency"] = currency
            except (ValueError, TypeError):
                pass

        normalized_jobs.append(job_obj)

    out_path = os.path.abspath(args.output)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(normalized_jobs, f, indent=2)

    print(f"[✓] Saved {len(normalized_jobs)} standardized jobs to {out_path}")

if __name__ == "__main__":
    main()
