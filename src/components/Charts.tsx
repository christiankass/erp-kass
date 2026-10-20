"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'

export function RevenueBarChart({ data }: { data: { name: string, revenus: number }[] }) {
  return (
    <div className="card" style={{ height: '380px', padding: '1.5rem' }}>
      <h2 style={{ fontSize: '1rem', marginBottom: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>
        Revenus (7 derniers jours)
      </h2>
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'var(--text-secondary)', fontSize: '0.8rem'}} dy={10} />
          <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--text-secondary)', fontSize: '0.8rem'}} tickFormatter={(value) => `${value / 1000}k`} />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
            formatter={(value) => [`${Number(value).toLocaleString()} €`, 'Revenus']}
          />
          <Bar dataKey="revenus" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function StatusDonutChart({ data }: { data: { name: string, value: number, color: string }[] }) {
  return (
    <div className="card" style={{ height: '380px', padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ fontSize: '1rem', marginBottom: '0', fontWeight: 600, color: 'var(--text-primary)' }}>
        Devis par statut
      </h2>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <ResponsiveContainer width="100%" height="80%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '1rem' }}>
          {data.map((entry, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <div style={{ width: '8px', height: '16px', backgroundColor: entry.color, borderRadius: '4px' }}></div>
              {entry.name}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
