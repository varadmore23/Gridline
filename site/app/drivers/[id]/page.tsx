import { driver } from "@/lib/season";
import { notFound } from "next/navigation";
import { DriverProfile } from "@/components/people/Records";
export default async function Profile({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const d = driver((await params).id);
  if (!d) notFound();
  return <DriverProfile d={d} />;
}
