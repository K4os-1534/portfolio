import { RecordPage } from "@/components/sections/record-page";
export const metadata = { title: "Site security" };
export default function Page() {
  return (
    <RecordPage label="Public information" title="Site security" back="contact">
      <p>
        The site serves its own fonts. Each page response gets a fresh nonce so the browser can
        identify scripts permitted by the Content Security Policy.
      </p>
      <p>The public dossier uses static content. There are no public upload or login forms.</p>
      <a
        href="/.well-known/security.txt"
        className="inline-flex tab-target items-center text-sage-ink underline"
      >
        Security contact record
      </a>
    </RecordPage>
  );
}
