import { useState, useEffect } from 'react'
import EarthCanvas from '../components/EarthCanvas'
import { generateMockSatellites, generateConjunctions } from '../algorithms/PODCAA'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const SATELLITES = generateMockSatellites(50)
const CONJUNCTIONS = generateConjunctions(SATELLITES)

// Generate altitude distribution data
const ALT_DATA = Array.from({ length: 20 }, (_, i) => {
    const alt = 200 + i * 100
    const count = alt < 600
        ? 800 + Math.random() * 1200
        : alt < 900
            ? 400 + Math.random() * 600
            : 100 + Math.random() * 200
    return { altitude: `${alt}km`, objects: Math.floor(count) }
})

export default function OrbitalTracker() {
    const [selected, setSelected] = useState(null)
    const [filter, setFilter] = useState('ALL')
    const [simMode, setSimMode] = useState(false)
    const [simExploded, setSimExploded] = useState(false)
    const [tick, setTick] = useState(0)

    useEffect(() => {
        const interval = setInterval(() => setTick(t => t + 1), 2000)
        return () => clearInterval(interval)
    }, [])

    const filtered = filter === 'ALL'
        ? SATELLITES
        : SATELLITES.filter(s => s.constellation === filter || s.type === filter)

    const riskColor = (score) => {
        if (score > 0.7) return '#ff3864'
        if (score > 0.5) return '#ff6b35'
        if (score > 0.3) return '#ffd700'
        return '#39ff14'
    }

    return (
        <div style={{ position: 'relative', zIndex: 1, paddingTop: '80px' }}>
            {/* Header */}
            <section style={{ padding: '2rem 1.5rem 1rem' }}>
                <div className="section-container">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                            <div className="tag-pill" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>
                                🛰️ REAL-TIME TRACKER
                            </div>
                            <h1 style={{
                                fontFamily: 'Orbitron, monospace', fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
                            }}>
                                <span className="neon-text-blue">Orbital Debris Dashboard</span>
                            </h1>
                            <p style={{ color: '#64748b', marginTop: '0.5rem', fontSize: '0.85rem' }}>
                                Tracking {SATELLITES.length} objects • Updated every 2s • SGP4 propagated
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                            <button
                                onClick={() => setSimMode(!simMode)}
                                className={simMode ? 'btn-danger' : 'btn-outline'}
                                style={{ fontSize: '0.78rem' }}
                            >
                                {simMode ? '⚠️ SIM ACTIVE' : '🔬 Simulation Mode'}
                            </button>
                            {simMode && (
                                <button
                                    onClick={() => setSimExploded(!simExploded)}
                                    className="btn-danger"
                                    style={{ fontSize: '0.78rem' }}
                                >
                                    💥 {simExploded ? 'Reset Sim' : 'Trigger Debris Event'}
                                </button>
                            )}
                        </div>
                    </div>

                    {simExploded && (
                        <div style={{
                            marginTop: '1rem',
                            background: 'rgba(255, 56, 100, 0.1)',
                            border: '1px solid rgba(255, 56, 100, 0.4)',
                            borderRadius: '12px',
                            padding: '1rem 1.5rem',
                            color: '#ff3864',
                            fontFamily: 'Orbitron, monospace',
                            fontSize: '0.8rem',
                        }}>
                            ⚠️ SIMULATION: Debris cloud event triggered at 550 km LEO.
                            Monte Carlo simulation predicts +487 new conjunction events over 72h.
                            Starlink-4821 constellation at elevated risk. Maneuver planning initiated.
                        </div>
                    )}
                </div>
            </section>

            {/* Globe + Stats */}
            <section style={{ padding: '1rem 1.5rem' }}>
                <div className="section-container">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem' }}>
                        {/* 3D Earth */}
                        <div>
                            <EarthCanvas height="500px" showDebris={true} />
                            <div style={{
                                display: 'flex', gap: '1.5rem', marginTop: '1rem', flexWrap: 'wrap',
                                justifyContent: 'center',
                            }}>
                                {[
                                    { color: '#ff3864', label: 'Critical Risk' },
                                    { color: '#ff6b35', label: 'High Risk' },
                                    { color: '#00d4ff', label: 'Active Satellite' },
                                ].map(l => (
                                    <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: '#64748b' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: l.color, boxShadow: `0 0 6px ${l.color}` }}></div>
                                        {l.label}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right panel: Active alerts + quick stats */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="glass-card-danger" style={{ padding: '1.25rem' }}>
                                <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: '#ff3864', marginBottom: '0.75rem', letterSpacing: '1px' }}>
                                    🚨 ACTIVE CONJUNCTIONS
                                </div>
                                {CONJUNCTIONS.slice(0, 5).map((c, i) => (
                                    <div key={i} style={{
                                        borderBottom: '1px solid rgba(255,56,100,0.1)',
                                        paddingBottom: '0.75rem', marginBottom: '0.75rem',
                                        cursor: 'pointer',
                                    }}
                                        onClick={() => setSelected(c)}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                            <span style={{ fontSize: '0.7rem', fontFamily: 'JetBrains Mono, monospace', color: '#e2e8f0' }}>
                                                {c.id}
                                            </span>
                                            <span className={`risk-${c.riskLevel.toLowerCase()}`}>{c.riskLevel}</span>
                                        </div>
                                        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                                            {c.sat1.name} ↔ {c.sat2.name}
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                                            <span style={{ fontSize: '0.65rem', color: '#ff6b35', fontFamily: 'JetBrains Mono, monospace' }}>
                                                Pc: {c.probability.toExponential(2)}
                                            </span>
                                            <span style={{ fontSize: '0.65rem', color: '#ffd700' }}>
                                                TCA: {c.tcaHours}h
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Quick stats */}
                            <div className="glass-card" style={{ padding: '1.25rem' }}>
                                <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: '#00d4ff', marginBottom: '0.75rem' }}>
                                    📊 ORBIT STATISTICS
                                </div>
                                {[
                                    { label: 'Total Objects', value: SATELLITES.length, color: '#00d4ff' },
                                    { label: 'Active Sats', value: SATELLITES.filter(s => s.type === 'ACTIVE').length, color: '#39ff14' },
                                    { label: 'Debris Items', value: SATELLITES.filter(s => s.type === 'DEBRIS').length, color: '#ff6b35' },
                                    { label: 'Critical Risk', value: SATELLITES.filter(s => s.riskScore > 0.7).length, color: '#ff3864' },
                                    { label: 'Conjunctions', value: CONJUNCTIONS.length, color: '#ffd700' },
                                ].map((s, i) => (
                                    <div key={i} style={{
                                        display: 'flex', justifyContent: 'space-between',
                                        padding: '0.4rem 0',
                                        borderBottom: '1px solid rgba(0,212,255,0.06)',
                                        fontSize: '0.8rem',
                                    }}>
                                        <span style={{ color: '#64748b' }}>{s.label}</span>
                                        <span style={{ color: s.color, fontFamily: 'JetBrains Mono, monospace', fontWeight: 700 }}>
                                            {s.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Altitude distribution chart */}
            <section style={{ padding: '1.5rem 1.5rem' }}>
                <div className="section-container">
                    <h2 style={{
                        fontFamily: 'Orbitron, monospace', fontSize: '1rem', fontWeight: 700,
                        color: '#00d4ff', marginBottom: '1rem',
                    }}>
                        Object Density by Orbital Altitude
                    </h2>
                    <div className="glass-card" style={{ padding: '1.5rem', height: '240px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={ALT_DATA} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.07)" />
                                <XAxis dataKey="altitude" tick={{ fill: '#475569', fontSize: 10 }} interval={2} />
                                <YAxis tick={{ fill: '#475569', fontSize: 10 }} />
                                <Tooltip
                                    contentStyle={{ background: '#0a1628', border: '1px solid #00d4ff44', borderRadius: '8px', fontSize: '0.75rem' }}
                                    labelStyle={{ color: '#00d4ff' }}
                                    itemStyle={{ color: '#e2e8f0' }}
                                />
                                <Line type="monotone" dataKey="objects" stroke="#00d4ff" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </section>

            {/* Satellite list */}
            <section style={{ padding: '1.5rem 1.5rem 4rem' }}>
                <div className="section-container">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <h2 style={{ fontFamily: 'Orbitron, monospace', fontSize: '1rem', fontWeight: 700, color: '#e2e8f0' }}>
                            Satellite Catalog
                        </h2>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            {['ALL', 'Starlink', 'OneWeb', 'GPS', 'ISS', 'DEBRIS'].map(f => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    style={{
                                        padding: '0.3rem 0.75rem',
                                        borderRadius: '6px',
                                        fontSize: '0.7rem',
                                        fontFamily: 'Orbitron, monospace',
                                        letterSpacing: '0.5px',
                                        border: filter === f ? '1px solid #00d4ff' : '1px solid rgba(0,212,255,0.15)',
                                        background: filter === f ? 'rgba(0,212,255,0.15)' : 'transparent',
                                        color: filter === f ? '#00d4ff' : '#64748b',
                                        cursor: 'pointer',
                                    }}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(0,212,255,0.15)' }}>
                                    {['NORAD ID', 'Name', 'Type', 'Alt (km)', 'Incl (°)', 'Vel (km/s)', 'Period (min)', 'Risk Score'].map(h => (
                                        <th key={h} style={{
                                            padding: '0.75rem 1rem', textAlign: 'left',
                                            fontFamily: 'Orbitron, monospace', fontSize: '0.65rem',
                                            color: '#475569', letterSpacing: '0.5px',
                                            fontWeight: 600,
                                        }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((sat, i) => (
                                    <tr
                                        key={sat.id}
                                        onClick={() => setSelected(sat)}
                                        style={{
                                            borderBottom: '1px solid rgba(0,212,255,0.05)',
                                            cursor: 'pointer',
                                            background: selected?.id === sat.id ? 'rgba(0,212,255,0.05)' : 'transparent',
                                            transition: 'background 0.2s',
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.04)'}
                                        onMouseLeave={e => e.currentTarget.style.background = selected?.id === sat.id ? 'rgba(0,212,255,0.05)' : 'transparent'}
                                    >
                                        <td style={{ padding: '0.75rem 1rem', fontFamily: 'JetBrains Mono, monospace', color: '#64748b' }}>{sat.id}</td>
                                        <td style={{ padding: '0.75rem 1rem', color: '#e2e8f0', fontWeight: 500 }}>{sat.name}</td>
                                        <td style={{ padding: '0.75rem 1rem' }}>
                                            <span style={{
                                                padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.65rem',
                                                fontFamily: 'Orbitron, monospace', letterSpacing: '0.5px',
                                                background: sat.type === 'DEBRIS' ? 'rgba(255,56,100,0.1)' : 'rgba(57,255,20,0.1)',
                                                color: sat.type === 'DEBRIS' ? '#ff6b35' : '#39ff14',
                                                border: `1px solid ${sat.type === 'DEBRIS' ? 'rgba(255,107,53,0.3)' : 'rgba(57,255,20,0.2)'}`,
                                            }}>{sat.type}</span>
                                        </td>
                                        <td style={{ padding: '0.75rem 1rem', fontFamily: 'JetBrains Mono, monospace', color: '#94a3b8' }}>{sat.altitude}</td>
                                        <td style={{ padding: '0.75rem 1rem', fontFamily: 'JetBrains Mono, monospace', color: '#94a3b8' }}>{sat.inclination}</td>
                                        <td style={{ padding: '0.75rem 1rem', fontFamily: 'JetBrains Mono, monospace', color: '#94a3b8' }}>{sat.velocity}</td>
                                        <td style={{ padding: '0.75rem 1rem', fontFamily: 'JetBrains Mono, monospace', color: '#94a3b8' }}>{sat.period}</td>
                                        <td style={{ padding: '0.75rem 1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <div style={{
                                                    flex: 1, height: '4px', borderRadius: '2px',
                                                    background: 'rgba(255,255,255,0.05)',
                                                }}>
                                                    <div style={{
                                                        width: `${sat.riskScore * 100}%`, height: '100%',
                                                        borderRadius: '2px',
                                                        background: riskColor(sat.riskScore),
                                                        boxShadow: `0 0 6px ${riskColor(sat.riskScore)}`,
                                                    }}></div>
                                                </div>
                                                <span style={{ color: riskColor(sat.riskScore), fontFamily: 'JetBrains Mono, monospace', fontSize: '0.7rem' }}>
                                                    {(sat.riskScore * 100).toFixed(0)}%
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* Detail panel (modal-like) */}
            {selected && (
                <div style={{
                    position: 'fixed', right: '1.5rem', bottom: '1.5rem',
                    width: '340px', zIndex: 100,
                }}>
                    <div className="glass-card" style={{ padding: '1.5rem', borderColor: 'rgba(0,212,255,0.3)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.8rem', color: '#00d4ff' }}>
                                {selected.id || selected.name}
                            </div>
                            <button
                                onClick={() => setSelected(null)}
                                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '1rem' }}
                            >✕</button>
                        </div>
                        <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, fontSize: '0.9rem', marginBottom: '1rem', color: '#e2e8f0' }}>
                            {selected.name || `CDM ${selected.id}`}
                        </div>
                        {Object.entries(selected).slice(0, 10).map(([k, v]) => (
                            <div key={k} style={{
                                display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0',
                                borderBottom: '1px solid rgba(0,212,255,0.06)', fontSize: '0.75rem',
                            }}>
                                <span style={{ color: '#64748b', textTransform: 'uppercase', fontSize: '0.65rem', fontFamily: 'Orbitron, monospace' }}>{k}</span>
                                <span style={{ color: '#e2e8f0', fontFamily: 'JetBrains Mono, monospace', maxWidth: '180px', textAlign: 'right', wordBreak: 'break-all' }}>
                                    {typeof v === 'object' ? JSON.stringify(v).slice(0, 30) : String(v).slice(0, 30)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

function riskColor(score) {
    if (score > 0.7) return '#ff3864'
    if (score > 0.5) return '#ff6b35'
    if (score > 0.3) return '#ffd700'
    return '#39ff14'
}
