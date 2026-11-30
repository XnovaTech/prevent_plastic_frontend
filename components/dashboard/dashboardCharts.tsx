"use client"

import { Bar, BarChart, Cell, Pie, PieChart, XAxis } from "recharts"

import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

export type DashboardChartDatum = {
  key: string
  label: string
  value: number
  color: string
}

function chartConfig(data: DashboardChartDatum[]): ChartConfig {
  return Object.fromEntries(
    data.map((item) => [item.key, { label: item.label, color: item.color }])
  )
}

export function DashboardDonut({
  data,
  valueLabel = "Total",
}: {
  data: DashboardChartDatum[]
  valueLabel?: string
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  const chartData = total > 0
    ? data
    : [{ key: "empty", label: "No data", value: 1, color: "var(--brand-yellow-bg)" }]

  return (
    <div className="relative">
      <ChartContainer className="mx-auto aspect-square h-[220px] w-full max-w-[270px]" config={chartConfig(chartData)} id={`donut-${valueLabel.replaceAll(" ", "-").toLowerCase()}`}>
        <PieChart>
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
          <Pie data={chartData} dataKey="value" innerRadius={62} outerRadius={91} paddingAngle={total > 0 ? 3 : 0} strokeWidth={0}>
            {chartData.map((item) => <Cell fill={item.color} key={item.key} />)}
          </Pie>
        </PieChart>
      </ChartContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-1 text-center">
        <strong className="text-3xl tracking-[-.06em] text-brand">{total}</strong>
        <span className="mt-1 text-[10px] font-bold tracking-[.12em] text-brand-gray-3 uppercase">{valueLabel}</span>
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {data.map((item) => <div className="flex items-center justify-between gap-3 rounded-xl bg-[#f7faf4] px-3 py-2 text-xs" key={item.key}><span className="flex min-w-0 items-center gap-2 text-brand-light"><i className="size-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} /> <span className="truncate">{item.label}</span></span><strong className="text-brand">{item.value}</strong></div>)}
      </div>
    </div>
  )
}

export function DashboardBars({ data }: { data: DashboardChartDatum[] }) {
  return (
    <ChartContainer className="h-[250px] w-full" config={chartConfig(data)} id="dashboard-bars">
      <BarChart accessibilityLayer data={data} margin={{ top: 16, right: 0, left: -22, bottom: 0 }}>
        <XAxis axisLine={false} dataKey="label" tickLine={false} tickMargin={10} tick={{ fill: "var(--brand-gray-3)", fontSize: 11 }} />
        <ChartTooltip cursor={{ fill: "var(--brand-yellow-bg)" }} content={<ChartTooltipContent hideLabel />} />
        <Bar dataKey="value" radius={[9, 9, 3, 3]}>
          {data.map((item) => <Cell fill={item.color} key={item.key} />)}
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}
