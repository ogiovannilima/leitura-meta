import { getSedesComResumo } from "@/lib/pastor/queries";
import { PastorSedesPanel } from "@/components/pastor/PastorSedesPanel";

export default async function PastorPage() {
  const sedes = await getSedesComResumo();

  return (
    <div className="space-y-8 sm:space-y-10">
      <PastorSedesPanel sedes={sedes} />
    </div>
  );
}
