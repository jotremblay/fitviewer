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
  ReferenceArea,
} from 'recharts';
import { useFitStore } from '../../stores/fitStore';
import { useMemo, useCallback, useState } from 'react';

interface ChartDataPoint {
  time: number;
  power: number | undefined;
  originalIndex: number;
}

export default function PowerChart() {
  const { records, summary, setHoveredRecord, hoveredRecordIndex, brushSelection, setBrushSelection } = useFitStore();

  // Drag selection state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const [dragEnd, setDragEnd] = useState<number | null>(null);

  // Transform data for chart, keeping original index
  const data = useMemo(() => {
    const getTime = (ts: Date | string) => new Date(ts).getTime();
    const startTime = records[0]?.timestamp ? getTime(records[0].timestamp) : 0;

    // Downsample if too many points
    const step = Math.max(1, Math.floor(records.length / 500));

    return records
      .map((record, index) => ({
        time: (getTime(record.timestamp) - startTime) / 60000, // minutes
        power: record.power,
        originalIndex: index,
      }))
      .filter((_, i) => i % step === 0)
      .filter(d => d.power !== undefined) as ChartDataPoint[];
  }, [records]);

  // Handle drag selection
  const handleMouseDown = useCallback((e: { activeLabel?: string | number }) => {
    if (e.activeLabel !== undefined) {
      const time = typeof e.activeLabel === 'string' ? parseFloat(e.activeLabel) : e.activeLabel;
      setIsDragging(true);
      setDragStart(time);
      setDragEnd(time);
    }
  }, []);

  const handleMouseMove = useCallback((e: { activeLabel?: string | number; activePayload?: Array<{ payload: ChartDataPoint }> }) => {
    if (e.activePayload?.[0]?.payload?.originalIndex !== undefined) {
      setHoveredRecord(e.activePayload[0].payload.originalIndex);
    }
    if (isDragging && e.activeLabel !== undefined) {
      const time = typeof e.activeLabel === 'string' ? parseFloat(e.activeLabel) : e.activeLabel;
      setDragEnd(time);
    }
  }, [isDragging, setHoveredRecord]);

  const handleMouseUp = useCallback(() => {
    if (isDragging && dragStart !== null && dragEnd !== null) {
      const startTime = Math.min(dragStart, dragEnd);
      const endTime = Math.max(dragStart, dragEnd);
      if (Math.abs(endTime - startTime) > 0.1) {
        const startPoint = data.find(d => d.time >= startTime);
        const endPoint = [...data].reverse().find(d => d.time <= endTime);
        if (startPoint && endPoint) {
          setBrushSelection({ startIndex: startPoint.originalIndex, endIndex: endPoint.originalIndex });
        }
      }
    }
    setIsDragging(false);
    setDragStart(null);
    setDragEnd(null);
  }, [isDragging, dragStart, dragEnd, data, setBrushSelection]);

  const handleMouseLeave = useCallback(() => {
    setHoveredRecord(null);
    if (isDragging) handleMouseUp();
  }, [setHoveredRecord, isDragging, handleMouseUp]);

  // Double-click to reset selection
  const handleDoubleClick = useCallback(() => {
    setBrushSelection(null);
  }, [setBrushSelection]);

  // Selected time range from store
  const selectedTimeRange = useMemo(() => {
    if (!brushSelection) return null;
    const startPoint = data.find(d => d.originalIndex >= brushSelection.startIndex);
    const endPoint = [...data].reverse().find(d => d.originalIndex <= brushSelection.endIndex);
    return startPoint && endPoint ? { start: startPoint.time, end: endPoint.time } : null;
  }, [brushSelection, data]);

  // Find data point for external hover
  const hoveredDataIndex = useMemo(() => {
    if (hoveredRecordIndex === null) return null;
    return data.findIndex(d => d.originalIndex === hoveredRecordIndex);
  }, [data, hoveredRecordIndex]);

  // Calculate domain
  const powerValues = data.map(d => d.power).filter((v): v is number => v !== undefined);
  const maxPower = Math.max(...powerValues) + 50;

  // Get time value for cross-chart reference line
  const hoveredTime = hoveredDataIndex !== null && hoveredDataIndex >= 0
    ? data[hoveredDataIndex]?.time
    : null;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onDoubleClick={handleDoubleClick}
        style={{ cursor: isDragging ? 'col-resize' : 'crosshair' }}
      >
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
          <ReferenceArea x1={selectedTimeRange.start} x2={selectedTimeRange.end}
            fill="var(--vscode-textLink-foreground)" fillOpacity={0.15}
            stroke="var(--vscode-textLink-foreground)" strokeOpacity={0.3} />
        )}
        {/* Active drag selection */}
        {isDragging && dragStart !== null && dragEnd !== null && (
          <ReferenceArea x1={Math.min(dragStart, dragEnd)} x2={Math.max(dragStart, dragEnd)}
            fill="var(--vscode-textLink-foreground)" fillOpacity={0.2}
            stroke="var(--vscode-textLink-foreground)" strokeOpacity={0.5} />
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
