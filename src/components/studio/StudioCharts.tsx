import { useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DollarSign, Crown, Coins, TrendingUp, ArrowUpRight } from 'lucide-react';
import { EARNINGS_SERIES } from '@/data/platform';
import { formatCompact, formatMoney } from '@/lib/format';

const RANGES = { '3M': 3, '6M': 6, '12M': 12 } as const;

const tooltipStyle = { background: '#1A1A1D', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff', fontSize: 12 };

export default function StudioCharts() {
  const [range, setRange] = useState<keyof typeof RANGES>('12M');
  const data = EARNINGS_SERIES.slice(-RANGES[range]);
  const last = EARNINGS_SERIES[EARNINGS_SERIES.length - 1];
  const prev = EARNINGS_SERIES[EARNINGS_SERIES.length - 2];
  const total = last.subscriptions + last.ppv;
  const prevTotal = prev.subscriptions + prev.ppv;
  const pct = (a: number, b: number) => `${(((a - b) / b) * 100).toFixed(1)}%`;

  const kpis = [
    { label: 'Earnings this month', value: formatMoney(total), delta: pct(total, prevTotal), icon: DollarSign },
    { label: 'Active subscribers', value: last.subscribers.toLocaleString(), delta: pct(last.subscribers, prev.subscribers), icon: Crown },
    { label: 'Pay-per-view sales', value: formatMoney(last.ppv), delta: pct(last.ppv, prev.ppv), icon: Coins },
    { label: 'Avg. revenue / fan', value: formatMoney(total / last.subscribers), delta: pct(total / last.subscribers, prevTotal / prev.subscribers), icon: TrendingUp },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-2xl border border-white/[0.06] bg-[#1A1A1D] p-5">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600/15"><k.icon className="h-5 w-5 text-violet-300" /></span>
              <span className={`flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold ${k.delta.startsWith('-') ? 'bg-rose-500/10 text-rose-300' : 'bg-emerald-500/10 text-emerald-300'}`}>
                <ArrowUpRight className="h-3 w-3" />{k.delta}
              </span>
            </div>
            <div className="mt-4 text-2xl font-bold text-white">{k.value}</div>
            <div className="text-sm text-white/45">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-white/[0.06] bg-[#1A1A1D] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white">Earnings overview</h3>
              <p className="text-xs text-white/45">Subscriptions vs. pay-per-view</p>
            </div>
            <div className="flex rounded-lg bg-white/[0.04] p-1">
              {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((r) => (
                <button key={r} onClick={() => setRange(r)} className={`rounded-md px-3 py-1 text-xs font-semibold transition ${range === r ? 'bg-violet-600 text-white' : 'text-white/50 hover:text-white'}`}>{r}</button>
              ))}
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ left: -10, right: 4, top: 4 }}>
                <defs>
                  <linearGradient id="gSubs" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7C3AED" stopOpacity={0.5} /><stop offset="100%" stopColor="#7C3AED" stopOpacity={0} /></linearGradient>
                  <linearGradient id="gPpv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#F59E0B" stopOpacity={0.4} /><stop offset="100%" stopColor="#F59E0B" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.35)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.35)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${formatCompact(v)}`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatMoney(v)} />
                <Area type="monotone" dataKey="subscriptions" name="Subscriptions" stroke="#8B5CF6" strokeWidth={2.5} fill="url(#gSubs)" />
                <Area type="monotone" dataKey="ppv" name="Pay-per-view" stroke="#F59E0B" strokeWidth={2} fill="url(#gPpv)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-[#1A1A1D] p-5">
          <h3 className="font-semibold text-white">Subscriber growth</h3>
          <p className="mb-4 text-xs text-white/45">Active paid subscribers per month</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ left: -10, right: 4, top: 4 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.35)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.35)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => formatCompact(v)} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(124,58,237,0.08)' }} />
                <Bar dataKey="subscribers" name="Subscribers" fill="#7C3AED" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
