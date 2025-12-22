/**
 * Speed Chart Component
 * Displays speed over time as a line chart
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

export default function SpeedChart() {
  const { records, summary } = useFitStore();

  // Transform data for chart (convert m/s to km/h)
  const data = useMemo(() => {
    // Note: timestamps come as ISO strings from postMessage, need to convert
    const getTime = (ts: Date | string) => new Date(ts).getTime();
    const startTime = records[0]?.timestamp ? getTime(records[0].timestamp) : 0;

    // Downsample if too many points
    const step = Math.max(1, Math.floor(records.length / 500));

    return records
      .filter((_, i) => i % step === 0)
      .map(record => {
        const speed = record.enhanced_speed ?? record.speed;
        return {
          time: (getTime(record.timestamp) - startTime) / 60000, // minutes
          speed: speed !== undefined ? speed * 3.6 : undefined, // km/h
        };
      })
      .filter(d => d.speed !== undefined);
  }, [records]);

  // Calculate domain
  const speedValues = data.map(d => d.speed).filter((v): v is number => v !== undefined);
  const maxSpeed = Math.max(...speedValues) + 5;

  const avgSpeedKmh = summary?.avgSpeed ? summary.avgSpeed * 3.6 : undefined;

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
          domain={[0, maxSpeed]}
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
          formatter={(v: number) => [`${v.toFixed(1)} km/h`, 'Speed']}
        />
        {avgSpeedKmh && (
          <ReferenceLine
            y={avgSpeedKmh}
            stroke="#60a5fa"
            strokeDasharray="5 5"
            label={{
              value: `Avg: ${avgSpeedKmh.toFixed(1)}`,
              position: 'right',
              fill: 'var(--vscode-descriptionForeground)',
              fontSize: 10,
            }}
          />
        )}
        <Line
          type="monotone"
          dataKey="speed"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#3b82f6' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
