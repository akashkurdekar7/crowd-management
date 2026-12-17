import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import type { OccupancyBucket } from '../../types/analytics';

interface OccupancyChartProps {
  data: OccupancyBucket[];
  timezone: string;
}

interface ChartPoint {
  time: string;
  occupancy: number;
}

function formatTime(timestamp: number, timezone: string) {
  return new Intl.DateTimeFormat('en', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: timezone,
  }).format(timestamp);
}

export default function OccupancyChart({ data, timezone }: OccupancyChartProps) {
  const chartData: ChartPoint[] = data.map((bucket) => ({
    time: formatTime(bucket.utc, timezone),
    occupancy: bucket.avg,
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center text-sm text-slate-500">
        No occupancy data available for this period.
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 12, right: 16, left: 0, bottom: 4 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" vertical={false} />

          <XAxis
            dataKey="time"
            tick={{ fill: '#64748b', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            minTickGap={24}
          />

          <YAxis
            width={42}
            tick={{ fill: '#64748b', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />

          <Tooltip
            contentStyle={{
              borderRadius: 10,
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            }}
            formatter={(value) => [`${Number(value).toFixed(1)} people`, 'Hourly average']}
            labelStyle={{ color: '#334155', fontWeight: 600 }}
          />

          <Line
            type="monotone"
            dataKey="occupancy"
            stroke="#0f766e"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, fill: '#0f766e' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
