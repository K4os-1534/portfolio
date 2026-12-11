import { RecordPage } from "@/components/sections/record-page";
export const metadata = { title: "Site security" };
export default function Page() {
  return (
    <RecordPage label="Public information" title="Site security" back="contact">
      <p>
        The site serves its own fonts. Each page response gets a fresh nonce so the browser can
        identify scripts permitted by the Content Security Policy.
      </p>
      <p>
        Public content is read using a publishable key. Supabase row-level security limits access to
        published records. Draft media and CV versions are stored in private buckets.
      </p>
      <p>
        The CV endpoint serves an owner-approved PDF version. The public pages have no upload or
        login form.
      </p>
      <a
        href="/.well-known/security.txt"
        className="inline-flex tab-target items-center text-ember-ink underline"
      >
        Security contact record
      </a>
    </RecordPage>
  );
}
