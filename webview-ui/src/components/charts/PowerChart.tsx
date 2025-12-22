/**
 * Power Chart Component
 * Displays power output over time as a line chart
 */

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { useFitStore } from '../../stores/fitStore';
import { useMemo } from 'react';

export default function PowerChart() {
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
        power: record.power,
      }))
      .filter(d => d.power !== undefined);
  }, [records]);

  // Calculate domain
  const powerValues = data.map(d => d.power).filter((v): v is number => v !== undefined);
  const maxPower = Math.max(...powerValues) + 50;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--vscode-panel-border)" />
        <XAxis
          dataKey="time"
          tickFormatter={(v) => `${Math.round(v)}m`}
          stroke="var(--vscode-descriptionForeground)"
          tick={{ fontSize: 11 }}
        />
        <YAxis
          domain={[0, maxPower]}
          stroke="var(--vscode-descriptionForeground)"
          tick={{ fontSize: 11 }}
          width={50}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'var(--vscode-editor-background)',
            border: '1px solid var(--vscode-panel-border)',
            borderRadius: '4px',
          }}
          labelFormatter={(v) => `${Math.round(v as number)} min`}
          formatter={(v: number) => [`${Math.round(v)} W`, 'Power']}
        />
        {summary?.avgPower && (
          <ReferenceLine
            y={summary.avgPower}
            stroke="#fb923c"
            strokeDasharray="5 5"
            label={{
              value: `Avg: ${Math.round(summary.avgPower)}W`,
              position: 'right',
              fill: 'var(--vscode-descriptionForeground)',
              fontSize: 10,
            }}
          />
        )}
        {summary?.normalizedPower && (
          <ReferenceLine
            y={summary.normalizedPower}
            stroke="#f97316"
            strokeDasharray="3 3"
            label={{
              value: `NP: ${Math.round(summary.normalizedPower)}W`,
              position: 'right',
              fill: 'var(--vscode-descriptionForeground)',
              fontSize: 10,
            }}
          />
        )}
        <Line
          type="monotone"
          dataKey="power"
          stroke="#f97316"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#f97316' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
