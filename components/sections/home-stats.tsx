import { Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { featuredCpts } from "@/lib/site/credentials";
import type { Portfolio } from "@/lib/supabase/public";

function count(rows: readonly { is_sample?: boolean }[]) {
  const real = rows.filter((row) => row.is_sample === false).length;
  return real ? { value: real, sample: false } : { value: rows.length, sample: rows.length > 0 };
}

export function HomeStats({ portfolio, badges }: { portfolio: Portfolio; badges: boolean }) {
  const { data, credentials } = portfolio;
  const ctf = count(data.ctf_events);
  const tools = count(data.tools);
  const credential = featuredCpts(credentials);

  return (
    <ul data-room-stats aria-label="Portfolio at a glance">
      {credential && (
        <li>
          <Chip tone="clay">
            <Icon name="award" className="size-4" /> CPTS
            {credential.sample && badges && " · Sample"}
          </Chip>
        </li>
      )}
      <li>
        <Chip>
          <Icon name="network" className="size-4" />
          <span>
            {ctf.value} CTF
            <span className="sr-only lg:not-sr-only">{ctf.value === 1 ? " event" : " events"}</span>
            {ctf.sample && badges && " · Sample"}
          </span>
        </Chip>
      </li>
      <li>
        <Chip>
          <Icon name="terminal" className="size-4" /> {tools.value}{" "}
          {tools.value === 1 ? "tool" : "tools"}
          {tools.sample && badges && " · Sample"}
        </Chip>
      </li>
    </ul>
  );
}
