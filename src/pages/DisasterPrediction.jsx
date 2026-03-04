import { useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

// Mock disaster events
const EVENTS = [
    {
        id: 'CYC-2026-01', type: 'Cyclone', name: 'Cyclone VEERA', region: 'Bay of Bengal',
        risk: 'EXTREME', windSpeed: 195, pressure: 902, r34: 320,
        lat: 14.5, lon: 87.3, forecastLandfall: '18h', color: '#ff3864',
        category: 'CAT-5', confidence: 94,
    },
    {
        id: 'FLD-2026-07', type: 'Flood', name: 'Yangtze Basin Flood', region: 'Central China',
        risk: 'HIGH', affectedArea: '4800 km²', waterDepth: 3.2,
        lat: 30.5, lon: 114.2, forecastPeak: '48h', color: '#00d4ff',
        category: 'CATASTROPHIC', confidence: 88,
    },
    {
        id: 'WLD-2026-12', type: 'Wildfire', name: 'California Complex Fire', region: 'CA, USA',
        risk: 'HIGH', burnArea: '62,500 ha', frp: 4280,
        lat: 37.8, lon: -120.4, spreadDirection: 'NE @ 35 km/h', color: '#ff6b35',
        category: 'EXTREME', confidence: 91,
    },
    {
        id: 'DRT-2026-03', type: 'Drought', name: 'East Africa Drought', region: 'Horn of Africa',
        risk: 'CRITICAL', spei: -2.8, affectedPop: '24M',
        lat: 6.0, lon: 42.0, onset: 'Ongoing 8 months', color: '#ffd700',
        category: 'SEVERE', confidence: 97,
    },
]

// Cyclone track forecast
const CYCLONE_TRACK = Array.from({ length: 10 }, (_, i) => ({
    time: `T+${i * 6}h`,
    windSpeed: Math.max(80, 195 - i * 15 + (i > 5 ? -10 : 10)),
    pressure: 902 + i * 8,
    uncertainty: i * 40,
}))

// Flood risk map grid (8x8)
const FLOOD_GRID = Array.from({ length: 8 }, (_, row) =>
    Array.from({ length: 8 }, (_, col) => {
        const river = col === 3 || col === 4
        const flood = row >= 2 && row <= 5
        let v = Math.random() * 0.15
        if (river && flood) v = 0.7 + Math.random() * 0.3
        else if (flood) v = 0.3 + Math.random() * 0.3
        return Math.min(1, v)
    })
)

const getFloodColor = (v) => {
    if (v > 0.7) return 'rgba(0, 100, 255, 0.9)'
    if (v > 0.4) return 'rgba(0, 150, 255, 0.65)'
    if (v > 0.15) return 'rgba(100, 200, 255, 0.4)'
    return 'rgba(0, 30, 80, 0.15)'
}

export default function DisasterPrediction() {
    const [selectedEvent, setSelectedEvent] = useState(EVENTS[0])

    return (
        <div style={{ position: 'relative', zIndex: 1, paddingTop: '80px' }}>
            {/* Header */}
            <section style={{ padding: '2rem 1.5rem 1rem' }}>
                <div className="section-container">
                    <div className="tag-pill" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>🌪️ DISASTER INTELLIGENCE</div>
                    <h1 style={{ fontFamily: 'Orbitron, monospace', fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
                        <span style={{ color: '#ff6b35' }}>Disaster Prediction </span>
                        <span style={{ color: '#e2e8f0' }}>& Early Warning</span>
                    </h1>
                    <p style={{ color: '#64748b', marginTop: '0.5rem', fontSize: '0.85rem' }}>
                        AI-powered analysis of satellite thermal, microwave, and optical data for cyclone, flood, wildfire, and drought forecasting
                    </p>
                </div>
            </section>

            {/* Active events */}
            <section style={{ padding: '1rem 1.5rem' }}>
                <div className="section-container">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                        {EVENTS.map((event, i) => (
                            <div
                                key={i}
                                onClick={() => setSelectedEvent(event)}
                                className="glass-card"
                                style={{
                                    padding: '1.25rem', cursor: 'pointer',
                                    borderColor: selectedEvent.id === event.id ? `${event.color}55` : `${event.color}15`,
                                    boxShadow: selectedEvent.id === event.id ? `0 0 20px ${event.color}22` : 'none',
                                    transition: 'all 0.2s',
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                                    <span style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.65rem', color: event.color, letterSpacing: '1px' }}>
                                        {event.type.toUpperCase()}
                                    </span>
                                    <span style={{
                                        padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.65rem',
                                        fontFamily: 'Orbitron, monospace',
                                        background: `${event.color}15`,
                                        border: `1px solid ${event.color}33`,
                                        color: event.color,
                                    }}>{event.risk}</span>
                                </div>
                                <div style={{ fontWeight: 700, color: '#e2e8f0', fontSize: '0.9rem', marginBottom: '0.25rem' }}>{event.name}</div>
                                <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.75rem' }}>{event.region}</div>
                                <div style={{
                                    padding: '0.4rem 0.75rem', borderRadius: '4px', fontSize: '0.72rem',
                                    background: 'rgba(0,0,0,0.3)', fontFamily: 'JetBrains Mono, monospace',
                                    color: '#94a3b8',
                                }}>
                                    {event.id} | {event.category} | AI Confidence: {event.confidence}%
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Detail panel */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        {/* Left: detail + chart */}
                        <div>
                            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem', borderColor: `${selectedEvent.color}22` }}>
                                <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', color: selectedEvent.color, marginBottom: '1rem' }}>
                                    {selectedEvent.type === 'Cyclone' ? '🌀' :
                                        selectedEvent.type === 'Flood' ? '🌊' :
                                            selectedEvent.type === 'Wildfire' ? '🔥' : '☀️'} {selectedEvent.id} — REAL-TIME ANALYSIS
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                    {Object.entries(selectedEvent)
                                        .filter(([k]) => !['id', 'type', 'color', 'risk'].includes(k))
                                        .slice(0, 10)
                                        .map(([key, val]) => (
                                            <div key={key} style={{ padding: '0.6rem', background: 'rgba(0,0,0,0.2)', borderRadius: '6px' }}>
                                                <div style={{ fontSize: '0.6rem', color: '#475569', fontFamily: 'Orbitron, monospace', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                                                    {key.replace(/([A-Z])/g, ' $1').trim()}
                                                </div>
                                                <div style={{ fontSize: '0.8rem', color: '#e2e8f0', fontFamily: 'JetBrains Mono, monospace' }}>
                                                    {String(val)}
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>

                            {/* Cyclone track forecast chart */}
                            {selectedEvent.type === 'Cyclone' && (
                                <div className="glass-card" style={{ padding: '1.5rem', height: '220px' }}>
                                    <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.72rem', color: '#ff3864', marginBottom: '1rem' }}>
                                        🌀 CYCLONE INTENSITY FORECAST (72h)
                                    </div>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={CYCLONE_TRACK}>
                                            <defs>
                                                <linearGradient id="cycGrad" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#ff3864" stopOpacity={0.3} />
                                                    <stop offset="95%" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,56,100,0.07)" />
                                            <XAxis dataKey="time" tick={{ fill: '#475569', fontSize: 9 }} />
                                            <YAxis tick={{ fill: '#475569', fontSize: 9 }} domain={[60, 210]} />
                                            <Tooltip contentStyle={{ background: '#0a1628', border: '1px solid #ff386444', borderRadius: '8px', fontSize: '0.73rem' }} />
                                            <Area type="monotone" dataKey="windSpeed" stroke="#ff3864" strokeWidth={2} fill="url(#cycGrad)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>

                        {/* Right: visual map / grid */}
                        <div>
                            <div className="glass-card" style={{ padding: '1.5rem' }}>
                                <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.72rem', color: '#00d4ff', marginBottom: '1rem' }}>
                                    {selectedEvent.type === 'Flood' ? '🌊 SAR FLOOD INUNDATION MAP' :
                                        selectedEvent.type === 'Cyclone' ? '🌀 CYCLONE TRACK PROBABILITY CONE' :
                                            selectedEvent.type === 'Wildfire' ? '🔥 FIRE RADIATIVE POWER MAP' :
                                                '☀️ DROUGHT SEVERITY INDEX (SPEI-3)'}
                                </div>

                                {selectedEvent.type === 'Flood' ? (
                                    <div>
                                        <div style={{
                                            display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)',
                                            gap: '3px', background: 'rgba(0,0,0,0.4)', borderRadius: '8px', padding: '0.5rem',
                                        }}>
                                            {FLOOD_GRID.flat().map((v, idx) => (
                                                <div key={idx} style={{
                                                    background: getFloodColor(v), aspectRatio: '1', borderRadius: '3px',
                                                }} title={`Depth: ${(v * 5).toFixed(1)}m`}></div>
                                            ))}
                                        </div>
                                        <div style={{ fontSize: '0.7rem', color: '#475569', marginTop: '0.75rem', textAlign: 'center' }}>
                                            Sentinel-1 SAR backscatter analysis — 10m resolution
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{
                                        height: '280px', position: 'relative', overflow: 'hidden',
                                        borderRadius: '8px', background: 'rgba(0,0,0,0.3)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}>
                                        <div style={{ textAlign: 'center', color: '#475569' }}>
                                            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>
                                                {selectedEvent.type === 'Cyclone' ? '🌀' :
                                                    selectedEvent.type === 'Wildfire' ? '🔥' : '☀️'}
                                            </div>
                                            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: selectedEvent.color }}>
                                                {selectedEvent.name}
                                            </div>
                                            <div style={{ fontSize: '0.7rem', color: '#475569', marginTop: '0.5rem' }}>
                                                Geo: {selectedEvent.lat}°N, {selectedEvent.lon > 0 ? `${selectedEvent.lon}°E` : `${-selectedEvent.lon}°W`}
                                            </div>
                                        </div>
                                        {/* Animated ring for cyclone */}
                                        {selectedEvent.type === 'Cyclone' && (
                                            <>
                                                {[60, 90, 120].map((r, i) => (
                                                    <div key={i} style={{
                                                        position: 'absolute',
                                                        width: `${r * 2}px`, height: `${r * 2}px`,
                                                        borderRadius: '50%',
                                                        border: `${3 - i}px solid ${selectedEvent.color}${40 - i * 10}`,
                                                        animation: `spin-glow ${2 + i}s linear infinite`,
                                                    }}></div>
                                                ))}
                                            </>
                                        )}
                                    </div>
                                )}

                                {/* AI Summary */}
                                <div style={{
                                    marginTop: '1rem', padding: '1rem',
                                    background: 'rgba(0,0,0,0.3)', borderRadius: '8px',
                                    borderLeft: `3px solid ${selectedEvent.color}`,
                                }}>
                                    <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.65rem', color: selectedEvent.color, marginBottom: '0.5rem' }}>
                                        🤖 AI FORECAST SUMMARY
                                    </div>
                                    <p style={{ fontSize: '0.78rem', color: '#94a3b8', lineHeight: 1.6 }}>
                                        {selectedEvent.type === 'Cyclone' &&
                                            `VIIRS/MODIS thermal imagery confirms Category 5 intensification. ECMWF ensemble (50 members) shows landfall probability 89% within 18h window. Surge forecast: 4-6m above MSL. Evacuation trigger threshold exceeded.`}
                                        {selectedEvent.type === 'Flood' &&
                                            `Sentinel-1 SAR differential analysis shows 4,800 km² inundation extent (+340 km² in 6h). Hydrological model (GloFAS v3) forecasts peak discharge in 48h. 1.2M residents in 1% annual exceedance probability zone.`}
                                        {selectedEvent.type === 'Wildfire' &&
                                            `VIIRS 375m active fire detection shows 847 hotspots with FRP 4,280 MW. RandomForest fire spread model estimates 95th percentile perimeter expansion of 18km in next 12h under current RAWS wind conditions.`}
                                        {selectedEvent.type === 'Drought' &&
                                            `GRACE-FO terrestrial water storage anomaly: -142 mm vs 2003-2016 baseline. MODIS VCI shows vegetation stress in 78% of monitored pixels. Food Security Phase Classification: IPC Phase 3-4 for 24M population.`}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
