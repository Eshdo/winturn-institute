'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Bot, 
  TrendingUp, 
  ShieldCheck,
  AlertTriangle,
  Mail,
  MessageSquare,
  TrendingDown,
  Info
} from 'lucide-react';

interface SummaryStats {
  totalActiveFees: number;
  currentMonthCollected: number;
  currentMonthPending: number;
  currentMonthOverdue: number;
  highRiskCount: number;
}

interface HistoricalRecord {
  month: string;
  collected: number;
  payroll: number;
  net: number;
  isForecast?: boolean;
}

interface StudentRiskProfile {
  studentId: string;
  name: string;
  address: string;
  phone: string;
  avgDelayDays: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  hasCurrentOverdue: boolean;
  recommendation: string;
}

export default function AIPortalPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<SummaryStats | null>(null);
  const [revenueHistory, setRevenueHistory] = useState<HistoricalRecord[]>([]);
  const [studentRisk, setStudentRisk] = useState<StudentRiskProfile[]>([]);
  const [riskFilter, setRiskFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');

  useEffect(() => {
    // Auth Check
    const auth = localStorage.getItem('winturn_auth');
    const role = localStorage.getItem('winturn_role');
    if (auth !== 'true' || role !== 'admin') {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/ai');
        const data = await res.json();
        
        setSummary(data.summary);
        
        const history: HistoricalRecord[] = data.historicalRevenue || [];
        const forecast: HistoricalRecord[] = data.forecastedRevenue || [];
        setRevenueHistory([...history, ...forecast]);
        
        setStudentRisk(data.studentRiskProfiles || []);
      } catch (error) {
        console.error('Error fetching AI portal analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: '1rem' }}>
        <div style={{
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          border: '3px solid rgba(99, 102, 241, 0.1)',
          borderTopColor: 'var(--color-primary)',
          animation: 'spin 1s linear infinite'
        }} />
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>AI Engine Training & Calibrating Models...</p>
        <style jsx>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Filter student risk list
  const filteredRisk = studentRisk.filter(s => {
    if (riskFilter === 'All') return true;
    return s.riskLevel === riskFilter;
  });

  // Calculate cumulative projections for Aug-Oct
  const projections = revenueHistory.filter(r => r.isForecast);
  const totalForecastedRevenue = projections.reduce((sum, r) => sum + r.collected, 0);
  const totalForecastedPayroll = projections.reduce((sum, r) => sum + r.payroll, 0);
  const totalForecastedNet = totalForecastedRevenue - totalForecastedPayroll;

  // Chart Constants
  const chartWidth = 720;
  const chartHeight = 250;
  const chartPadding = 45;

  const maxVal = Math.max(...revenueHistory.map(r => Math.max(r.collected, r.payroll))) || 5000;
  const yMax = Math.ceil(maxVal / 500) * 500;

  const getPointsStr = (key: 'collected' | 'payroll') => {
    if (revenueHistory.length === 0) return '';
    const stepX = (chartWidth - chartPadding * 2) / (revenueHistory.length - 1);
    return revenueHistory.map((d, i) => {
      const x = chartPadding + i * stepX;
      const y = chartHeight - chartPadding - ((d[key] / yMax) * (chartHeight - chartPadding * 2));
      return `${x},${y}`;
    }).join(' ');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* AI Portal Summary Header */}
      <div className="glass-card" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.15) 0%, rgba(99, 102, 241, 0.05) 100%)', border: '1px solid rgba(168, 85, 247, 0.25)' }}>
        <div style={{ padding: '0.85rem', borderRadius: '16px', background: 'rgba(168, 85, 247, 0.2)', color: 'var(--color-accent)' }}>
          <Bot size={36} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.25rem' }}>AI Forecast & Analytics Engine</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Empowers Winturn Institute with regression-based cash flow predictions and behavior-profiled student risk indices.
          </p>
        </div>
      </div>

      {/* Grid containing Forecasting on left, Student behavior on right */}
      <div className="responsive-grid-1-2-1">
        
        {/* Left Column: Forecast & Financial Projections */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Main SVG Time-Series Chart */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Quarterly Financial Forecast Projections</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Dashed lines indicate linear regression projections (92% confidence index)</p>
            </div>

            <div style={{ position: 'relative', width: '100%' }}>
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
                {/* Grids */}
                {[0, 0.25, 0.5, 0.75, 1].map((p, i) => {
                  const y = chartPadding + p * (chartHeight - chartPadding * 2);
                  return (
                    <line 
                      key={i} 
                      x1={chartPadding} 
                      y1={y} 
                      x2={chartWidth - chartPadding} 
                      y2={y} 
                      stroke="rgba(255,255,255,0.03)" 
                      strokeWidth={1} 
                    />
                  );
                })}

                {/* Forecast Divider */}
                {(() => {
                  const stepX = (chartWidth - chartPadding * 2) / (revenueHistory.length - 1);
                  const x = chartPadding + 5.5 * stepX;
                  return (
                    <line 
                      x1={x} 
                      y1={chartPadding - 10} 
                      x2={x} 
                      y2={chartHeight - chartPadding + 10} 
                      stroke="var(--color-accent)" 
                      strokeWidth={1.5} 
                      strokeDasharray="5 5" 
                      opacity={0.5}
                    />
                  );
                })()}

                {/* Lines */}
                <polyline
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth={3}
                  points={getPointsStr('collected')}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ filter: 'drop-shadow(0 0 5px rgba(99, 102, 241, 0.4))' }}
                />

                <polyline
                  fill="none"
                  stroke="var(--color-secondary)"
                  strokeWidth={2}
                  points={getPointsStr('payroll')}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="2 2"
                  opacity={0.6}
                />

                {/* Dots and Labels */}
                {revenueHistory.map((d, i) => {
                  const stepX = (chartWidth - chartPadding * 2) / (revenueHistory.length - 1);
                  const x = chartPadding + i * stepX;
                  const yRev = chartHeight - chartPadding - ((d.collected / yMax) * (chartHeight - chartPadding * 2));

                  return (
                    <g key={i}>
                      <circle 
                        cx={x} 
                        cy={yRev} 
                        r={d.isForecast ? 5 : 4} 
                        fill={d.isForecast ? 'var(--bg-base)' : 'var(--color-primary)'} 
                        stroke={d.isForecast ? 'var(--color-accent)' : 'var(--color-primary-light)'} 
                        strokeWidth={2.5} 
                      />
                      <text 
                        x={x} 
                        y={chartHeight - 15} 
                        fill={d.isForecast ? 'var(--color-primary-light)' : 'var(--text-secondary)'} 
                        fontSize="9" 
                        textAnchor="middle"
                        fontWeight={d.isForecast ? 'bold' : 500}
                      >
                        {d.month.split('-')[1]}/{d.month.split('-')[0].substring(2)}
                      </text>
                      <text 
                        x={x} 
                        y={yRev - 12} 
                        fill="var(--text-primary)" 
                        fontSize="8.5" 
                        textAnchor="middle" 
                        fontWeight="bold"
                      >
                        RS. {d.collected.toLocaleString()}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Forecasting Breakdown Table */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1rem' }}>Next Quarter P&L Forecast</h3>
            
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Forecast Month</th>
                    <th>Projected Income</th>
                    <th>Est. Payroll Expense</th>
                    <th>Projected Net Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {projections.map((proj) => (
                    <tr key={proj.month}>
                      <td style={{ fontWeight: 800 }}>{proj.month}</td>
                      <td style={{ color: 'var(--color-primary-light)', fontWeight: 700 }}>
                        RS. {proj.collected.toLocaleString()}
                      </td>
                      <td style={{ color: '#fca5a5' }}>
                        -RS. {proj.payroll.toLocaleString()}
                      </td>
                      <td style={{ color: 'var(--color-success)', fontWeight: 800 }}>
                        +RS. {proj.net.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  <tr style={{ background: 'rgba(255,255,255,0.03)', borderTop: '2px solid var(--glass-border)' }}>
                    <td style={{ fontWeight: 800 }}>Total Quarter Forecast</td>
                    <td style={{ color: 'var(--color-primary-light)', fontWeight: 800 }}>
                      RS. {totalForecastedRevenue.toLocaleString()}
                    </td>
                    <td style={{ color: '#fca5a5', fontWeight: 700 }}>
                      -RS. {totalForecastedPayroll.toLocaleString()}
                    </td>
                    <td style={{ color: 'var(--color-success)', fontWeight: 900 }}>
                      +RS. {totalForecastedNet.toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.85rem', borderRadius: '10px', marginTop: '1rem', border: '1px solid var(--glass-border)', fontSize: '0.75rem' }}>
              <Info size={16} style={{ color: 'var(--color-primary-light)', flexShrink: 0, marginTop: '1px' }} />
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                <strong>Forecast Methodology:</strong> Predictions utilize simple linear trend forecasting modeling student subscription capacities, adjusted with a 3% dropout factor and typical delay variances based on historical payment times.
              </p>
            </div>
          </div>

        </div>

        {/* Right Column: Student Payment Behaviors */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Risk stats summary */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem' }}>Payment Behavior Risk Index</h3>
            
            {/* Filter buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
              {(['All', 'High', 'Medium', 'Low'] as const).map((lvl) => {
                const count = studentRisk.filter(s => lvl === 'All' ? true : s.riskLevel === lvl).length;
                return (
                  <button
                    key={lvl}
                    className={`btn ${riskFilter === lvl ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ 
                      padding: '0.35rem 0.75rem', 
                      borderRadius: '8px', 
                      fontSize: '0.7rem',
                      background: riskFilter === lvl ? undefined : 'transparent',
                      border: riskFilter === lvl ? undefined : '1px solid var(--glass-border)'
                    }}
                    onClick={() => setRiskFilter(lvl)}
                  >
                    {lvl} ({count})
                  </button>
                );
              })}
            </div>

            {/* List of profiled student delays */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '550px', overflowY: 'auto', paddingRight: '0.25rem' }}>
              {filteredRisk.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', padding: '2rem' }}>
                  No students in this risk category.
                </p>
              ) : (
                filteredRisk.map((student) => {
                  let badgeClass = 'badge-paid';
                  if (student.riskLevel === 'High') badgeClass = 'badge-overdue';
                  else if (student.riskLevel === 'Medium') badgeClass = 'badge-pending';
                  
                  return (
                    <div 
                      key={student.studentId}
                      style={{
                        padding: '1rem',
                        background: 'rgba(255,255,255,0.01)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <strong style={{ fontSize: '0.85rem' }}>{student.name}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Address: {student.address || 'N/A'}</div>
                        </div>
                        <span className={`badge ${badgeClass}`} style={{ fontSize: '0.65rem' }}>
                          {student.riskLevel} Risk
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', borderTop: '1px dashed rgba(255,255,255,0.04)', paddingTop: '0.5rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Average Late Delay:</span>
                        <strong style={{ color: student.avgDelayDays > 5 ? 'var(--color-danger)' : 'var(--text-primary)' }}>
                          {student.avgDelayDays} Days Late
                        </strong>
                      </div>

                      {/* AI Action strategy advice */}
                      <div style={{ 
                        background: student.riskLevel === 'High' ? 'rgba(239, 68, 68, 0.05)' : student.riskLevel === 'Medium' ? 'rgba(245, 158, 11, 0.05)' : 'rgba(16, 185, 129, 0.05)',
                        border: '1px solid',
                        borderColor: student.riskLevel === 'High' ? 'rgba(239, 68, 68, 0.15)' : student.riskLevel === 'Medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                        padding: '0.6rem 0.75rem',
                        borderRadius: '8px',
                        fontSize: '0.75rem',
                        color: student.riskLevel === 'High' ? '#fca5a5' : student.riskLevel === 'Medium' ? '#fde047' : '#a7f3d0',
                        display: 'flex',
                        gap: '0.5rem',
                        alignItems: 'flex-start'
                      }}>
                        {student.riskLevel === 'High' ? (
                          <MessageSquare size={14} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--color-danger)' }} />
                        ) : (
                          <Mail size={14} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--color-primary-light)' }} />
                        )}
                        <span>{student.recommendation}</span>
                      </div>

                    </div>
                  );
                })
              )}
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
