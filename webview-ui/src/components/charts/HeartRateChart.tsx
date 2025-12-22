/**
 * Heart Rate Chart Component
 * Displays heart rate over time as an area chart
 */

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { useFitStore } from '../../stores/fitStore';
import { useMemo } from 'react';

export default function HeartRateChart() {
  const { records, summary } = useFitStore();

  // Transform data for chart
  const data = useMemo(() => {
    // Note: timestamps come as ISO strings from postMessage, need to convert
    const getTime = (ts: Date | string) => new Date(ts).getTime();
    const startTime = records[0]?.timestamp ? getTime(records[0].timestamp) : 0;

    // Downsample if too many points
    const step = Math.max(1, Math.floor(records.length / 500));

    return records
      .filter((_, i) => i % step === 0)
      .map(record => ({
        time: (getTime(record.timestamp) - startTime) / 60000, // minutes
        hr: record.heart_rate,
      }))
      .filter(d => d.hr !== undefined);
  }, [records]);

  // Calculate domain
  const hrValues = data.map(d => d.hr).filter((v): v is number => v !== undefined);
  const minHr = Math.max(0, Math.min(...hrValues) - 10);
  const maxHr = Math.max(...hrValues) + 10;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <defs>
          <linearGradient id="hrGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--vscode-panel-border)" />
        <XAxis
          dataKey="time"
          tickFormatter={(v) => `${Math.round(v)}m`}
          stroke="var(--vscode-descriptionForeground)"
          tick={{ fontSize: 11 }}
        />
        <YAxis
          domain={[minHr, maxHr]}
          stroke="var(--vscode-descriptionForeground)"
          tick={{ fontSize: 11 }}
          width={40}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'var(--vscode-editor-background)',
            border: '1px solid var(--vscode-panel-border)',
            borderRadius: '4px',
          }}
          labelFormatter={(v) => `${Math.round(v as number)} min`}
          formatter={(v: number) => [`${Math.round(v)} bpm`, 'Heart Rate']}
        />
        {summary?.avgHeartRate && (
          <ReferenceLine
            y={summary.avgHeartRate}
            stroke="#f87171"
            strokeDasharray="5 5"
            label={{
              value: `Avg: ${Math.round(summary.avgHeartRate)}`,
              position: 'right',
              fill: 'var(--vscode-descriptionForeground)',
              fontSize: 10,
            }}
          />
        )}
        <Area
          type="monotone"
          dataKey="hr"
          stroke="#ef4444"
          strokeWidth={2}
          fill="url(#hrGradient)"
          dot={false}
          activeDot={{ r: 4, fill: '#ef4444' }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
