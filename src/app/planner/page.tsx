import { redirect } from "next/navigation";
import { PlannerWorkspace } from "@/components/planner/planner-workspace";
import { hasPlannerSession } from "@/lib/server/guard";
import { getPlannerRepository } from "@/lib/server/planner-repository";

export const dynamic = "force-dynamic";

export default async function PlannerPage() {
  if (!(await hasPlannerSession())) redirect("/");
  const snapshot = await getPlannerRepository().getSnapshot();
  return <PlannerWorkspace initialSnapshot={snapshot} />;
}
