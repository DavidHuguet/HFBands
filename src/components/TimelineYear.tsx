import type { LabelValue } from "../api";
import { colorFor } from "../theme";
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

const axisStyle = { fill: "#B8B8B8", fontSize: 11 };
const tooltipStyle = {
  backgroundColor: "#1E1E1E",
  border: "1px solid #3A3A3A",
  borderRadius: 8,
  color: "#F5F5F5",
};

interface YearData {
  label: string;
  total: number;
  styles: { style: string; value: number }[];
}

// Type pour les données du Bar avec propriétés dynamiques (noms de styles)
type BarDataItem = { label: string; total: number } & Record<string, number>;

interface TimelineYearProps {
  data: YearData[];
  height?: number;
  styles?: string[];
}

export function TimelineYear({ data, height = 280, styles = [] }: TimelineYearProps) {
  // Trier par année
  const sortedData = [...data].sort((a, b) => {
    const yearA = parseInt(a.label) || 0;
    const yearB = parseInt(b.label) || 0;
    return yearA - yearB;
  });

  // Extraire tous les styles uniques
  const uniqueStyles = [...new Set(sortedData.flatMap((d) => d.styles.map((s) => s.style)))];
  const displayStyles = styles.length > 0 ? styles : uniqueStyles;

  // Transformer les données pour Recharts : chaque année a une propriété par style
  const chartData = sortedData.map((year) => {
    const yearData: Record<string, string | number> = {
      label: year.label,
      total: year.total,
    };
    for (const style of displayStyles) {
      const styleItem = year.styles.find((s) => s.style === style);
      yearData[style] = styleItem ? styleItem.value : 0;
    }
    return yearData;
  });

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-[#F5F5F5]">
          Concerts par année
        </h3>
        {displayStyles.length > 0 && (
          <div className="flex gap-2 text-[11px] flex-wrap">
            {displayStyles.map((s) => (
              <span key={s} className="flex items-center gap-1 text-[#B8B8B8]">
                <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: colorFor(s) }} />
                {s}
              </span>
            ))}
          </div>
        )}
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 15, left: 60, bottom: 5 }}>
          <CartesianGrid stroke="#2A2A2A" strokeDasharray="3 3" horizontal={false} vertical={false} />
          <XAxis type="number" tick={axisStyle} stroke="#4A4A4A" />
          <YAxis type="category" dataKey="label" tick={axisStyle} stroke="#4A4A4A" width={50} />
          <Tooltip 
            contentStyle={tooltipStyle} 
            cursor={{ fill: "#FFFFFF11" }}
            formatter={(value: number, name: string) => [`${value} concerts (${name})`, ""]}
          />
          {displayStyles.map((style) => (
            <Bar
              key={style}
              dataKey={style}
              stackId="styles"
              radius={[0, 4, 4, 0]}
              fill={colorFor(style)}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
