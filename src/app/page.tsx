import { redirect } from "next/navigation";
import { PlannerAccess } from "@/components/access/planner-access";
import { hasPlannerSession } from "@/lib/server/guard";

export const dynamic = "force-dynamic";

export default async function AccessPage() {
  if (await hasPlannerSession()) redirect("/planner");
  return <PlannerAccess />;
}
