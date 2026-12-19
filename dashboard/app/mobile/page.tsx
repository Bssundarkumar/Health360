'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Activity, ArrowLeft, ArrowUpRight, Droplets, Heart, Moon, ShieldCheck, Smartphone, Watch } from 'lucide-react';

const ranges = ['Day', 'Week', 'Month'] as const;
type Range = typeof ranges[number];
const graphs: Record<Range, string> = {
  Day: 'M2 67 C18 53 26 64 40 52 S58 24 75 35 S96 60 113 48 S134 38 147 45 S171 53 188 36 S213 43 230 29',
  Week: 'M2 48 C18 34 27 42 42 35 S63 55 78 48 S99 28 115 35 S138 55 153 43 S178 26 193 37 S217 48 230 33',
  Month: 'M2 58 C18 48 26 55 42 48 S61 30 77 38 S97 52 113 43 S135 47 152 35 S177 43 194 30 S216 34 230 25',
};

export default function MobilePreview() {
  const [range, setRange] = useState<Range>('Day');
  return <main className="mobile-preview">
    <header className="mobile-preview-nav"><Link href="/"><ArrowLeft size={16}/> Health360</Link><Link href="/watch/">Watch preview <ArrowUpRight size={14}/></Link></header>
    <div className="mobile-preview-layout">
      <section className="mobile-preview-copy"><div className="mobile-preview-eyebrow"><Smartphone size={15}/> HEALTH360 FOR IPHONE</div><h1>Your health.<br/><em>In your hands.</em></h1><p>A simple, personal view of the things that matter, designed to feel right at home on your iPhone.</p><div className="mobile-preview-notice"><ShieldCheck size={18}/><span><b>Design preview</b><br/>All measurements are fictional. This screen is not connected to your health data.</span></div><Link className="mobile-preview-watch" href="/watch/"><Watch size={17}/> Explore the Apple Watch design <ArrowUpRight size={15}/></Link></section>
      <section className="mobile-phone-stage" aria-label="Interactive iPhone dashboard design preview"><div className="mobile-phone"><div className="mobile-phone-island" aria-hidden="true"/><div className="mobile-phone-content"><div className="mobile-status"><span>9:41</span><span>● ● ●</span></div><div className="mobile-greeting"><div><span>YOUR HEALTH, AT A GLANCE</span><h2>Good morning<span>.</span></h2><p>Your daily overview</p></div><div className="mobile-logo"><Activity size={20}/></div></div><div className="mobile-demo-label"><span/> DEMO · FICTIONAL DATA</div>
        <div className="mobile-hero-card"><div><div className="mobile-card-overline"><span><Droplets size={14}/> GLUCOSE</span><span>EXAMPLE</span></div><div className="mobile-glucose-value">112 <small>mg/dL</small></div><p>Sample reading</p></div><div className="mobile-drop" aria-hidden="true">🩸</div></div>
        <div className="mobile-section-head"><h3>Your essentials</h3><span>EXAMPLE DATA</span></div><div className="mobile-metric-grid"><div className="mobile-metric"><div><span className="mobile-icon coral"><Heart size={17}/></span><span>Heart rate</span></div><strong>68 <small>bpm</small></strong><p>Sample resting</p></div><div className="mobile-metric"><div><span className="mobile-icon lavender"><Moon size={17}/></span><span>Sleep</span></div><strong>7<small>h</small> 24<small>m</small></strong><p>Sample night</p></div><div className="mobile-metric"><div><span className="mobile-icon lime"><Activity size={17}/></span><span>Activity</span></div><strong>8,240 <small>steps</small></strong><p>Sample movement</p></div><div className="mobile-metric"><div><span className="mobile-icon blue">◉</span><span>Weight</span></div><strong>165 <small>lb</small></strong><p>Sample measurement</p></div></div>
        <div className="mobile-trend"><div className="mobile-trend-head"><div><h3>Glucose trend</h3><p>Illustrative pattern</p></div><span><Droplets size={14}/></span></div><div className="mobile-range" role="group" aria-label="Glucose chart range">{ranges.map(item=><button key={item} aria-pressed={range===item} onClick={()=>setRange(item)}>{item}</button>)}</div><svg className="mobile-trend-chart" viewBox="0 0 232 85" role="img" aria-label={`Illustrative ${range.toLowerCase()} glucose chart`}><defs><linearGradient id="mobile-chart-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ff6575" stopOpacity=".3"/><stop offset="1" stopColor="#ff6575" stopOpacity="0"/></linearGradient></defs><path d="M2 15H230 M2 45H230 M2 75H230" stroke="#fff" strokeOpacity=".09" strokeDasharray="2 4"/><path d={`${graphs[range]} V85 H2Z`} fill="url(#mobile-chart-fill)"/><path d={graphs[range]} fill="none" stroke="#ff7782" strokeWidth="2.5" strokeLinecap="round"/></svg><div className="mobile-chart-labels"><span>Earlier</span><span>Now</span></div></div>
        <div className="mobile-phone-footer">Health360 <span>Fictional preview</span></div>
      </div></div><div className="mobile-stage-caption">IPHONE DESIGN PREVIEW <span>Designed for a glance. Built for you.</span></div></section>
    </div>
  </main>;
}
