"use client"

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts"

export type ProbPoint = { label: string; value: number }

export default function ProbabilityChart({ data }: { data: ProbPoint[] }) {
  if (!data || data.length === 0) {
    return <div className="text-sm text-muted-foreground">No data yet.</div>
  }
  // 4-color palette: emerald (primary), amber (accent), slate, sky
  const colors = ["#10b981", "#f59e0b", "#64748b", "#0ea5e9"]
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={(v) => `${Math.round(Number(v) * 100)}%`} />
          <Tooltip formatter={(v: number) => `${Math.round(v * 100)}%`} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={`c-${i}`} fill={colors[i % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
