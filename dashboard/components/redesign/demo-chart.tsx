'use client';
import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

const values = [107,105,103,102,104,106,108,112,124,139,148,142,133,124,117,112,109,106,108,115,121,116,110,108,112,115,123,134,138,130,121,115,111,109,112,118,125,121,115,112,110,108,111,115,120,117,113,112,112];
export default function DemoChart({ range, dark }: { range: number; dark: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!el.current) return;
    const chart = echarts.init(el.current);
    const data = values.slice(-(range === 3 ? 7 : range === 6 ? 13 : range === 12 ? 25 : 49));
    const labels = data.map((_, i) => { const hour = (24 - (data.length - 1 - i) / 2 + 24) % 24; return `${String(Math.floor(hour)).padStart(2, '0')}:${hour % 1 ? '30' : '00'}`; });
    chart.setOption({ animation: !window.matchMedia('(prefers-reduced-motion: reduce)').matches, animationDuration: 1000, animationEasing: 'cubicOut', grid: { top: 18, left: 42, right: 10, bottom: 27 }, tooltip: { trigger: 'axis', backgroundColor: dark ? '#242933' : '#fff', borderColor: dark ? '#303640' : '#e7ede9', textStyle: { color: dark ? '#f5f5f7' : '#273d34', fontSize: 12 }, valueFormatter: (v: unknown) => `${v} mg/dL` }, xAxis: { type: 'category', boundaryGap: false, data: labels, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: dark ? '#7c8794' : '#9aa7a0', interval: Math.max(1, Math.floor(data.length / 6)), fontSize: 10 } }, yAxis: { type: 'value', min: 60, max: 180, interval: 40, axisLabel: { color: dark ? '#7c8794' : '#9aa7a0', fontSize: 10 }, splitLine: { lineStyle: { color: dark ? '#242a31' : '#edf1ed', type: 'dashed' } } }, series: [{ type: 'line', data, smooth: .36, showSymbol: false, lineStyle: { width: 3, color: '#36aa8a' }, itemStyle: { color: '#36aa8a' }, areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(67,188,151,.23)' }, { offset: 1, color: 'rgba(67,188,151,0)' }]) }, markArea: { silent: true, itemStyle: { color: dark ? 'rgba(59,176,139,.035)' : 'rgba(59,176,139,.04)' }, data: [[{ yAxis: 70 }, { yAxis: 180 }]] } }] });
    const ro = new ResizeObserver(() => chart.resize()); ro.observe(el.current);
    return () => { ro.disconnect(); chart.dispose(); };
  }, [range, dark]);
  return <div ref={el} className="rd-chart" role="img" aria-label={`Fictional glucose chart for the last ${range} hours`} />;
}
