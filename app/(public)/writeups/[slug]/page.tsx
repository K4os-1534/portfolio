import { redirect } from "next/navigation";
import { getPayloadClient } from "@/lib/payload";

export default async function WriteupPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "posts",
    where: {
      and: [
        { slug: { equals: slug } },
        { type: { equals: "writeup" } },
        { status: { equals: "published" } },
      ],
    },
    limit: 1,
  });
  if (!docs[0]) redirect("/writeups");
  redirect(docs[0].externalUrl);
}
