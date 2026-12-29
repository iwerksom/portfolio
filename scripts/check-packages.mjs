// check-packages.mjs [--since <older package-lock.json>]
// Stops a bad npm package before any of its code runs. Run it before `npm ci`.
//   1. Every package comes from npm's registry, under its own name, with a checksum.
//   2. No package is known malware, and nothing the live site uses has a high or critical flaw.
//   3. With --since: versions that are new compared with that lockfile are at least 7 days old.
import { readFileSync } from "node:fs";
import { execFile } from "node:child_process";

const REGISTRY = "https://registry.npmjs.org/";
const MIN_AGE_DAYS = 7;
const problems = [];

function readPackages(file) {
  return Object.entries(JSON.parse(readFileSync(file, "utf8")).packages)
    .filter(([path, info]) => path && !info.link)
    .map(([path, info]) => ({ ...info, path, name: info.name ?? path.split("node_modules/").pop() }));
}

function checkSources(packages) {
  for (const p of packages) {
    const id = `${p.name}@${p.version}`;
    if (!p.resolved?.startsWith(`${REGISTRY}${p.name}/-/`)) problems.push(`${id} comes from ${p.resolved ?? "an unknown place"}`);
    if (!p.integrity?.startsWith("sha512-")) problems.push(`${id} has no sha512 checksum`);
  }
}

function audit(...args) {
  return new Promise((resolve, reject) => {
    // npm exits with 1 when it finds something, so judge by the report and not the exit code.
    execFile("npm", ["audit", "--json", "--package-lock-only", ...args], { shell: process.platform === "win32", maxBuffer: 2 ** 26 }, (error, out) => {
      try {
        const report = JSON.parse(out);
        if (!report.vulnerabilities) throw new Error(out.slice(0, 500));
        resolve(Object.values(report.vulnerabilities).flatMap((v) => v.via.filter((a) => typeof a === "object")));
      } catch (e) {
        reject(new Error(`npm audit gave no report: ${error?.message ?? e.message}`));
      }
    });
  });
}

async function checkAdvisories() {
  const [all, live] = await Promise.all([audit(), audit("--omit=dev")]);
  for (const a of all) if (a.cwe?.includes("CWE-506")) problems.push(`MALWARE: ${a.title} ${a.url}`);
  for (const a of live)
    if (["high", "critical"].includes(a.severity) && !a.cwe?.includes("CWE-506")) problems.push(`${a.severity} flaw in the live site: ${a.title} ${a.url}`);
}

// GitHub's malware list has new reports before npm's audit does.
async function checkMalwareList(packages) {
  const ids = [...new Set(packages.map((p) => `${p.name}@${p.version}`))];
  const chunks = [];
  for (let i = 0; i < ids.length; i += 100) chunks.push(ids.slice(i, i + 100));
  const headers = process.env.GH_TOKEN ? { authorization: `Bearer ${process.env.GH_TOKEN}` } : {};
  await Promise.all(chunks.map(async (chunk) => {
    const query = new URLSearchParams({ ecosystem: "npm", type: "malware", per_page: "100", affects: chunk.join(",") });
    const res = await fetch(`https://api.github.com/advisories?${query}`, { headers });
    if (!res.ok) throw new Error(`GitHub's malware list answered ${res.status}`);
    for (const a of await res.json()) if (!a.withdrawn_at) problems.push(`MALWARE: ${a.summary} ${a.html_url}`);
  }));
}

function agedExceptions() {
  const lines = readFileSync(".npmrc", "utf8").split(/\r?\n/);
  return lines.map((l) => l.match(/^\s*min-release-age-exclude\[\]\s*=\s*(\S+)/)?.[1]).filter(Boolean);
}

async function checkAge(packages, olderFile) {
  const id = (p) => `${p.name}@${p.version}`;
  const known = new Set(readPackages(olderFile).map(id));
  const exceptions = agedExceptions();
  const fresh = new Map(packages.filter((p) => !known.has(id(p)) && !exceptions.includes(p.name)).map((p) => [id(p), p]));
  console.log(`   ${fresh.size} new package versions`);
  const queue = [...fresh.values()];
  const worker = async () => {
    for (let p = queue.pop(); p; p = queue.pop()) {
      const res = await fetch(REGISTRY + p.name.replace("/", "%2f"));
      if (!res.ok) { problems.push(`${id(p)}: npm answered ${res.status}`); continue; }
      const published = (await res.json()).time?.[p.version];
      const days = (Date.now() - Date.parse(published)) / 86400000;
      if (!(days >= MIN_AGE_DAYS)) problems.push(`${id(p)} was published ${published ?? "at an unknown time"}, less than ${MIN_AGE_DAYS} days ago`);
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
}

const since = process.argv.indexOf("--since");
const packages = readPackages("package-lock.json");
checkSources(packages);
await Promise.all([checkAdvisories(), checkMalwareList(packages), since > 0 ? checkAge(packages, process.argv[since + 1]) : null]);

if (problems.length) {
  for (const p of new Set(problems)) console.log(`x ${p}`);
  process.exit(1);
}
console.log(`-> ${packages.length} packages checked`);
