import { Chip } from "./chip";

export function SampleBadge({ shown = true }: { shown?: boolean }) {
  return shown ? <Chip tone="ember">Sample</Chip> : null;
}
