/**
 * Elevation Chart Component
 * Displays elevation profile as a filled area chart
 */

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useFitStore } from '../../stores/fitStore';
import { useMemo } from 'react';

export default function ElevationChart() {
  const { records } = useFitStore();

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
        elevation: record.enhanced_altitude ?? record.altitude,
      }))
      .filter(d => d.elevation !== undefined);
  }, [records]);

  // Calculate domain with padding
  const elevationValues = data.map(d => d.elevation).filter((v): v is number => v !== undefined);
  const minElevation = Math.min(...elevationValues) - 10;
  const maxElevation = Math.max(...elevationValues) + 10;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <defs>
          <linearGradient id="elevationGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.4} />
            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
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
          domain={[minElevation, maxElevation]}
          stroke="var(--vscode-descriptionForeground)"
          tick={{ fontSize: 11 }}
          width={50}
          tickFormatter={(v) => `${Math.round(v)}m`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'var(--vscode-editor-background)',
            border: '1px solid var(--vscode-panel-border)',
            borderRadius: '4px',
          }}
          labelFormatter={(v) => `${Math.round(v as number)} min`}
          formatter={(v: number) => [`${Math.round(v)} m`, 'Elevation']}
        />
        <Area
          type="monotone"
          dataKey="elevation"
          stroke="#22c55e"
          strokeWidth={2}
          fill="url(#elevationGradient)"
          dot={false}
          activeDot={{ r: 4, fill: '#22c55e' }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
