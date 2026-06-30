"use client";

import { useRouter, useSearchParams } from "next/navigation";

type MonthSelectorProps = {
  defaultMes: string;
  meses: { value: string; label: string }[];
};

export function MonthSelector({ defaultMes, meses }: MonthSelectorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = searchParams.get("mes") ?? defaultMes;

  return (
    <select
      value={current}
      onChange={(e) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("mes", e.target.value);
        router.push(`?${params.toString()}`);
      }}
      className="w-full max-w-full rounded-lg border border-border bg-elevated px-3 py-2 capitalize outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer sm:w-auto"
    >
      {meses.map((mes) => (
        <option key={mes.value} value={mes.value}>
          {mes.label}
        </option>
      ))}
    </select>
  );
}
