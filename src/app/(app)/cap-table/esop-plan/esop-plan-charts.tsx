"use client";

import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { EsopPlan, Grant, Employee } from "@/lib/captable-data";

const DEPARTMENT_PALETTE = [
  "var(--fd-brand-primary)",
  "var(--fd-brand-teal)",
  "var(--ds-orange-magic-700,#a44200)",
  "var(--ds-blue-magic-700,#00697b)",
  "var(--ds-purple-base-600,#554e7b)",
];

export function PoolUtilizationChart({ plans, grants }: { plans: EsopPlan[]; grants: Grant[] }) {
  const totalPool = plans.reduce((a, p) => a + p.poolSize, 0);

  const data = useMemo(() => {
    const sorted = [...grants]
      .filter((g) => g.status !== "Declined" && g.status !== "Cancelled")
      .sort((a, b) => a.grantDate.localeCompare(b.grantDate));

    let cumulative = 0;
    const points = [{ label: "Pool created", available: totalPool ? 100 : 0 }];
    for (const g of sorted) {
      cumulative += g.optionsGranted;
      const availablePct = totalPool ? Math.round(((totalPool - cumulative) / totalPool) * 1000) / 10 : 0;
      points.push({ label: g.grantDate, available: availablePct });
    }
    return points;
  }, [grants, totalPool]);

  if (!totalPool) {
    return (
      <div className="flex h-[220px] items-center justify-center text-sm text-[var(--fd-ink-3)]">
        Create an ESOP plan to see pool utilization.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="poolFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--fd-brand-primary)" stopOpacity={0.22} />
            <stop offset="100%" stopColor="var(--fd-brand-primary)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--fd-border)" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "var(--fd-ink-3)" }}
          tickLine={false}
          axisLine={{ stroke: "var(--fd-border)" }}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "var(--fd-ink-3)" }}
          tickLine={false}
          axisLine={false}
          width={40}
          tickFormatter={(v) => `${v}%`}
        />
        <Tooltip
          formatter={(value) => [`${value}% available`, ""]}
          contentStyle={{
            borderRadius: 8,
            border: "1px solid var(--fd-border)",
            fontSize: 12,
            boxShadow: "var(--fd-elevation-raised)",
          }}
        />
        <Area
          type="monotone"
          dataKey="available"
          stroke="var(--fd-brand-primary)"
          strokeWidth={2}
          fill="url(#poolFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function GrantMixDonut({ grants, employees }: { grants: Grant[]; employees: Employee[] }) {
  const employeeById = Object.fromEntries(employees.map((e) => [e.id, e]));

  const data = useMemo(() => {
    const byDept = new Map<string, number>();
    for (const g of grants) {
      if (g.status === "Declined" || g.status === "Cancelled") continue;
      const dept = employeeById[g.employeeId]?.department ?? "Unassigned";
      byDept.set(dept, (byDept.get(dept) ?? 0) + g.optionsGranted);
    }
    return Array.from(byDept.entries()).map(([name, value]) => ({ name, value }));
  }, [grants, employeeById]);

  if (data.length === 0) {
    return (
      <div className="flex h-[220px] items-center justify-center text-sm text-[var(--fd-ink-3)]">
        Issue grants to see the department mix.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={2}>
          {data.map((entry, i) => (
            <Cell key={entry.name} fill={DEPARTMENT_PALETTE[i % DEPARTMENT_PALETTE.length]} />
          ))}
        </Pie>
        <Legend
          verticalAlign="bottom"
          height={24}
          formatter={(value) => <span style={{ color: "var(--fd-ink-2)", fontSize: 12 }}>{value}</span>}
        />
        <Tooltip
          formatter={(value) => [Number(value).toLocaleString("en-IN"), "options"]}
          contentStyle={{
            borderRadius: 8,
            border: "1px solid var(--fd-border)",
            fontSize: 12,
            boxShadow: "var(--fd-elevation-raised)",
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
