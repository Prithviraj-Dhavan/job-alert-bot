// ================================================================
//  src/scrapers.js
//  Web scrapers for: Internshala · Indeed · Naukri · LinkedIn · Wellfound
//  Each returns an array of normalised job objects.
// ================================================================

const axios   = require("axios");
const cheerio = require("cheerio");
const logger  = require("./logger");

// Shared HTTP headers to look like a real browser
const HEADERS = {
  "User-Agent"     : "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  "Accept"         : "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  "Accept-Encoding": "gzip, deflate, br",
  "Connection"     : "keep-alive",
};

const TIMEOUT = 18000; // 18s per request

// ── Utility: polite delay between requests ───────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ── Normalize: ensure every job has required fields ──────────────
function normalize(job, platform) {
  return {
    id         : "",            // filled by deduper
    title      : (job.title      || "").trim(),
    company    : (job.company    || "Unknown Company").trim(),
    location   : (job.location   || "India").trim(),
    salary     : (job.salary     || "Not specified").trim(),
    description: (job.description|| "").trim(),
    applyLink  : (job.applyLink  || "").trim(),
    postedAgo  : (job.postedAgo  || "").trim(),
    platform,
    scrapedAt  : new Date().toISOString(),
    matchScore : 0,
    matchedSkills: [],
    tags       : (job.tags       || []),
  };
}

// ================================================================
//  SCRAPER 1 — Internshala
// ================================================================
async function scrapeInternshala() {
  const results = [];
  const urls = [
    { url: "https://internshala.com/internships/full-stack-development-internship/", type: "internship" },
    { url: "https://internshala.com/internships/web-development-internship/",        type: "internship" },
    { url: "https://internshala.com/jobs/full-stack-development-jobs/",              type: "job"        },
    { url: "https://internshala.com/jobs/software-development-jobs/",               type: "job"        },
  ];

  for (const { url } of urls) {
    try {
      const { data } = await axios.get(url, { headers: HEADERS, timeout: TIMEOUT });
      const $ = cheerio.load(data);

      // Internshala internship cards
      $(".individual_internship").each((_, el) => {
        const title      = $(el).find(".profile a, .profile").first().text().trim();
        const company    = $(el).find(".company_name a, .company_name").first().text().trim();
        const location   = $(el).find(".location_link, .locations_link").first().text().trim();
        const salary     = $(el).find(".stipend").first().text().trim() || "Not specified";
        const postedAgo  = $(el).find(".status-info span").first().text().trim();
        const relPath    = $(el).find("a.profile").first().attr("href") || "";
        const applyLink  = relPath.startsWith("http") ? relPath : `https://internshala.com${relPath}`;
        const desc       = $(el).find(".overview_items, .internship_other_details_container").text().trim();

        if (title) {
          results.push(normalize({
            title, company, location, salary, postedAgo, applyLink,
            description: desc || `${title} at ${company}. ${location}.`,
            tags: [title, company, location, salary].join(" ").toLowerCase().split(/\W+/).filter(Boolean),
          }, "Internshala"));
        }
      });

      // Internshala job cards
      $(".job-internship-card, .individual_internship.job").each((_, el) => {
        const title     = $(el).find(".job-title-href, .profile a").first().text().trim();
        const company   = $(el).find(".company-name, .company_name").first().text().trim();
        const location  = $(el).find(".location, .location_link").first().text().trim();
        const salary    = $(el).find(".salary, .ctc").first().text().trim() || "Not specified";
        const relPath   = $(el).find("a.job-title-href, a.profile").first().attr("href") || "";
        const applyLink = relPath.startsWith("http") ? relPath : `https://internshala.com${relPath}`;

        if (title) {
          results.push(normalize({
            title, company, location, salary, applyLink,
            description: `${title} at ${company}. ${location}.`,
            tags: [title, company, location].join(" ").toLowerCase().split(/\W+/).filter(Boolean),
          }, "Internshala"));
        }
      });

      logger.info(`[Internshala] ${url.split("/").filter(Boolean).pop()} → ${results.length} so far`);
    } catch (err) {
      logger.warn(`[Internshala] Failed ${url}: ${err.message}`);
    }
    await sleep(2000);
  }

  return results;
}

// ================================================================
//  SCRAPER 2 — Indeed India
// ================================================================
async function scrapeIndeed() {
  const results = [];
  const queries = [
    "full+stack+developer+intern",
    "mern+stack+developer+fresher",
    "react+nodejs+developer+intern",
    "next.js+developer+intern",
  ];

  for (const q of queries) {
    try {
      const url = `https://in.indeed.com/jobs?q=${q}&l=India&fromage=7&sort=date`;
      const { data } = await axios.get(url, { headers: HEADERS, timeout: TIMEOUT });
      const $ = cheerio.load(data);

      $(".job_seen_beacon, .resultContent").each((_, el) => {
        const title      = $(el).find(".jobTitle span[title], .jobTitle a span").first().text().trim()
                        || $(el).find(".jobTitle").first().text().trim();
        const company    = $(el).find(".companyName a, .companyName").first().text().trim();
        const location   = $(el).find(".companyLocation").first().text().trim();
        const salary     = $(el).find(".salary-snippet-container, .estimated-salary span").first().text().trim() || "Not specified";
        const postedAgo  = $(el).find(".date .visually-hidden, .date").first().text().trim();
        const jobKey     = $(el).closest("[data-jk]").attr("data-jk")
                        || $(el).find("[data-jk]").first().attr("data-jk") || "";
        const applyLink  = jobKey
          ? `https://in.indeed.com/viewjob?jk=${jobKey}`
          : `https://in.indeed.com/jobs?q=${q}`;
        const snippet    = $(el).find(".summary ul li").map((_, li) => $(li).text().trim()).get().join(" ");

        if (title) {
          results.push(normalize({
            title, company, location, salary, postedAgo, applyLink,
            description: snippet || `${title} at ${company}. ${location}.`,
            tags: [title, company, location, snippet].join(" ").toLowerCase().split(/\W+/).filter(Boolean),
          }, "Indeed"));
        }
      });

      logger.info(`[Indeed] q="${q.replace(/\+/g, " ")}" → ${results.length} so far`);
    } catch (err) {
      logger.warn(`[Indeed] Failed for "${q}": ${err.message}`);
    }
    await sleep(2500);
  }

  return results;
}

// ================================================================
//  SCRAPER 3 — Naukri.com
// ================================================================
async function scrapeNaukri() {
  const results = [];
  const paths = [
    "full-stack-developer-jobs?experience=0",
    "mern-stack-developer-jobs?experience=0",
    "react-js-developer-jobs?experience=0",
    "node-js-developer-jobs?experience=0",
  ];

  for (const p of paths) {
    try {
      const url = `https://www.naukri.com/${p}`;
      const { data } = await axios.get(url, { headers: { ...HEADERS, "Cache-Control": "no-cache" }, timeout: TIMEOUT });
      const $ = cheerio.load(data);

      // Naukri uses both old .jobTuple and newer article cards
      $(".jobTuple, article.jobTuple, .cust-job-tuple").each((_, el) => {
        const title     = $(el).find("a.title, .title a, .row1 a").first().text().trim();
        const company   = $(el).find(".companyInfo strong, .subTitle a, .comp-name").first().text().trim();
        const location  = $(el).find(".loc span, .locWdth span, .loc-wrap").first().text().trim();
        const salary    = $(el).find(".salary span, .salaryText").first().text().trim() || "Not specified";
        const applyLink = $(el).find("a.title, a[href*='naukri.com/job']").first().attr("href") || "https://www.naukri.com";
        const experience= $(el).find(".exp span, .expwdth").first().text().trim();
        const desc      = $(el).find(".job-description, .other-details").text().trim();

        if (title) {
          results.push(normalize({
            title, company, location, salary, applyLink,
            description: desc || `${title} at ${company}. Exp: ${experience}. ${location}.`,
            tags: [title, company, location, experience, desc].join(" ").toLowerCase().split(/\W+/).filter(Boolean),
          }, "Naukri"));
        }
      });

      logger.info(`[Naukri] ${p.split("?")[0]} → ${results.length} so far`);
    } catch (err) {
      logger.warn(`[Naukri] Failed "${p}": ${err.message}`);
    }
    await sleep(3000);
  }

  return results;
}

// ================================================================
//  SCRAPER 4 — LinkedIn (public job search, no auth needed)
// ================================================================
async function scrapeLinkedIn() {
  const results = [];
  const queries = [
    "full+stack+developer+intern",
    "mern+stack+fresher+india",
    "react+node+js+internship+india",
    "nextjs+developer+intern+india",
  ];

  for (const q of queries) {
    try {
      // LinkedIn public search (no login required for basic listings)
      const url = `https://www.linkedin.com/jobs/search/?keywords=${q}&location=India&f_TPR=r604800&f_E=1%2C2&sortBy=DD`;
      const { data } = await axios.get(url, {
        headers: { ...HEADERS, "Referer": "https://www.linkedin.com/" },
        timeout: TIMEOUT,
      });
      const $ = cheerio.load(data);

      $(".base-card, .job-search-card").each((_, el) => {
        const title     = $(el).find(".base-search-card__title, h3.base-search-card__title").first().text().trim();
        const company   = $(el).find(".base-search-card__subtitle a, h4.base-search-card__subtitle").first().text().trim();
        const location  = $(el).find(".job-search-card__location").first().text().trim();
        const postedAgo = $(el).find("time").first().attr("datetime") || $(el).find(".job-search-card__listdate").first().text().trim();
        const applyLink = $(el).find("a.base-card__full-link, a[data-tracking-control-name]").first().attr("href")
                        || `https://www.linkedin.com/jobs/search/?keywords=${q}`;

        if (title) {
          results.push(normalize({
            title, company, location, postedAgo, applyLink,
            salary     : "Not specified",
            description: `${title} at ${company}. ${location}.`,
            tags       : [title, company, location].join(" ").toLowerCase().split(/\W+/).filter(Boolean),
          }, "LinkedIn"));
        }
      });

      logger.info(`[LinkedIn] q="${q.replace(/\+/g, " ")}" → ${results.length} so far`);
    } catch (err) {
      logger.warn(`[LinkedIn] Failed "${q}": ${err.message}`);
    }
    await sleep(3500);
  }

  return results;
}

// ================================================================
//  SCRAPER 5 — Wellfound (AngelList) — great for startups
// ================================================================
async function scrapeWellfound() {
  const results = [];
  const roles = [
    "full-stack-engineer",
    "frontend-engineer",
    "backend-engineer",
  ];

  for (const role of roles) {
    try {
      const url = `https://wellfound.com/role/l/${role}/india`;
      const { data } = await axios.get(url, { headers: HEADERS, timeout: TIMEOUT });
      const $ = cheerio.load(data);

      $["[class*='JobListing'], [class*='job-listing'], .styles_component__"]
        .filter((_, el) => $(el).find("a[href*='/jobs/']").length > 0)
        .each((_, el) => {
          const title     = $(el).find("a[href*='/jobs/'] h2, a[href*='/jobs/'] span").first().text().trim();
          const company   = $(el).find("[class*='company'] a, [class*='startup'] a").first().text().trim();
          const location  = $(el).find("[class*='location'], [class*='remote']").first().text().trim();
          const salary    = $(el).find("[class*='salary'], [class*='compensation']").first().text().trim() || "Not specified";
          const relPath   = $(el).find("a[href*='/jobs/']").first().attr("href") || "";
          const applyLink = relPath.startsWith("http") ? relPath : `https://wellfound.com${relPath}`;

          if (title) {
            results.push(normalize({
              title, company, location, salary, applyLink,
              description: `${title} at ${company} (startup). ${location}.`,
              tags: [title, company, location].join(" ").toLowerCase().split(/\W+/).filter(Boolean),
            }, "Wellfound"));
          }
        });

      logger.info(`[Wellfound] /role/${role} → ${results.length} so far`);
    } catch (err) {
      logger.warn(`[Wellfound] Failed "${role}": ${err.message}`);
    }
    await sleep(2000);
  }

  return results;
}

// ── Run all scrapers ─────────────────────────────────────────────
async function scrapeAll() {
  logger.info("🌐 Starting all scrapers in parallel...");

  const [r1, r2, r3, r4, r5] = await Promise.allSettled([
    scrapeInternshala(),
    scrapeIndeed(),
    scrapeNaukri(),
    scrapeLinkedIn(),
    scrapeWellfound(),
  ]);

  const all = [
    ...(r1.status === "fulfilled" ? r1.value : (logger.warn("Internshala scraper failed"), [])),
    ...(r2.status === "fulfilled" ? r2.value : (logger.warn("Indeed scraper failed"),      [])),
    ...(r3.status === "fulfilled" ? r3.value : (logger.warn("Naukri scraper failed"),      [])),
    ...(r4.status === "fulfilled" ? r4.value : (logger.warn("LinkedIn scraper failed"),    [])),
    ...(r5.status === "fulfilled" ? r5.value : (logger.warn("Wellfound scraper failed"),   [])),
  ];

  logger.info(`🌐 Total raw jobs collected: ${all.length}`);
  return all;
}

module.exports = { scrapeAll, scrapeInternshala, scrapeIndeed, scrapeNaukri, scrapeLinkedIn, scrapeWellfound };
