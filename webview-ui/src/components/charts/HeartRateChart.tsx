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
  ReferenceArea,
} from 'recharts';
import { useFitStore } from '../../stores/fitStore';
import { useMemo, useCallback, useState } from 'react';

interface ChartDataPoint {
  time: number;
  hr: number | undefined;
  originalIndex: number;
}

export default function HeartRateChart() {
  const { records, summary, setHoveredRecord, hoveredRecordIndex, brushSelection, setBrushSelection } = useFitStore();

  // Drag selection state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const [dragEnd, setDragEnd] = useState<number | null>(null);

  // Transform data for chart, keeping original index for hover sync
  const data = useMemo(() => {
    const getTime = (ts: Date | string) => new Date(ts).getTime();
    const startTime = records[0]?.timestamp ? getTime(records[0].timestamp) : 0;

    // Downsample if too many points
    const step = Math.max(1, Math.floor(records.length / 500));

    return records
      .map((record, index) => ({
        time: (getTime(record.timestamp) - startTime) / 60000, // minutes
        hr: record.heart_rate,
        originalIndex: index, // Keep original index for hover sync
      }))
      .filter((_, i) => i % step === 0)
      .filter(d => d.hr !== undefined) as ChartDataPoint[];
  }, [records]);

  // Handle drag selection on chart
  const handleMouseDown = useCallback((e: { activeLabel?: string | number }) => {
    if (e.activeLabel !== undefined) {
      const time = typeof e.activeLabel === 'string' ? parseFloat(e.activeLabel) : e.activeLabel;
      setIsDragging(true);
      setDragStart(time);
      setDragEnd(time);
    }
  }, []);

  const handleMouseMove = useCallback((e: { activeLabel?: string | number; activePayload?: Array<{ payload: ChartDataPoint }> }) => {
    // Handle hover sync
    if (e.activePayload?.[0]?.payload?.originalIndex !== undefined) {
      setHoveredRecord(e.activePayload[0].payload.originalIndex);
    }

    // Handle drag selection
    if (isDragging && e.activeLabel !== undefined) {
      const time = typeof e.activeLabel === 'string' ? parseFloat(e.activeLabel) : e.activeLabel;
      setDragEnd(time);
    }
  }, [isDragging, setHoveredRecord]);

  const handleMouseUp = useCallback(() => {
    if (isDragging && dragStart !== null && dragEnd !== null) {
      const startTime = Math.min(dragStart, dragEnd);
      const endTime = Math.max(dragStart, dragEnd);

      // Only set selection if it's a meaningful drag (not just a click)
      if (Math.abs(endTime - startTime) > 0.1) {
        // Find data points closest to drag times
        const startPoint = data.find(d => d.time >= startTime);
        const endPoint = [...data].reverse().find(d => d.time <= endTime);

        if (startPoint && endPoint) {
          setBrushSelection({
            startIndex: startPoint.originalIndex,
            endIndex: endPoint.originalIndex,
          });
        }
      }
    }
    setIsDragging(false);
    setDragStart(null);
    setDragEnd(null);
  }, [isDragging, dragStart, dragEnd, data, setBrushSelection]);

  // Clear hover and end drag when mouse leaves chart
  const handleMouseLeave = useCallback(() => {
    setHoveredRecord(null);
    if (isDragging) handleMouseUp();
  }, [setHoveredRecord, isDragging, handleMouseUp]);

  // Double-click to reset selection
  const handleDoubleClick = useCallback(() => {
    setBrushSelection(null);
  }, [setBrushSelection]);

  // Calculate selected time range from store for visual highlight
  const selectedTimeRange = useMemo(() => {
    if (!brushSelection) return null;

    const startPoint = data.find(d => d.originalIndex >= brushSelection.startIndex);
    const endPoint = [...data].reverse().find(d => d.originalIndex <= brushSelection.endIndex);

    if (startPoint && endPoint) {
      return { start: startPoint.time, end: endPoint.time };
    }
    return null;
  }, [brushSelection, data]);

  // Find data point for external hover (from map or other chart)
  const hoveredDataIndex = useMemo(() => {
    if (hoveredRecordIndex === null) return null;
    return data.findIndex(d => d.originalIndex === hoveredRecordIndex);
  }, [data, hoveredRecordIndex]);

  // Calculate domain
  const hrValues = data.map(d => d.hr).filter((v): v is number => v !== undefined);
  const minHr = Math.max(0, Math.min(...hrValues) - 10);
  const maxHr = Math.max(...hrValues) + 10;

  // Get the time value for the hovered point (for cross-chart reference line)
  const hoveredTime = hoveredDataIndex !== null && hoveredDataIndex >= 0
    ? data[hoveredDataIndex]?.time
    : null;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onDoubleClick={handleDoubleClick}
        style={{ cursor: isDragging ? 'col-resize' : 'crosshair' }}
      >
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
        {/* Cross-chart hover indicator */}
        {hoveredTime !== null && (
          <ReferenceLine
            x={hoveredTime}
            stroke="var(--vscode-textLink-foreground)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
        )}
        {/* Stored selection highlight */}
        {selectedTimeRange && !isDragging && (
          <ReferenceArea
            x1={selectedTimeRange.start}
            x2={selectedTimeRange.end}
            fill="var(--vscode-textLink-foreground)"
            fillOpacity={0.15}
            stroke="var(--vscode-textLink-foreground)"
            strokeOpacity={0.3}
          />
        )}
        {/* Active drag selection */}
        {isDragging && dragStart !== null && dragEnd !== null && (
          <ReferenceArea
            x1={Math.min(dragStart, dragEnd)}
            x2={Math.max(dragStart, dragEnd)}
            fill="var(--vscode-textLink-foreground)"
            fillOpacity={0.2}
            stroke="var(--vscode-textLink-foreground)"
            strokeOpacity={0.5}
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
