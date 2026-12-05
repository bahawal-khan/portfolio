// Static security scan: leaked secrets in source, secrets in the client bundle,
// and known-vulnerable production dependencies. Exit code 1 on any finding.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const problems = [];
const SECRET_PATTERNS = [
  [/gsk_[A-Za-z0-9]{20,}/, "Groq API key"],
  [/\bre_[A-Za-z0-9]{20,}/, "Resend API key"],
  [/postgres(ql)?:\/\/[^:\s/@]+:[^@\s]{6,}@(?!HOST|host\b)[\w.-]+/i, "database connection string with password"],
  [/-----BEGIN (RSA |EC )?PRIVATE KEY-----/, "private key"],
  [/AKIA[0-9A-Z]{16}/, "AWS access key"],
];

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".next", ".git"].includes(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

// 1. Source files and the example env file.
const textFiles = [...walk("src"), ...walk("scripts"), ...walk("public"), ".env.example", "README.md"].filter(
  (f) => fs.existsSync(f) && /\.(tsx?|jsx?|mjs|json|md|css|example|svg|txt)$/.test(f)
);
for (const f of textFiles) {
  const text = fs.readFileSync(f, "utf8");
  for (const [re, label] of SECRET_PATTERNS) if (re.test(text)) problems.push(`${f}: possible ${label}`);
}

// 2. Built client bundle must not contain server secrets or server-only env names.
const staticDir = path.join(".next", "static");
if (fs.existsSync(staticDir)) {
  const SERVER_ENV = ["GROQ_API_KEY", "RESEND_API_KEY", "DATABASE_URL", "RATE_LIMIT_SALT", "CONTACT_TO_EMAIL"];
  for (const f of walk(staticDir).filter((f) => /\.(js|map)$/.test(f))) {
    const text = fs.readFileSync(f, "utf8");
    for (const name of SERVER_ENV) if (text.includes(name)) problems.push(`${f}: client bundle references ${name}`);
    for (const [re, label] of SECRET_PATTERNS) if (re.test(text)) problems.push(`${f}: bundle contains ${label}`);
  }
} else {
  console.log("note: .next/static not found, run `npm run build` to also scan the client bundle");
}

// 3. Production dependencies with known high/critical vulnerabilities.
try {
  const raw = (() => {
    try {
      return execSync("npm audit --omit=dev --json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    } catch (e) {
      return e.stdout?.toString() ?? "";
    }
  })();
  const audit = JSON.parse(raw);
  for (const [name, v] of Object.entries(audit.vulnerabilities ?? {})) {
    if (v.severity === "high" || v.severity === "critical") problems.push(`dependency ${name}: ${v.severity} vulnerability (npm audit)`);
  }
} catch {
  console.log("note: npm audit unavailable (offline?), dependency check skipped");
}

if (problems.length) {
  console.error("Security scan found problems:\n - " + problems.join("\n - "));
  process.exit(1);
}
console.log("Security scan passed.");
