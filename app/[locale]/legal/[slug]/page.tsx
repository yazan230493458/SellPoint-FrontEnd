import { notFound } from "next/navigation";
import LegalDocumentView from "../../components/legal/LegalDocumentView";
import { isLegalSlug } from "@/lib/legal-meta";

const LegalDocumentPage = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => {
  const { slug } = await params;
  if (!isLegalSlug(slug)) notFound();
  return <LegalDocumentView slug={slug} />;
};

export default LegalDocumentPage;
