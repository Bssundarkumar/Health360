'use client';

import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { Reading } from '@/lib/glucose';

export function PrivateGlucoseChart({ readings, hours, end }: { readings: Reading[]; hours: number; end: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const chart = echarts.init(ref.current);
    const points: [number, number | null][] = [];
    const chronological = [...readings].reverse();
    chronological.forEach((reading, index) => {
      const time = Date.parse(reading.recorded_at);
      const previous = index > 0 ? Date.parse(chronological[index - 1].recorded_at) : null;
      // Avoid drawing a continuous line through a substantial gap in sampling.
      if (previous !== null && time - previous > 20 * 60_000) points.push([previous + 1, null]);
      points.push([time, reading.glucose_mg_dl]);
    });
    chart.setOption({
      animation: false,
      grid: { left: 52, right: 20, top: 24, bottom: 38 },
      tooltip: { trigger: 'axis', valueFormatter: (value: unknown) => value == null ? 'No reading' : `${value} mg/dL` },
      xAxis: { type: 'time', min: end - hours * 3600000, max: end, axisLine: { lineStyle: { color: '#e7ede8' } }, axisTick: { show: false }, axisLabel: { color: '#85978d', hideOverlap: true } },
      yAxis: { type: 'value', scale: true, min: (v: {min:number}) => Math.max(0, Math.floor((v.min - 15) / 20) * 20), max: (v: {max:number}) => Math.ceil((v.max + 15) / 20) * 20, name: 'mg/dL', nameTextStyle: { color: '#85978d' }, axisLabel: { color: '#85978d' }, splitLine: { lineStyle: { color: '#edf1ee' } } },
      series: [{ type: 'line', data: points, showSymbol: chronological.length < 3, connectNulls: false, lineStyle: { width: 3, color: '#258a6c' }, itemStyle: { color: '#258a6c' }, areaStyle: { color: new echarts.graphic.LinearGradient(0,0,0,1,[{offset:0,color:'rgba(70,171,133,.20)'},{offset:1,color:'rgba(70,171,133,0)'}]) } }],
    });
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(ref.current);
    return () => { observer.disconnect(); chart.dispose(); };
  }, [readings, hours, end]);
  return <div ref={ref} className="live-chart" role="img" aria-label={`Glucose chart showing ${readings.length} readings over the last ${hours >= 720 ? `${hours / 24} days` : `${hours} hours`}. Gaps in readings are not connected.`} />;
}
