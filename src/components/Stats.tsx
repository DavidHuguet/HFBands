import type { ReactNode } from "react";
import { colorFor } from "../theme";
import type { LabelValue } from "../api";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

const axisStyle = { fill: "#B8B8B8", fontSize: 11 };
const tooltipStyle = {
  backgroundColor: "#1E1E1E",
  border: "1px solid #3A3A3A",
  borderRadius: 8,
  color: "#F5F5F5",
};

export function Card({ title, children, className = "" }: {
  title: string; children: ReactNode; className?: string;
}) {
  return (
    <div className={`card ${className}`}>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-[#F5F5F5] mb-3">{title}</h3>
      {children}
    </div>
  );
}

export function BarStat({ title, data, vertical = false, height = 280, colorLabelKey, styles = [], getColor }: {
  title: string; data: LabelValue[]; vertical?: boolean; height?: number; colorLabelKey?: boolean; styles?: string[]; getColor?: (label: string) => string;
}) {
  return (
    <Card title={title}>
      {styles.length > 0 && (
        <div className="flex gap-2 text-[11px] flex-wrap mb-3">
          {styles.map((s) => (
            <span key={s} className="flex items-center gap-1 text-[#B8B8B8]">
              <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: colorFor(s) }} />
              {s}
            </span>
          ))}
        </div>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} layout={vertical ? "vertical" : "horizontal"} margin={{ top: 5, right: 15, left: vertical ? 90 : 0, bottom: 5 }}>
          <CartesianGrid stroke="#2A2A2A" strokeDasharray="3 3" horizontal={!vertical} vertical={vertical} />
          {vertical ? (
            <>
              <XAxis type="number" tick={axisStyle} stroke="#4A4A4A" />
              <YAxis type="category" dataKey="label" tick={axisStyle} stroke="#4A4A4A" width={85} />
            </>
          ) : (
            <>
              <XAxis dataKey="label" tick={axisStyle} stroke="#4A4A4A" />
              <YAxis tick={axisStyle} stroke="#4A4A4A" allowDecimals={false} />
            </>
          )}
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#FFFFFF11" }} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((d) => (
              <Cell key={d.label} fill={getColor ? getColor(d.label) : colorLabelKey ? colorFor(d.label) : "#294EAA"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function PieStat({ title, data, height = 280 }: {
  title: string; data: LabelValue[]; height?: number;
}) {
  return (
    <Card title={title}>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="label" outerRadius="75%" innerRadius="40%" paddingAngle={2}>
            {data.map((d) => <Cell key={d.label} fill={colorFor(d.label)} />)}
          </Pie>
          <Legend wrapperStyle={{ fontSize: 11, color: "#B8B8B8" }} />
          <Tooltip contentStyle={tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
}
