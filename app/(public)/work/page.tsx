import { ProjectCover, SkillArt } from "@/components/illustrations/catalog-art";
import { getPortfolio } from "@/lib/supabase/public";
import { ToolGrid } from "@/components/sections/tool-grid";
import { Card, CardTitle } from "@/components/ui/card";
import { SkillTile } from "@/components/ui/skill-tile";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { SampleBadge } from "@/components/ui/sample-badge";
import { NavigationFeedback } from "@/components/layout/navigation-feedback";
import { showSampleBadges } from "@/lib/site/writeups";
import { projectHref } from "@/lib/site/config";

export const instant = false;
export const metadata = {
  title: "Work",
  description: "Tools, projects and cybersecurity skills from K4os.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const { data } = await getPortfolio();
  const badges = showSampleBadges();
  return (
    <div className="flex flex-col gap-12">
      <h1 className="font-serif text-4xl">Work</h1>
      <section data-scroll-reveal aria-labelledby="tools-title" className="flex flex-col gap-4">
        <h2 id="tools-title" className="font-serif text-2xl">
          Tools
        </h2>
        <ToolGrid tools={data.tools} badges={badges} />
      </section>
      <section data-scroll-reveal aria-labelledby="projects-title" className="flex flex-col gap-4">
        <h2 id="projects-title" className="font-serif text-2xl">
          Projects
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {data.campaigns.map((project) => (
            <Card key={project.slug} interactive>
              <ProjectCover />
              <Card.Header>
                <CardTitle as="h3">{project.title}</CardTitle>
              </Card.Header>
              <Card.Body>
                <p>{project.objective}</p>
              </Card.Body>
              <Card.Footer>
                <SampleBadge shown={badges && project.is_sample !== false} />
                <ButtonLink href={projectHref(project.slug)} variant="secondary">
                  Open project
                  <NavigationFeedback label={`${project.title}`} />
                </ButtonLink>
              </Card.Footer>
            </Card>
          ))}
        </div>
        {!data.campaigns.length && (
          <EmptyState
            title="No projects yet"
            description="New projects will appear here when they’re published."
          />
        )}
      </section>
      <section data-scroll-reveal aria-labelledby="skills-title" className="flex flex-col gap-4">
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
              evidence={skill.evidence_note}
              sample={badges && skill.is_sample !== false}
            />
          ))}
        </div>
        {!data.skills.length && (
          <EmptyState
            title="No skill notes yet"
            description="Skill notes will appear here when they’re published."
          />
        )}
      </section>
    </div>
  );
}
