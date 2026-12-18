import { teams } from "@/lib/season";
import { notFound } from "next/navigation";
import { TeamProfile, teamKey } from "@/components/people/Records";
export default async function Team({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = teams.find((t) => teamKey(t.team) === id);
  if (!t) notFound();
  return <TeamProfile t={t} />;
}
