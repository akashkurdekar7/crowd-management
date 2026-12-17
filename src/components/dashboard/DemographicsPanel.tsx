import {
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

import type { DemographicsBucket } from '../../types/analytics';

interface DemographicsPanelProps {
  data: DemographicsBucket[];
  timezone: string;
}

const COLORS = {
  male: '#3b82f6',
  female: '#ec4899',
};

function formatTime(timestamp: number, timezone: string) {
  return new Intl.DateTimeFormat('en', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: timezone,
  }).format(timestamp);
}

export default function DemographicsPanel({ data, timezone }: DemographicsPanelProps) {
  const latest = data.at(-1);

  if (!latest) {
    return (
      <div className="flex min-h-72 items-center justify-center text-sm text-slate-500">
        No demographics data available for this period.
      </div>
    );
  }

  const distribution = [
    { name: 'Male', value: latest.male, fill: COLORS.male },
    { name: 'Female', value: latest.female, fill: COLORS.female },
  ];

  const trendData = data.map((bucket) => ({
    time: formatTime(bucket.utc, timezone),
    male: bucket.male,
    female: bucket.female,
  }));

  return (
    <div className="grid min-w-0 grid-cols-1 gap-8 xl:grid-cols-2">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-slate-800">Gender Distribution</h3>
        <p className="mt-1 text-xs text-slate-500">Latest hourly average</p>

        <div className="relative mt-3 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={distribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="48%"
                innerRadius={65}
                outerRadius={95}
                paddingAngle={3}
                stroke="none"
              >
                {distribution.map((item) => (
                  <Cell key={item.name} fill={item.fill} />
                ))}
              </Pie>

              <Tooltip formatter={(value) => [`${Number(value).toFixed(1)}`, 'Hourly average']} />

              <Legend verticalAlign="bottom" />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-3">
          {distribution.map((item) => (
            <div key={item.name} className="rounded-lg bg-slate-50 p-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.fill }} />
                <span className="text-xs text-slate-500">{item.name}</span>
              </div>

              <p className="mt-1 text-lg font-semibold text-slate-900">{item.value.toFixed(1)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-slate-800">Demographics Trend</h3>
        <p className="mt-1 text-xs text-slate-500">Hourly male and female averages</p>

        <div className="mt-3 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 12, right: 12, left: -15, bottom: 4 }}>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" vertical={false} />

              <XAxis
                dataKey="time"
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                minTickGap={20}
              />

              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />

              <Tooltip
                contentStyle={{
                  borderRadius: 10,
                  border: '1px solid #e2e8f0',
                }}
              />

              <Legend />

              <Line
                type="monotone"
                dataKey="male"
                name="Male"
                stroke={COLORS.male}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4 }}
              />

              <Line
                type="monotone"
                dataKey="female"
                name="Female"
                stroke={COLORS.female}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
