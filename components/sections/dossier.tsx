import Image from "next/image";
import { type ReactNode } from "react";
import { Avatar } from "@/components/brand/avatar";
import { Icon } from "@/components/ui/icon";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { Card, CardTitle, CardMeta } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { SectionHeader } from "@/components/ui/section-header";
import { channels, profile, latestReports, type Dossier } from "@/lib/content/sample-data";
import type { Portfolio } from "@/lib/supabase/public";
import { SECTIONS, type SectionId } from "@/lib/site/sections";
import { AvatarFrame } from "@/components/motion/avatar-frame";
import { MotionTarget } from "@/components/motion/target";
import { SkyBand } from "@/components/motion/sky-band";
import { Hillside, TeaCup } from "./scenes";

const summaries: Record<SectionId, string> = {
  summary: profile.summary,
  profile:
    "A fifth-semester cybersecurity student learning how to turn a technical observation into a useful report.",
  attribution:
    "K4os publishes under one alias. These are the identifiers attached to this dossier.",
  motivation:
    "K4os is seeking a red team internship or junior role and welcomes collaboration on tools and CTFs.",
  capabilities:
    "Each skill is grouped by the stage of an assessment where it helps. Evidence explains the confidence rating.",
  toolset: "Tools for organizing assessment notes and reviewing image evidence.",
  campaigns: "Case studies follow a question from the first observation through the result.",
  credentials: "Professional training and practice events are recorded separately.",
  intel: "Short reports on the decisions and evidence behind a piece of work.",
  timeline: "A semester-by-semester view of how a lab notebook becomes a portfolio.",
  "off-duty":
    "Away from the lab, K4os enjoys light-hearted romantic comedies, painted scenery and a good soundtrack.",
  contact: "Find K4os on GitHub or follow the public writing through the feed.",
};

function Records<T>({
  rows,
  identify,
  render,
  empty,
}: {
  rows: readonly T[];
  identify: (row: T) => string;
  render: (row: T) => ReactNode;
  empty: string;
}) {
  if (!rows.length) return <p className="text-ink-muted">{empty}</p>;
  return (
    <ul className="grid items-start gap-4 sm:grid-cols-2">
      {rows.map((row) => (
        <li className="min-w-0" key={identify(row)}>
          {render(row)}
        </li>
      ))}
    </ul>
  );
}

function Entry({
  meta,
  title,
  children,
  sample = true,
}: {
  meta: string;
  title: string;
  children: ReactNode;
  sample?: boolean;
}) {
  return (
    <Card>
      <Card.Header>
        <CardMeta>
          {sample ? "SAMPLE · " : ""}
          {meta}
        </CardMeta>
        <CardTitle>{title}</CardTitle>
      </Card.Header>
      <Card.Body className="pb-5">{children}</Card.Body>
    </Card>
  );
}

export function CertificateWall({ data }: { data: Dossier }) {
  return (
    <Records
      rows={data.certifications.filter((c) => c.kind === "ctf")}
      identify={(c) => c.name}
      empty="No CTF certificates yet."
      render={(c) => (
        <Entry title={c.name} meta="CTF certificate" sample={c.is_sample}>
          <p>
            {c.issuer} ·{" "}
            {c.image_path ? "Open the wall to view the certificate." : "Certificate image pending."}
          </p>
          {c.verify_url && <ButtonLink href={c.verify_url}>Verify certificate</ButtonLink>}
        </Entry>
      )}
    />
  );
}

export function ReportCards({ data, all = false }: { data: Dossier; all?: boolean }) {
  const posts = all
    ? data.posts.filter((p) => p.status === "published")
    : latestReports(data.posts);
  return (
    <Records
      rows={posts}
      identify={(p) => p.slug}
      empty="No reports published yet."
      render={(p) => (
        <Entry meta={p.tags.join(" · ")} title={p.title} sample={p.is_sample}>
          <p>{p.excerpt}</p>
          <p className="text-sm text-ink-muted">
            {p.published_at} · {p.reading_time} min read
          </p>
          <ButtonLink href={`/blog/${p.slug}`} variant="secondary" size="sm">
            Read {p.title}
          </ButtonLink>
        </Entry>
      )}
    />
  );
}

export function DossierSections({
  data,
  portfolio,
  sampleCv = true,
}: {
  data: Dossier;
  portfolio?: Portfolio;
  sampleCv?: boolean;
}) {
  const info = portfolio?.profile ?? profile;
  const sample = portfolio?.sample ?? true;
  const links = portfolio?.links ?? [{ label: "GitHub", kind: "github", url: channels.github }];
  const github = links.find((link) => link.kind === "github")?.url;
  const credential = data.certifications.find((row) => row.kind === "professional");
  const verify = credential?.verify_url ?? channels.credential;
  const skills = new Map<string, Dossier["skills"]>();
  for (const skill of data.skills) {
    const group = skills.get(skill.tactic);
    if (group) group.push(skill);
    else skills.set(skill.tactic, [skill]);
  }
  const featured = data.campaigns[0];
  const bodies: Record<SectionId, ReactNode> = {
    summary: (
      <>
        <div className="flex flex-wrap gap-3">
          <MotionTarget
            as="a"
            href="/cv"
            data-sparkle
            download
            className={buttonClasses("primary")}
          >
            <Icon name="download" className="size-5" />
            Download Full Dossier {sampleCv && <span className="text-xs">SAMPLE PDF</span>}
          </MotionTarget>
          <MotionTarget as="a" data-sparkle href="#contact" className={buttonClasses("secondary")}>
            <Icon name="mail" className="size-4" />
            Establish Contact
          </MotionTarget>
        </div>
        <div className="flex flex-wrap gap-x-4">
          <ButtonLink href="#credentials" size="sm" variant="link" className="min-h-11">
            CPTS verification
          </ButtonLink>
          {featured && (
            <ButtonLink
              href={`/campaigns/${featured.slug}`}
              size="sm"
              variant="link"
              className="min-h-11"
            >
              Featured project{(featured.is_sample ?? sample) ? " · SAMPLE" : ""}
            </ButtonLink>
          )}
        </div>
        <SkyBand>
          <Hillside />
        </SkyBand>
        <div className="flex flex-wrap gap-2">
          <Chip tone="ember">HTB CPTS</Chip>
          {[
            [data.ctf_events.length, "CTF"],
            [data.tools.length, "tool"],
            [data.posts.filter((p) => p.status === "published").length, "writeup"],
          ].map(([n, label]) => (
            <Chip key={label}>
              {sample ? "SAMPLE · " : ""}
              {n} {label}
              {n === 1 ? "" : "s"}
            </Chip>
          ))}
        </div>
      </>
    ),
    profile: (
      <Entry meta="Profile note" title="From lab to report">
        <p>
          In a practice lab, finding something unusual is the start of the work. The next question
          is whether another person can follow the evidence and decide what to fix.
        </p>
      </Entry>
    ),
    attribution: (
      <div className="flex flex-wrap items-center gap-5">
        <AvatarFrame>
          {info.avatar_path ? (
            <Image
              src={"/media/" + info.avatar_path.split("/").map(encodeURIComponent).join("/")}
              alt=""
              width={80}
              height={80}
              className="size-20 rounded-lg object-cover"
              unoptimized
            />
          ) : (
            <Avatar className="size-16" />
          )}
        </AvatarFrame>
        <div>
          <p className="font-serif text-xl">K4os</p>
          <p>Origin · {info.origin || "Pending"}</p>
          {github && (
            <ButtonLink href={github} size="sm" variant="link" className="min-h-11">
              GitHub · K4os-1534
            </ButtonLink>
          )}
        </div>
        <p className="basis-full text-sm text-ink-muted">
          HTB, THM and LinkedIn handles await publication.
        </p>
      </div>
    ),
    motivation: (
      <Entry meta="Collaboration note" title="A place on the team">
        <p>{info.motivation}</p>
        <p>Collaborate on a practice event, review a writeup or help refine an evidence tool.</p>
      </Entry>
    ),
    capabilities: (
      <Records
        rows={[...skills]}
        identify={([tactic]) => tactic}
        empty="No skills published yet."
        render={([tactic, rows]) => (
          <Card>
            <Card.Header>
              <CardMeta>
                {rows.some((row) => row.is_sample ?? true) ? "SAMPLE · " : ""}Tactic
              </CardMeta>
              <CardTitle>{tactic}</CardTitle>
            </Card.Header>
            <Card.Body className="pb-5">
              {rows.map((s) => (
                <div key={s.name}>
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-sm">Confidence · {s.confidence} of 5</p>
                  <div aria-hidden="true" className="my-2 flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className={
                          n <= s.confidence
                            ? "h-2 w-6 rounded-full bg-sage-ink"
                            : "h-2 w-6 rounded-full bg-line"
                        }
                      />
                    ))}
                  </div>
                  <p>{s.evidence_note}</p>
                </div>
              ))}
            </Card.Body>
          </Card>
        )}
      />
    ),
    toolset: (
      <>
        <Records
          rows={data.tools}
          identify={(t) => t.slug}
          empty="No tools published yet."
          render={(t) => (
            <Entry meta={t.language + " · " + t.status} title={t.name} sample={t.is_sample}>
              <p>{t.purpose}</p>
              <p className="text-sm text-ink-muted">{t.features.join(" · ")}</p>
              <ButtonLink variant="secondary" size="sm" href={`/tools/${t.slug}`}>
                Inspect {t.name}
              </ButtonLink>
              {t.repo_url && <ButtonLink href={t.repo_url}>Repository</ButtonLink>}
            </Entry>
          )}
        />
        <ButtonLink variant="link" href="/tools">
          All tools
        </ButtonLink>
      </>
    ),
    campaigns: (
      <Records
        rows={data.campaigns}
        identify={(c) => c.slug}
        empty="No campaigns published yet."
        render={(c) => (
          <Entry meta={"Impact · " + c.impact} title={c.title} sample={c.is_sample}>
            <p>{c.objective}</p>
            <p>
              <strong>Approach</strong> · {c.approach}
            </p>
            <p>
              <strong>Outcome</strong> · {c.outcome}
            </p>
            <p className="text-sm">{c.tools.join(" · ")}</p>
            <ButtonLink href={`/campaigns/${c.slug}`} variant="secondary">
              Read case study
            </ButtonLink>
          </Entry>
        )}
      />
    ),
    credentials: (
      <>
        <Card>
          <Card.Header>
            <CardMeta>
              {credential?.is_sample ? "SAMPLE · " : ""}
              {credential?.issuer ?? "Hack The Box"} · Professional
            </CardMeta>
            <CardTitle>{credential?.name ?? "Certified Penetration Testing Specialist"}</CardTitle>
          </Card.Header>
          <Card.Body>
            <Icon name="award" className="text-sage-ink" />
            <p>HTB CPTS · Practical penetration testing and reporting.</p>
            {!verify && (
              <p className="text-sm text-ink-muted">
                Individual verification link pending. HTB’s verifier requires a certificate ID.
              </p>
            )}
          </Card.Body>
          <Card.Footer>
            <ButtonLink href={verify ?? channels.verifier} variant="secondary">
              {verify ? "Verify CPTS" : "Open HTB verifier"}
            </ButtonLink>
          </Card.Footer>
        </Card>
        <CertificateWall data={data} />
        <ButtonLink variant="link" href="/credentials">
          Certificate wall
        </ButtonLink>
      </>
    ),
    intel: (
      <>
        <ReportCards data={data} />
        <ButtonLink variant="link" href="/blog" icon={<Icon name="book" className="size-5" />}>
          All intel reports
        </ButtonLink>
      </>
    ),
    timeline: (
      <Records
        rows={data.timeline_events}
        identify={(t) => String(t.sort_order)}
        empty="No timeline entries yet."
        render={(t) => (
          <Entry meta={`Semester ${t.semester}`} title={t.title} sample={t.is_sample}>
            <p>{t.description}</p>
            <p className="text-sm text-ink-muted">
              First seen {t.first_seen} · Last seen {t.last_seen}
            </p>
          </Entry>
        )}
      />
    ),
    "off-duty": (
      <div className="flex flex-wrap items-center gap-4 rounded-lg bg-surface p-6">
        <TeaCup />
        <div className="min-w-0 flex-1">
          <p className="font-serif text-lg">Known weaknesses</p>
          <p>Ramen and unfinished anime backlogs.</p>
        </div>
      </div>
    ),
    contact: (
      <>
        <div className="flex flex-wrap gap-3">
          {links.map((link) => (
            <ButtonLink key={link.url} href={link.url}>
              {link.kind === "github" ? "GitHub profile" : link.label}
            </ButtonLink>
          ))}
          <ButtonLink variant="secondary" href={channels.blog}>
            Read the public blog
          </ButtonLink>
          <a className={buttonClasses("secondary")} href="/feed.xml">
            Subscribe by RSS
          </a>
        </div>
        <p className="text-sm text-ink-muted">
          Email, LinkedIn, HTB, THM and Discord contact details await publication.
        </p>
      </>
    ),
  };
  return (
    <div className="flex min-w-0 flex-col gap-16 wrap-anywhere lg:gap-24">
      {SECTIONS.map((s, i) => (
        <section
          id={s.id}
          aria-labelledby={s.id + "-heading"}
          key={s.id}
          className="flex min-w-0 flex-col items-start gap-5 border-t border-line pt-5 [&>ul]:w-full"
        >
          {s.id === "summary" ? (
            <header className="flex flex-col gap-3">
              <p className="mono-label text-clay-ink">Section 01 / Executive Summary · TLP:CLEAR</p>
              <h1
                className="font-serif text-3xl leading-tight font-medium text-ink sm:text-4xl"
                id="summary-heading"
              >
                K4os: Red Team Operator
              </h1>
              <p className="max-w-[60ch] text-lg">{info.summary}</p>
              <p className="mono-label text-ink-muted">
                Active
                {info.last_updated ? (
                  <>
                    {" "}
                    · High confidence · Updated{" "}
                    <time dateTime={info.last_updated}>{info.last_updated}</time>
                  </>
                ) : null}
              </p>
            </header>
          ) : (
            <SectionHeader
              index={i + 1}
              label={s.label}
              title={s.title}
              summary={summaries[s.id]}
              headingId={s.id + "-heading"}
            />
          )}
          {bodies[s.id]}
        </section>
      ))}
    </div>
  );
}
