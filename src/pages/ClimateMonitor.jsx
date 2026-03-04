import { useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'

// Generate realistic mock climate data
function genClimateData() {
    return Array.from({ length: 30 }, (_, i) => {
        const year = 1994 + i
        return {
            year: String(year),
            co2: 358 + i * 2.3 + Math.random() * 0.8,
            seaLevel: i * 3.3 + Math.random() * 1.2,
            forestLoss: 9.8 + Math.random() * 6 - (i > 20 ? 2 : 0),   // Mha/yr
            temp: 0.3 + i * 0.02 + Math.random() * 0.05,
        }
    })
}

const CLIMATE_DATA = genClimateData()

// Deforestation heatmap grid (10x10 regional grid, mocked)
const DEFORESTATION_GRID = Array.from({ length: 10 }, (_, row) =>
    Array.from({ length: 10 }, (_, col) => {
        // Higher loss in tropical belt (rows 3-7)
        const tropical = row >= 3 && row <= 7
        const amazon = tropical && col >= 1 && col <= 4
        const borneo = tropical && col >= 6 && col <= 8
        let base = Math.random() * 0.2
        if (amazon) base += 0.5 + Math.random() * 0.5
        if (borneo) base += 0.4 + Math.random() * 0.4
        if (tropical && !amazon && !borneo) base += 0.2 + Math.random() * 0.3
        return Math.min(1, base)
    })
)

const REGIONS = [
    { name: 'Amazon Basin', loss: '4.9M ha/yr', trend: '↑ 12%', color: '#ff3864', co2: '+2.1 Gt' },
    { name: 'Borneo / SE Asia', loss: '2.3M ha/yr', trend: '↑ 7%', color: '#ff6b35', co2: '+0.9 Gt' },
    { name: 'Congo Basin', loss: '1.8M ha/yr', trend: '↑ 18%', color: '#ff3864', co2: '+0.7 Gt' },
    { name: 'Canada Boreal', loss: '0.9M ha/yr', trend: '↓ 3%', color: '#ffd700', co2: '+0.4 Gt' },
    { name: 'Indonesia', loss: '0.8M ha/yr', trend: '↓ 9%', color: '#39ff14', co2: '+0.3 Gt' },
]

const getHeatColor = (v) => {
    const r = Math.round(255 * v)
    const g = Math.round(255 * (1 - v) * 0.5)
    return `rgba(${r}, ${Math.floor(80 * (1 - v))}, ${g}, 0.85)`
}

export default function ClimateMonitor() {
    const [selectedCell, setSelectedCell] = useState(null)
    const [activeTab, setActiveTab] = useState('deforestation')

    return (
        <div style={{ position: 'relative', zIndex: 1, paddingTop: '80px' }}>
            {/* Header */}
            <section style={{ padding: '2rem 1.5rem 1rem' }}>
                <div className="section-container">
                    <div className="tag-pill" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>🌍 CLIMATE INTELLIGENCE</div>
                    <h1 style={{ fontFamily: 'Orbitron, monospace', fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
                        <span className="neon-text-green">Climate & Deforestation </span>
                        <span style={{ color: '#e2e8f0' }}>Monitor</span>
                    </h1>
                    <p style={{ color: '#64748b', marginTop: '0.5rem', fontSize: '0.85rem' }}>
                        Satellite-derived analysis using multi-spectral imagery, NDVI change detection, and AI forest loss classification
                    </p>
                </div>
            </section>

            {/* Key metrics */}
            <section style={{ padding: '1rem 1.5rem' }}>
                <div className="section-container">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                        {[
                            { label: 'CO₂ (2026)', value: '425.8 ppm', sub: '+3.1 ppm/yr', color: '#ff6b35' },
                            { label: 'Sea Level Rise', value: '+10.2 cm', sub: 'Since 1993', color: '#00d4ff' },
                            { label: 'Forest Lost (2025)', value: '9.8 Mha', sub: '≈ Portugal + Switzerland', color: '#ff3864' },
                            { label: 'Global Temp Anomaly', value: '+1.42°C', sub: 'vs 1850-1900 baseline', color: '#ffd700' },
                            { label: 'Ice Mass Loss', value: '-430 Gt/yr', sub: 'Greenland + Antarctica', color: '#a855f7' },
                        ].map((s, i) => (
                            <div key={i} className="glass-card" style={{ padding: '1.25rem', borderColor: `${s.color}22` }}>
                                <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '1.2rem', fontWeight: 800, color: s.color, textShadow: `0 0 10px ${s.color}66` }}>
                                    {s.value}
                                </div>
                                <div style={{ fontSize: '0.65rem', color: '#94a3b8', marginTop: '0.25rem', fontFamily: 'Orbitron, monospace', letterSpacing: '0.5px' }}>
                                    {s.label}
                                </div>
                                <div style={{ fontSize: '0.7rem', color: '#475569', marginTop: '0.15rem' }}>{s.sub}</div>
                            </div>
                        ))}
                    </div>

                    {/* Tabs */}
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        {['deforestation', 'co2', 'sealevel', 'temperature'].map(tab => (
                            <button key={tab} onClick={() => setActiveTab(tab)}
                                style={{
                                    padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.75rem',
                                    fontFamily: 'Orbitron, monospace', letterSpacing: '0.5px',
                                    cursor: 'pointer', border: 'none',
                                    background: activeTab === tab ? 'linear-gradient(135deg, #39ff14, #00d4ff)' : 'rgba(255,255,255,0.05)',
                                    color: activeTab === tab ? '#000' : '#64748b',
                                }}>
                                {tab === 'deforestation' ? '🌳 Forest Loss' :
                                    tab === 'co2' ? '💨 CO₂' :
                                        tab === 'sealevel' ? '🌊 Sea Level' : '🌡️ Temperature'}
                            </button>
                        ))}
                    </div>

                    {/* Deforestation Heatmap */}
                    {activeTab === 'deforestation' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <div className="glass-card" style={{ padding: '1.5rem' }}>
                                <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', color: '#39ff14', marginBottom: '1rem' }}>
                                    🤖 AI FOREST LOSS HEATMAP — 2025 (ML NDVI CLASSIFIER)
                                </div>
                                <div style={{
                                    display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)',
                                    gap: '3px', padding: '0.5rem',
                                    background: 'rgba(0,0,0,0.3)', borderRadius: '8px',
                                }}>
                                    {DEFORESTATION_GRID.flat().map((val, idx) => (
                                        <div
                                            key={idx}
                                            style={{
                                                background: getHeatColor(val),
                                                aspectRatio: '1', borderRadius: '3px',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s',
                                                border: selectedCell === idx ? '2px solid white' : '1px solid transparent',
                                            }}
                                            title={`Loss intensity: ${(val * 100).toFixed(0)}%`}
                                            onClick={() => setSelectedCell(idx)}
                                        ></div>
                                    ))}
                                </div>
                                {/* Legend */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem' }}>
                                    <div style={{ fontSize: '0.65rem', color: '#64748b', fontFamily: 'Orbitron, monospace' }}>LOW</div>
                                    <div style={{
                                        flex: 1, height: '6px', borderRadius: '3px',
                                        background: 'linear-gradient(90deg, rgba(0,120,40,0.8), rgba(255,56,0,0.8))',
                                    }}></div>
                                    <div style={{ fontSize: '0.65rem', color: '#64748b', fontFamily: 'Orbitron, monospace' }}>CRITICAL</div>
                                </div>
                                <div style={{ marginTop: '0.5rem', fontSize: '0.7rem', color: '#475569', textAlign: 'center' }}>
                                    100km² grids. Red = &gt;70% canopy loss. Dark green = intact.
                                </div>
                            </div>

                            {/* Region breakdown */}
                            <div>
                                <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', color: '#39ff14', marginBottom: '1rem' }}>
                                    TOP DEFORESTATION HOTSPOTS
                                </div>
                                {REGIONS.map((r, i) => (
                                    <div key={i} className="glass-card" style={{ padding: '1rem', marginBottom: '0.75rem', borderColor: `${r.color}22` }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                            <span style={{ fontWeight: 600, color: '#e2e8f0', fontSize: '0.85rem' }}>{r.name}</span>
                                            <span style={{ color: r.trend.startsWith('↑') ? '#ff3864' : '#39ff14', fontSize: '0.8rem', fontWeight: 700 }}>
                                                {r.trend}
                                            </span>
                                        </div>
                                        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.75rem' }}>
                                            <div>
                                                <span style={{ color: '#475569' }}>Forest Loss: </span>
                                                <span style={{ color: r.color, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' }}>{r.loss}</span>
                                            </div>
                                            <div>
                                                <span style={{ color: '#475569' }}>CO₂ Release: </span>
                                                <span style={{ color: '#ff6b35', fontFamily: 'JetBrains Mono, monospace' }}>{r.co2}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* CO2 / Sea Level / Temp Charts */}
                    {['co2', 'sealevel', 'temperature'].includes(activeTab) && (
                        <div className="glass-card" style={{ padding: '1.5rem', height: '320px' }}>
                            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', color: activeTab === 'co2' ? '#ff6b35' : activeTab === 'sealevel' ? '#00d4ff' : '#ffd700', marginBottom: '1rem' }}>
                                {activeTab === 'co2' ? '💨 ATMOSPHERIC CO₂ CONCENTRATION (PPM) 1994–2026'
                                    : activeTab === 'sealevel' ? '🌊 GLOBAL MEAN SEA LEVEL RISE (cm) FROM 1993 BASELINE'
                                        : '🌡️ GLOBAL TEMPERATURE ANOMALY (°C) vs 1850–1900 MEAN'}
                            </div>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={CLIMATE_DATA} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                                    <defs>
                                        <linearGradient id="climGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={activeTab === 'co2' ? '#ff6b35' : activeTab === 'sealevel' ? '#00d4ff' : '#ffd700'} stopOpacity={0.3} />
                                            <stop offset="95%" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="year" tick={{ fill: '#475569', fontSize: 10 }} interval={4} />
                                    <YAxis tick={{ fill: '#475569', fontSize: 10 }} />
                                    <Tooltip
                                        contentStyle={{ background: '#0a1628', border: '1px solid rgba(0,212,255,0.2)', borderRadius: '8px', fontSize: '0.75rem' }}
                                        labelStyle={{ color: '#00d4ff' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey={activeTab === 'co2' ? 'co2' : activeTab === 'sealevel' ? 'seaLevel' : 'temp'}
                                        stroke={activeTab === 'co2' ? '#ff6b35' : activeTab === 'sealevel' ? '#00d4ff' : '#ffd700'}
                                        strokeWidth={2}
                                        fill="url(#climGrad)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </section>
        </div>
    )
}
