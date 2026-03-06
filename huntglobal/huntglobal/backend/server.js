const express = require("express");
const cors = require("cors");
const axios = require("axios");
const cheerio = require("cheerio");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;

// ─── Currency rates (INR) ───────────────────────────────────────────────────
const RATES = {
  USD: 83, GBP: 105, EUR: 90, SGD: 62, AED: 22.6,
  CAD: 61, AUD: 54, CHF: 93, SEK: 8, NOK: 7.8,
  DKK: 12, JPY: 0.55, NZD: 51,
};

// High-value countries only
const HIGH_VALUE = ["US","GB","DE","NL","CA","AU","SG","AE","IE","CH","SE","NO","DK","FR","FI","PT","NZ","JP","ES","REMOTE"];

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Accept": "application/json, text/html, */*",
  "Accept-Language": "en-US,en;q=0.9",
};

// ─── In-memory cache ─────────────────────────────────────────────────────────
let cache = { jobs: [], lastFetched: null };
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

// ─── Helper: detect country code from text ────────────────────────────────────
function detectCountry(text = "") {
  const t = text.toUpperCase();
  if (t.includes("REMOTE") || t.includes("ANYWHERE") || t.includes("WORLDWIDE") || t.includes("WORK FROM HOME")) return "REMOTE";
  const map = {
    "UNITED STATES": "US", "USA": "US", "NEW YORK": "US", "SAN FRANCISCO": "US",
    "SEATTLE": "US", "AUSTIN": "US", "BOSTON": "US", "CHICAGO": "US", "DENVER": "US",
    "UNITED KINGDOM": "GB", " UK": "GB", "LONDON": "GB", "MANCHESTER": "GB", "EDINBURGH": "GB",
    "GERMANY": "DE", "BERLIN": "DE", "MUNICH": "DE", "HAMBURG": "DE", "FRANKFURT": "DE",
    "NETHERLANDS": "NL", "AMSTERDAM": "NL", "ROTTERDAM": "NL",
    "CANADA": "CA", "TORONTO": "CA", "VANCOUVER": "CA", "MONTREAL": "CA",
    "AUSTRALIA": "AU", "SYDNEY": "AU", "MELBOURNE": "AU", "BRISBANE": "AU",
    "SINGAPORE": "SG",
    "UAE": "AE", "DUBAI": "AE", "ABU DHABI": "AE",
    "IRELAND": "IE", "DUBLIN": "IE",
    "SWITZERLAND": "CH", "ZURICH": "CH", "BERN": "CH", "GENEVA": "CH",
    "SWEDEN": "SE", "STOCKHOLM": "SE",
    "NORWAY": "NO", "OSLO": "NO",
    "DENMARK": "DK", "COPENHAGEN": "DK",
    "FRANCE": "FR", "PARIS": "FR",
    "FINLAND": "FI", "HELSINKI": "FI",
    "PORTUGAL": "PT", "LISBON": "PT",
    "SPAIN": "ES", "MADRID": "ES", "BARCELONA": "ES",
    "NEW ZEALAND": "NZ", "AUCKLAND": "NZ",
    "JAPAN": "JP", "TOKYO": "JP",
  };
  for (const [k, v] of Object.entries(map)) {
    if (t.includes(k)) return v;
  }
  return null;
}

function parseSalary(text = "") {
  if (!text) return { display: null, num: null, currency: "USD" };
  const cleaned = text.replace(/,/g, "").replace(/\s+/g, " ");
  const match = cleaned.match(/(\$|£|€|SGD|AED|CAD|AUD|CHF)?\s*([\d]+(?:\.\d+)?)\s*[kK]?/);
  if (!match) return { display: text, num: null, currency: "USD" };
  const sym = match[1] || "";
  let num = parseFloat(match[2]) * (cleaned.toLowerCase().includes("k") ? 1000 : 1);
  const cur = sym === "$" ? "USD" : sym === "£" ? "GBP" : sym === "€" ? "EUR" : "USD";
  return { display: text.trim(), num: num > 500 ? num : null, currency: cur };
}

function inrConvert(num, currency) {
  if (!num || !RATES[currency]) return null;
  const inr = Math.round(num * RATES[currency] / 100000);
  if (inr >= 100) return `≈₹${Math.round(inr / 100)}Cr/yr`;
  if (inr >= 1) return `≈₹${inr}L/yr`;
  return null;
}

function isExpired(dateStr) {
  if (!dateStr) return false;
  try {
    const diff = Date.now() - new Date(dateStr).getTime();
    return diff > 30 * 24 * 60 * 60 * 1000; // older than 30 days = expired
  } catch { return false; }
}

// ─── SCRAPERS ────────────────────────────────────────────────────────────────

// 1. RemoteOK (public API, no auth needed)
async function scrapeRemoteOK() {
  try {
    const r = await axios.get("https://remoteok.com/api", {
      headers: { ...HEADERS, "Accept": "application/json" },
      timeout: 10000,
    });
    const data = Array.isArray(r.data) ? r.data.slice(1) : [];
    return data
      .filter(j => j.position && /engineer|developer|analyst|data|software|frontend|backend|fullstack|devops|ml|machine learning/i.test(j.position))
      .slice(0, 40)
      .map(j => {
        const sal = parseSalary(`${j.salary_min ? `$${j.salary_min}` : ""}${j.salary_max ? `-$${j.salary_max}` : ""}`);
        return {
          id: `rok-${j.id}`,
          title: j.position,
          company: j.company || "Unknown",
          location: "Remote",
          countryCode: "REMOTE",
          salary: j.salary_min ? `$${j.salary_min}–$${j.salary_max || j.salary_min}/yr` : null,
          salaryNum: j.salary_min || null,
          salaryCurrency: "USD",
          inrSalary: inrConvert(j.salary_min, "USD"),
          tags: (j.tags || []).slice(0, 6),
          url: j.url || `https://remoteok.com/remote-jobs/${j.id}`,
          source: "RemoteOK",
          sourceUrl: "https://remoteok.com",
          postedAt: j.date,
          visaSponsorship: false,
          relocation: false,
          remote: true,
          indiansAccepted: true,
          description: (j.description || "").replace(/<[^>]+>/g, "").slice(0, 300),
          status: isExpired(j.date) ? "expired" : "active",
          companyLogo: j.company_logo || null,
        };
      });
  } catch (e) {
    console.error("RemoteOK error:", e.message);
    return [];
  }
}

// 2. Arbeitnow (public API)
async function scrapeArbeitnow() {
  try {
    const r = await axios.get("https://www.arbeitnow.com/api/job-board-api", {
      headers: HEADERS, timeout: 10000,
    });
    const data = r.data?.data || [];
    return data
      .filter(j => /engineer|developer|analyst|data|software|frontend|backend|devops|ml/i.test(j.title))
      .slice(0, 40)
      .map(j => {
        const cc = detectCountry(j.location) || "DE";
        return {
          id: `abn-${j.slug}`,
          title: j.title,
          company: j.company_name || "Unknown",
          location: j.location || "Germany",
          countryCode: HIGH_VALUE.includes(cc) ? cc : "DE",
          salary: null,
          salaryNum: null,
          salaryCurrency: "EUR",
          inrSalary: null,
          tags: (j.tags || []).slice(0, 6),
          url: j.url,
          source: "Arbeitnow",
          sourceUrl: "https://arbeitnow.com",
          postedAt: j.created_at,
          visaSponsorship: !!j.visa_sponsorship,
          relocation: false,
          remote: !!j.remote,
          indiansAccepted: !!j.visa_sponsorship || !!j.remote,
          description: (j.description || "").replace(/<[^>]+>/g, "").slice(0, 300),
          status: isExpired(j.created_at) ? "expired" : "active",
          companyLogo: null,
        };
      });
  } catch (e) {
    console.error("Arbeitnow error:", e.message);
    return [];
  }
}

// 3. The Muse (public API)
async function scrapeTheMuse() {
  try {
    const r = await axios.get(
      "https://www.themuse.com/api/public/jobs?category=Engineering&category=Data+Science&page=1&level=Entry+Level",
      { headers: HEADERS, timeout: 10000 }
    );
    const results = r.data?.results || [];
    return results.slice(0, 30).map(j => {
      const loc = j.locations?.[0]?.name || "";
      const cc = detectCountry(loc) || (loc.includes("Flexible") ? "REMOTE" : "US");
      return {
        id: `muse-${j.id}`,
        title: j.name,
        company: j.company?.name || "Unknown",
        location: loc || "USA",
        countryCode: HIGH_VALUE.includes(cc) ? cc : "US",
        salary: null, salaryNum: null, salaryCurrency: "USD", inrSalary: null,
        tags: (j.categories || []).map(c => c.name).slice(0, 5),
        url: j.refs?.landing_page || "https://themuse.com",
        source: "The Muse",
        sourceUrl: "https://www.themuse.com/jobs",
        postedAt: j.publication_date,
        visaSponsorship: false, relocation: false,
        remote: loc.toLowerCase().includes("flexible") || loc.toLowerCase().includes("remote"),
        indiansAccepted: false,
        description: (j.contents || "").replace(/<[^>]+>/g, "").slice(0, 300),
        status: isExpired(j.publication_date) ? "expired" : "active",
        companyLogo: j.company?.refs?.logo_image?.href || null,
      };
    });
  } catch (e) {
    console.error("TheMuse error:", e.message);
    return [];
  }
}

// 4. GitHub Jobs mirror (Jobicy - free public API)
async function scrapeJobicy() {
  try {
    const r = await axios.get(
      "https://jobicy.com/api/v2/remote-jobs?count=50&industry=engineering,data-science",
      { headers: HEADERS, timeout: 10000 }
    );
    const jobs = r.data?.jobs || [];
    return jobs
      .filter(j => /engineer|developer|analyst|data|software|frontend|backend/i.test(j.jobTitle))
      .slice(0, 30)
      .map(j => {
        const sal = parseSalary(j.annualSalaryMin ? `$${j.annualSalaryMin}–$${j.annualSalaryMax}` : "");
        return {
          id: `jcy-${j.id}`,
          title: j.jobTitle,
          company: j.companyName || "Unknown",
          location: "Remote",
          countryCode: "REMOTE",
          salary: j.annualSalaryMin ? `$${j.annualSalaryMin}–$${j.annualSalaryMax || j.annualSalaryMin}/yr` : null,
          salaryNum: j.annualSalaryMin || null,
          salaryCurrency: "USD",
          inrSalary: inrConvert(j.annualSalaryMin, "USD"),
          tags: (j.jobIndustry || []).concat(j.jobType || []).slice(0, 5),
          url: j.url,
          source: "Jobicy",
          sourceUrl: "https://jobicy.com",
          postedAt: j.pubDate,
          visaSponsorship: false, relocation: false, remote: true, indiansAccepted: true,
          description: (j.jobDescription || "").replace(/<[^>]+>/g, "").slice(0, 300),
          status: isExpired(j.pubDate) ? "expired" : "active",
          companyLogo: j.companyLogo || null,
        };
      });
  } catch (e) {
    console.error("Jobicy error:", e.message);
    return [];
  }
}

// 5. Remotive (public API)
async function scrapeRemotive() {
  try {
    const r = await axios.get(
      "https://remotive.com/api/remote-jobs?category=software-dev&limit=50",
      { headers: HEADERS, timeout: 10000 }
    );
    const jobs = r.data?.jobs || [];
    return jobs
      .filter(j => /engineer|developer|analyst|data|software|frontend|backend|devops/i.test(j.title))
      .slice(0, 30)
      .map(j => {
        const sal = parseSalary(j.salary || "");
        return {
          id: `rmv-${j.id}`,
          title: j.title,
          company: j.company_name || "Unknown",
          location: j.candidate_required_location || "Remote",
          countryCode: "REMOTE",
          salary: j.salary || null,
          salaryNum: sal.num,
          salaryCurrency: sal.currency || "USD",
          inrSalary: inrConvert(sal.num, sal.currency || "USD"),
          tags: (j.tags || []).slice(0, 6),
          url: j.url,
          source: "Remotive",
          sourceUrl: "https://remotive.com",
          postedAt: j.publication_date,
          visaSponsorship: false, relocation: false, remote: true, indiansAccepted: true,
          description: (j.description || "").replace(/<[^>]+>/g, "").slice(0, 300),
          status: isExpired(j.publication_date) ? "expired" : "active",
          companyLogo: j.company_logo || null,
        };
      });
  } catch (e) {
    console.error("Remotive error:", e.message);
    return [];
  }
}

// 6. Otta (public feed scrape)
async function scrapeWWR() {
  try {
    const r = await axios.get(
      "https://weworkremotely.com/categories/remote-programming-jobs.json",
      { headers: HEADERS, timeout: 10000 }
    );
    const jobs = r.data?.jobs || [];
    return jobs.slice(0, 25).map(j => ({
      id: `wwr-${j.id || Math.random()}`,
      title: j.title,
      company: j.company_name || j.company || "Unknown",
      location: "Remote",
      countryCode: "REMOTE",
      salary: null, salaryNum: null, salaryCurrency: "USD", inrSalary: null,
      tags: [],
      url: j.url ? `https://weworkremotely.com${j.url}` : "https://weworkremotely.com",
      source: "WeWorkRemotely",
      sourceUrl: "https://weworkremotely.com",
      postedAt: j.published_at || j.created_at,
      visaSponsorship: false, relocation: false, remote: true, indiansAccepted: true,
      description: (j.description || "").replace(/<[^>]+>/g, "").slice(0, 300),
      status: isExpired(j.published_at) ? "expired" : "active",
      companyLogo: null,
    }));
  } catch (e) {
    console.error("WWR error:", e.message);
    return [];
  }
}

// 7. Findwork.dev (public API)
async function scrapeFindwork() {
  try {
    const r = await axios.get(
      "https://findwork.dev/api/jobs/?order_by=-date&limit=50",
      { headers: HEADERS, timeout: 10000 }
    );
    const results = r.data?.results || [];
    return results
      .filter(j => {
        const cc = detectCountry(j.location || "");
        return !cc || HIGH_VALUE.includes(cc);
      })
      .filter(j => /engineer|developer|analyst|data|software|frontend|backend/i.test(j.role))
      .slice(0, 30)
      .map(j => {
        const cc = detectCountry(j.location || "") || (j.remote ? "REMOTE" : "US");
        return {
          id: `fw-${j.id}`,
          title: j.role,
          company: j.company_name || "Unknown",
          location: j.location || (j.remote ? "Remote" : ""),
          countryCode: cc,
          salary: null, salaryNum: null, salaryCurrency: "USD", inrSalary: null,
          tags: (j.keywords || []).slice(0, 6),
          url: j.url,
          source: "FindWork",
          sourceUrl: "https://findwork.dev",
          postedAt: j.date_posted,
          visaSponsorship: false, relocation: false,
          remote: !!j.remote, indiansAccepted: !!j.remote,
          description: (j.text || "").replace(/<[^>]+>/g, "").slice(0, 300),
          status: isExpired(j.date_posted) ? "expired" : "active",
          companyLogo: null,
        };
      });
  } catch (e) {
    console.error("Findwork error:", e.message);
    return [];
  }
}

// 8. Himalayas (public API)
async function scrapeHimalayas() {
  try {
    const r = await axios.get(
      "https://himalayas.app/jobs/api?limit=50&category=engineering,data",
      { headers: HEADERS, timeout: 10000 }
    );
    const jobs = r.data?.jobs || [];
    return jobs
      .filter(j => /engineer|developer|analyst|data|software|frontend|backend/i.test(j.title))
      .slice(0, 30)
      .map(j => {
        const sal = parseSalary(j.salaryRange || "");
        return {
          id: `him-${j.id}`,
          title: j.title,
          company: j.company?.name || "Unknown",
          location: "Remote",
          countryCode: "REMOTE",
          salary: j.salaryRange || null,
          salaryNum: sal.num,
          salaryCurrency: sal.currency || "USD",
          inrSalary: inrConvert(sal.num, sal.currency),
          tags: (j.skills || []).slice(0, 6),
          url: j.applicationLink || j.url || "https://himalayas.app",
          source: "Himalayas",
          sourceUrl: "https://himalayas.app",
          postedAt: j.createdAt,
          visaSponsorship: false, relocation: false, remote: true, indiansAccepted: true,
          description: (j.description || "").replace(/<[^>]+>/g, "").slice(0, 300),
          status: isExpired(j.createdAt) ? "expired" : "active",
          companyLogo: j.company?.logo || null,
        };
      });
  } catch (e) {
    console.error("Himalayas error:", e.message);
    return [];
  }
}

// 9. Relocate.me scrape
async function scrapeRelocateMe() {
  try {
    const r = await axios.get("https://relocate.me/search?q=software+engineer&r=true", {
      headers: { ...HEADERS, "Accept": "text/html" }, timeout: 10000,
    });
    const $ = cheerio.load(r.data);
    const jobs = [];
    $(".job-card, .job-item, [data-job]").each((_, el) => {
      const title = $(el).find(".job-title, h2, h3").first().text().trim();
      const company = $(el).find(".company-name, .company").first().text().trim();
      const location = $(el).find(".location").first().text().trim();
      const link = $(el).find("a").first().attr("href");
      if (title && company) {
        const cc = detectCountry(location) || "REMOTE";
        if (HIGH_VALUE.includes(cc)) {
          jobs.push({
            id: `rel-${Math.random().toString(36).slice(2)}`,
            title, company, location: location || "Europe",
            countryCode: cc,
            salary: null, salaryNum: null, salaryCurrency: "EUR", inrSalary: null,
            tags: [],
            url: link ? (link.startsWith("http") ? link : `https://relocate.me${link}`) : "https://relocate.me",
            source: "Relocate.me",
            sourceUrl: "https://relocate.me",
            postedAt: new Date().toISOString(),
            visaSponsorship: true, relocation: true, remote: false, indiansAccepted: true,
            description: "Relocation-friendly job with visa sponsorship and moving support.",
            status: "active",
            companyLogo: null,
          });
        }
      }
    });
    return jobs.slice(0, 20);
  } catch (e) {
    console.error("Relocate.me error:", e.message);
    return [];
  }
}

// 10. NodeList/Authentic Jobs
async function scrapeNodeList() {
  try {
    const r = await axios.get("https://www.authenticjobs.com/api/?api_key=b7a76e3a3bcfca6bf0b3cb83ee753e0e&method=aj.jobs.search&keywords=software+engineer&perpage=30&format=json", {
      headers: HEADERS, timeout: 10000,
    });
    const jobs = r.data?.listings?.listing || [];
    return (Array.isArray(jobs) ? jobs : [jobs]).slice(0, 20).map(j => ({
      id: `aj-${j.id}`,
      title: j.title,
      company: j.company?.name || "Unknown",
      location: j.company?.location || "USA",
      countryCode: detectCountry(j.company?.location || "") || "US",
      salary: null, salaryNum: null, salaryCurrency: "USD", inrSalary: null,
      tags: [],
      url: j.url || "https://authenticjobs.com",
      source: "AuthenticJobs",
      sourceUrl: "https://authenticjobs.com",
      postedAt: j.post_date,
      visaSponsorship: false, relocation: false,
      remote: j.company?.location?.toLowerCase().includes("remote"),
      indiansAccepted: false,
      description: (j.description || "").replace(/<[^>]+>/g, "").slice(0, 300),
      status: isExpired(j.post_date) ? "expired" : "active",
      companyLogo: null,
    }));
  } catch (e) {
    console.error("AuthenticJobs error:", e.message);
    return [];
  }
}

// ─── MAIN SCRAPE FUNCTION ────────────────────────────────────────────────────
async function scrapeAllJobs() {
  console.log("🔄 Scraping all job boards...");
  const results = await Promise.allSettled([
    scrapeRemoteOK(),
    scrapeArbeitnow(),
    scrapeTheMuse(),
    scrapeJobicy(),
    scrapeRemotive(),
    scrapeWWR(),
    scrapeFindwork(),
    scrapeHimalayas(),
    scrapeRelocateMe(),
    scrapeNodeList(),
  ]);

  let all = [];
  const sourceStatus = {};
  const scraperNames = ["RemoteOK","Arbeitnow","TheMuse","Jobicy","Remotive","WeWorkRemotely","FindWork","Himalayas","Relocate.me","AuthenticJobs"];

  results.forEach((r, i) => {
    const name = scraperNames[i];
    if (r.status === "fulfilled") {
      all = all.concat(r.value);
      sourceStatus[name] = { ok: true, count: r.value.length };
      console.log(`  ✅ ${name}: ${r.value.length} jobs`);
    } else {
      sourceStatus[name] = { ok: false, count: 0, error: r.reason?.message };
      console.log(`  ❌ ${name}: ${r.reason?.message}`);
    }
  });

  // Deduplicate
  const seen = new Set();
  all = all.filter(j => {
    const key = `${j.title}|${j.company}`.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  console.log(`✅ Total: ${all.length} jobs scraped`);
  return { jobs: all, sourceStatus, scrapedAt: new Date().toISOString() };
}

// ─── ROUTES ─────────────────────────────────────────────────────────────────

// Health check
app.get("/api/health", (req, res) => {
  res.json({ ok: true, cached: !!cache.lastFetched, lastFetched: cache.lastFetched, jobCount: cache.jobs.length });
});

// Main jobs endpoint with filters
app.get("/api/jobs", async (req, res) => {
  try {
    const now = Date.now();
    const needsRefresh = !cache.lastFetched || (now - new Date(cache.lastFetched).getTime()) > CACHE_TTL;

    if (needsRefresh) {
      const result = await scrapeAllJobs();
      cache.jobs = result.jobs;
      cache.lastFetched = result.scrapedAt;
      cache.sourceStatus = result.sourceStatus;
    }

    let jobs = [...cache.jobs];

    // Filters
    const { search, visa, relocation, remote, country, sort, status } = req.query;

    if (search) {
      const q = search.toLowerCase();
      jobs = jobs.filter(j =>
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        (j.tags || []).some(t => t.toLowerCase().includes(q)) ||
        (j.location || "").toLowerCase().includes(q) ||
        (j.description || "").toLowerCase().includes(q)
      );
    }
    if (visa === "true") jobs = jobs.filter(j => j.visaSponsorship);
    if (relocation === "true") jobs = jobs.filter(j => j.relocation);
    if (remote === "true") jobs = jobs.filter(j => j.remote);
    if (country) jobs = jobs.filter(j => j.countryCode === country);
    if (status === "active") jobs = jobs.filter(j => j.status !== "expired");
    if (status === "expired") jobs = jobs.filter(j => j.status === "expired");

    // Sort
    if (sort === "salary") {
      jobs.sort((a, b) => (b.salaryNum || 0) - (a.salaryNum || 0));
    } else {
      jobs.sort((a, b) => new Date(b.postedAt || 0) - new Date(a.postedAt || 0));
    }

    res.json({
      jobs,
      meta: {
        total: jobs.length,
        cachedAt: cache.lastFetched,
        sourceStatus: cache.sourceStatus || {},
      }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Force refresh
app.post("/api/refresh", async (req, res) => {
  cache.lastFetched = null;
  res.json({ ok: true, message: "Cache cleared, next request will re-scrape all sources" });
});

// Source status
app.get("/api/sources", (req, res) => {
  res.json(cache.sourceStatus || {});
});

app.listen(PORT, () => {
  console.log(`\n🚀 HuntGlobal API running on http://localhost:${PORT}`);
  console.log(`📡 Jobs endpoint: http://localhost:${PORT}/api/jobs`);
  console.log(`🔄 Refresh: POST http://localhost:${PORT}/api/refresh\n`);
  // Warm up cache on start
  scrapeAllJobs().then(r => {
    cache.jobs = r.jobs;
    cache.lastFetched = r.scrapedAt;
    cache.sourceStatus = r.sourceStatus;
  });
});
