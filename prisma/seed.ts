import "dotenv/config";
import { db } from "../lib/db";
import bcrypt from "bcryptjs";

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
      description: "eLearnSecurity Junior Penetration Tester certification.",
      linkLabel: "View Certificate",
    },
    {
      date: new Date("2026-04-15"),
      category: "ctf",
      title: "Top 10% — HackPack CTF 2026",
      description: "Competed in HackPack CTF 2026. Top 10% of 800+ teams.",
    },
    {
      date: new Date("2026-03-01"),
      category: "blog",
      title: "Active Directory Attack Paths: From Domain User to DA",
      description: "Published deep-dive on common AD attack paths.",
      link: "/blog/active-directory-attack-paths",
      linkLabel: "Read Post",
    },
    {
      date: new Date("2026-01-10"),
      category: "milestone",
      title: "Reached Pro Hacker rank on HackTheBox",
      description: "Rooted 50 machines on HTB, reaching Pro Hacker rank.",
    },
    {
      date: new Date("2025-09-01"),
      category: "internship",
      title: "Security Research Intern — CyberWave Solutions",
      description: "3-month internship. Conducted vulnerability assessments and produced 4 CVE disclosures.",
    },
    {
      date: new Date("2025-03-15"),
      category: "milestone",
      title: "Started University — Computer Science BSc",
      description: "Enrolled in Computer Science BSc. Chose cybersecurity elective track.",
    },
    {
      date: new Date("2024-11-01"),
      category: "cert",
      title: "Google Cybersecurity Certificate",
      description: "Completed Google's professional cybersecurity certificate on Coursera.",
      linkLabel: "View Certificate",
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
      whatILearned: "Built a systematic methodology for network pentesting — host discovery, service enumeration, exploitation, and post-exploitation.",
      ctfCategories: [],
    },
    {
      name: "Google Cybersecurity Professional",
      issuer: "Google / Coursera",
      dateEarned: new Date("2024-11-01"),
      tab: "professional",
      whatILearned: "Solid grounding in security operations, network protocols, and Linux administration.",
      ctfCategories: [],
    },
    {
      name: "HTB Academy — Penetration Tester Path",
      issuer: "HackTheBox",
      dateEarned: new Date("2025-12-01"),
      tab: "course",
      verifyUrl: "https://academy.hackthebox.com",
      whatILearned: "28-module path covering the full pentest methodology.",
      ctfCategories: [],
    },
    {
      name: "HackPack CTF 2026 — Top 10%",
      issuer: "HackPack CTF",
      dateEarned: new Date("2026-04-15"),
      tab: "ctf",
      placement: "Top 10% (78/800)",
      ctfCategories: ["Web", "Forensics", "Crypto"],
    },
  ];

  for (const cert of certsData) {
    await db.certificate.create({ data: cert });
  }
  console.log(`✓ ${certsData.length} certificates created`);

  // Site settings (single row)
  await db.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      openToWork: true,
      currentlyStudying: "HTB CPTS — Module 14/28 (Active Directory Enumeration)",
      footerTagline: "// Breaking things systematically.",
    },
  });
  console.log("✓ Site settings seeded");

  // Sample blog post
  await db.post.create({
    data: {
      title: "Why I'm Documenting Everything in Public",
      slug: "documenting-in-public",
      excerpt: "On building in public as a cybersecurity student and why transparency beats perfectionism.",
      content: `# Why I'm Documenting Everything in Public

Most people wait until they're "ready" to share their work. I used to be one of those people.

## The Turning Point

Six months into learning cybersecurity, I realized I had accumulated hundreds of notes that nobody had ever seen. Notes on enumeration techniques, privilege escalation paths, web vulnerabilities. I'd been learning in private, hoarding knowledge like it was a competitive advantage.

It wasn't.

## Why Public Documentation Works

**It forces clarity.** You can't write vaguely when someone else might read it. The act of explaining a technique in writing — knowing it might be read — forces you to actually understand it rather than approximate it.

**It creates accountability.** When your learning is visible, there's a gentle pressure to keep moving. A blog with three posts from six months ago tells its own story.

**It compounds over time.** Each writeup, each timeline entry, each post is a permanent artifact of your progress. A year from now, you'll have a documented history of who you were and what you figured out.

## What This Site Is

This site is not a portfolio in the traditional sense — it's not meant to impress. It's meant to document. The timeline tracks every cert, CTF, writeup, and milestone. The blog is where I think in public. The writeups are raw notes turned into readable form.

I write for myself first. If someone else finds it useful, that's a bonus.

---

*Start before you're ready. Document everything. The compound interest on public learning is real.*`,
      tags: ["meta", "learning", "career"],
      status: "published",
      type: "blog",
      publishedAt: new Date("2026-07-01"),
    },
  });
  console.log("✓ Sample blog post created");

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
