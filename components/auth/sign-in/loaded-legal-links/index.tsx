import { connection } from "next/server";
import { loadLegalDocs } from "@/components/auth/sign-up-shared/load-legal";
import LegalLinks from "@/components/auth/sign-in/legal-links";

// The sign-in footer's Terms and Privacy, with the documents they open. Loaded per request on the server (the
// documents sit outside the API's open-CORS paths), never at build time.
export default async function LoadedLegalLinks() {
  await connection();
  const { terms, privacy } = await loadLegalDocs();
  return <LegalLinks terms={terms} privacy={privacy} />;
}
