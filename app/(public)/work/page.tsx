import { ProjectCover, SkillArt } from "@/components/illustrations/catalog-art";
import { getPortfolio } from "@/lib/supabase/public";
import { ToolGrid } from "@/components/sections/tool-grid";
import { Card, CardTitle } from "@/components/ui/card";
import { SkillTile } from "@/components/ui/skill-tile";
import { ButtonLink } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { projectHref } from "@/lib/site/config";

export const instant = false;
export const metadata = { title: "Work", alternates: { canonical: "/work" } };

export default async function WorkPage() {
  const { data } = await getPortfolio();
  return (
    <div className="flex flex-col gap-12">
      <h1 className="font-serif text-4xl">Work</h1>
      <section aria-labelledby="tools-title" className="flex flex-col gap-4">
        <h2 id="tools-title" className="font-serif text-2xl">
          Tools
        </h2>
        <ToolGrid tools={data.tools} />
      </section>
      <section aria-labelledby="projects-title" className="flex flex-col gap-4">
        <h2 id="projects-title" className="font-serif text-2xl">
          Projects
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {data.campaigns.map((project) => (
            <Card key={project.slug}>
              <ProjectCover />
              <Card.Header>
                <CardTitle>{project.title}</CardTitle>
              </Card.Header>
              <Card.Body>
                <p>{project.objective}</p>
              </Card.Body>
              <Card.Footer>
                {project.is_sample !== false && <Chip tone="ember">Sample</Chip>}
                <ButtonLink href={projectHref(project.slug)} variant="secondary">
                  Open project
                </ButtonLink>
              </Card.Footer>
            </Card>
          ))}
        </div>
        {!data.campaigns.length && (
          <p className="text-ink-muted">Projects will appear here as they are published.</p>
        )}
      </section>
      <section aria-labelledby="skills-title" className="flex flex-col gap-4">
        <h2 id="skills-title" className="font-serif text-2xl">
          Skills
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.skills.map((skill) => (
            <SkillTile
              key={skill.name}
              icon="terminal"
              art={<SkillArt kind={skill.tactic === "Reconnaissance" ? "mapping" : "evidence"} />}
              name={skill.name}
              level={skill.confidence === 5 ? 4 : skill.confidence}
              evidence={(skill.is_sample !== false ? "Sample. " : "") + skill.evidence_note}
            />
          ))}
        </div>
        {!data.skills.length && (
          <p className="text-ink-muted">Skill notes will appear here as they are published.</p>
        )}
      </section>
    </div>
  );
}
