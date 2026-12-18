'use client';
import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { glucose } from '@/lib/demo';
export function GlucoseChart(){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!ref.current)return; const chart=echarts.init(ref.current); chart.setOption({grid:{left:38,right:14,top:18,bottom:25},tooltip:{trigger:'axis',valueFormatter:(value:number)=>`${value} mg/dL`},xAxis:{type:'category',boundaryGap:false,data:glucose.map((_,i)=>`${String(i).padStart(2,'0')}:00`),axisLine:{show:false},axisTick:{show:false},axisLabel:{color:'#8a9994',interval:5}},yAxis:{type:'value',min:60,max:180,interval:40,axisLabel:{color:'#8a9994'},splitLine:{lineStyle:{color:'#edf1ee'}}},series:[{type:'line',data:glucose,smooth:true,symbol:'none',lineStyle:{width:3,color:'#258a6c'},areaStyle:{color:new echarts.graphic.LinearGradient(0,0,0,1,[{offset:0,color:'rgba(70,171,133,.24)'},{offset:1,color:'rgba(70,171,133,0)'}])}}]}); const resize=()=>chart.resize(); window.addEventListener('resize',resize);return()=>{window.removeEventListener('resize',resize);chart.dispose();};},[]);
 return <div ref={ref} className="chart" role="img" aria-label="Synthetic glucose readings, ranging from 102 to 141 milligrams per deciliter over a sample day"/>;
}
