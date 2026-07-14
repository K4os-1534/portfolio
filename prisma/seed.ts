import "dotenv/config";
import { db } from "../lib/db";
import bcrypt from "bcryptjs";
import crypto from "crypto";

function hashFlag(flag: string): string {
  return crypto.createHash("sha256").update(flag.trim().toLowerCase()).digest("hex");
}

async function main() {
  console.log("🌱 Seeding database...");

  // Admin user
  const hashedPw = await bcrypt.hash(
    process.env.ADMIN_PASSWORD ?? "admin123",
    12
  );
  await db.user.upsert({
    where: { email: process.env.ADMIN_EMAIL ?? "admin@portfolio.dev" },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL ?? "admin@portfolio.dev",
      password: hashedPw,
    },
  });
  console.log("✓ Admin user created");

  // Timeline entries
  const timelineData = [
    {
      date: new Date("2026-06-01"),
      category: "cert",
      title: "eJPT — Passed",
      description: "eLearnSecurity Junior Penetration Tester certification. First formal pentesting cert. Covered network scanning, web app basics, and host/network pentesting methodology.",
      issuer: "eLearnSecurity",
      link: "https://elearnsecurity.com",
    },
    {
      date: new Date("2026-04-15"),
      category: "ctf",
      title: "Top 10% — HackPack CTF 2026",
      description: "Competed in HackPack CTF 2026. Solved challenges in Web, Forensics, and Crypto categories. Team placement: top 10% of 800+ teams.",
      placement: "Top 10% (78/800)",
    },
    {
      date: new Date("2026-03-01"),
      category: "blog",
      title: "Active Directory Attack Paths: From Domain User to DA",
      description: "Published deep-dive on common AD attack paths: Kerberoasting, AS-REP roasting, ACL abuse, and Pass-the-Hash. 1,500+ words with tool commands.",
      link: "/blog/active-directory-attack-paths",
    },
    {
      date: new Date("2026-01-10"),
      category: "milestone",
      title: "First Machine Rooted on HTB — Reach Pro Hacker rank",
      description: "Rooted 50 machines on HackTheBox, reaching Pro Hacker rank. Marked a turning point from passive learning to active exploitation.",
    },
    {
      date: new Date("2025-09-01"),
      category: "internship",
      title: "Security Research Intern — CyberWave Solutions",
      description: "3-month internship. Conducted vulnerability assessments on internal infrastructure. Produced 4 CVE disclosures. Assisted red team with phishing campaign setup.",
      company: "CyberWave Solutions",
      duration: "Sep–Nov 2025",
    },
    {
      date: new Date("2025-06-20"),
      category: "machine",
      title: "HTB Escape — Rooted (ADCS ESC1)",
      description: "Completed HTB Escape. Chain: SMB credential leak → MSSQL xp_dirtree hash capture → ADCS ESC1 certificate request → DA. Full writeup published.",
      difficulty: "Medium",
      link: "/writeups/htb-escape",
    },
    {
      date: new Date("2025-03-15"),
      category: "milestone",
      title: "Started University — Computer Science BSc",
      description: "Enrolled in Computer Science BSc program. Chose cybersecurity elective track from year one.",
    },
    {
      date: new Date("2024-11-01"),
      category: "cert",
      title: "Google Cybersecurity Certificate",
      description: "Completed Google's professional cybersecurity certificate on Coursera. 6-course series covering foundations, network security, and Linux.",
      issuer: "Google / Coursera",
    },
  ];

  for (const entry of timelineData) {
    await db.timelineEntry.create({ data: entry });
  }
  console.log(`✓ ${timelineData.length} timeline entries created`);

  // Hall of Fame certs
  const certsData = [
    {
      name: "eJPT — Junior Penetration Tester",
      issuer: "eLearnSecurity",
      dateEarned: new Date("2026-06-01"),
      tab: "professional",
      verifyUrl: "https://elearnsecurity.com/verify",
      whatLearned: "Built a systematic methodology for network pentesting — host discovery, service enumeration, exploitation, and post-exploitation. First time chaining exploits in a real-exam environment. Reinforced that methodology matters more than memorized commands.",
    },
    {
      name: "Google Cybersecurity Professional",
      issuer: "Google / Coursera",
      dateEarned: new Date("2024-11-01"),
      tab: "professional",
      whatLearned: "Solid grounding in security operations, network protocols, and Linux administration. Good entry-level framework, but motivated me to pursue hands-on certifications that require actual hacking.",
    },
    {
      name: "HTB Academy — Penetration Tester Path",
      issuer: "HackTheBox",
      dateEarned: new Date("2025-12-01"),
      tab: "course",
      verifyUrl: "https://academy.hackthebox.com",
      whatLearned: "28-module path covering the full pentest methodology. Best course I've taken. Hands-on labs for every concept.",
    },
    {
      name: "HackPack CTF 2026 — Top 10%",
      issuer: "HackPack CTF",
      dateEarned: new Date("2026-04-15"),
      tab: "ctf",
      eventName: "HackPack CTF 2026",
      placement: "Top 10% (78/800)",
      categories: ["Web", "Forensics", "Crypto"],
    },
  ];

  for (const cert of certsData) {
    await db.certificate.create({ data: cert });
  }
  console.log(`✓ ${certsData.length} certificates created`);

  // Lab machines
  const machineAData = {
    name: "Synapse",
    slug: "synapse",
    os: "linux",
    difficulty: "easy",
    tags: ["Web", "SQLi", "Linux", "Privesc"],
    description:
      "Synapse is an easy Linux machine built around a custom web application with a SQL injection vulnerability in its authentication flow. After gaining an initial foothold via the database, players must escalate privileges through a misconfigured SUID binary. Designed to teach the fundamentals: enumeration, web exploitation, and SUID abuse.",
    creatorNotes:
      "I built this as the first machine in the series because I wanted something where the path is clear but the execution requires careful enumeration. The SQLi is intentionally not a trivial one — it requires understanding of error-based extraction.",
    status: "active",
    userFlag: hashFlag("HTB{user_flag_synapse_001}"),
    rootFlag: hashFlag("HTB{r00t_flag_synapse_001}"),
    avgSolveMs: 5400000, // 1.5 hours
  };

  const machineA = await db.machine.create({ data: machineAData });

  await db.hint.createMany({
    data: [
      { machineId: machineA.id, tier: 1, content: "The login form accepts standard SQL syntax. Try common injection patterns in the username field." },
      { machineId: machineA.id, tier: 2, content: "After gaining the initial shell, run `find / -perm -4000 2>/dev/null` to identify SUID binaries. Cross-reference with GTFOBins." },
      { machineId: machineA.id, tier: 3, content: "The SUID binary is a custom script that calls `cat` without an absolute path. Think about how PATH manipulation could be used here." },
    ],
  });

  await db.solve.createMany({
    data: [
      { machineId: machineA.id, username: "0xroot", solveTimeMs: 3240000, solvedAt: new Date("2026-07-01") },
      { machineId: machineA.id, username: "hex_hunter", solveTimeMs: 4800000, solvedAt: new Date("2026-07-02") },
      { machineId: machineA.id, username: "p4ntastic", solveTimeMs: 7200000, solvedAt: new Date("2026-07-03") },
    ],
  });

  const machineBData = {
    name: "BlackForest",
    slug: "blackforest",
    os: "windows",
    difficulty: "medium",
    tags: ["Active Directory", "Kerberos", "Windows", "AD CS"],
    description:
      "BlackForest is a medium Windows machine simulating a realistic Active Directory environment. Players will need to enumerate the domain, exploit Kerberoastable service accounts, and chain privilege escalation techniques through ACL abuse to achieve Domain Admin.",
    status: "coming_soon",
    userFlag: hashFlag("HTB{user_flag_blackforest_001}"),
    rootFlag: hashFlag("HTB{r00t_flag_blackforest_001}"),
  };

  await db.machine.create({ data: machineBData });

  console.log("✓ 2 lab machines created (1 active, 1 coming soon)");

  // Site config
  await db.siteConfig.upsert({
    where: { key: "currently_studying" },
    update: {},
    create: {
      key: "currently_studying",
      value: "HTB CPTS — Module 14/28 (Active Directory Enumeration)",
    },
  });
  console.log("✓ Site config seeded");

  console.log("\n✅ Seed complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
