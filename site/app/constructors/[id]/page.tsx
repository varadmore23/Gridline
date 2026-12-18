import { permanentRedirect } from "next/navigation";
export default async function Redirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  permanentRedirect("/teams/" + encodeURIComponent((await params).id));
}
