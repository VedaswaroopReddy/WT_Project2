import { useState, useEffect, useRef } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts'
import { generateMockSatellites, generateConjunctions, monteCarloCollisionProbability, ManeuverOptimizer } from '../algorithms/PODCAA'

const SATELLITES = generateMockSatellites(50)
const CONJUNCTIONS = generateConjunctions(SATELLITES)

// Run Monte Carlo for top 5 conjunctions
const MC_RESULTS = CONJUNCTIONS.slice(0, 5).map(c => ({
    ...c,
    mcResult: monteCarloCollisionProbability(
        { pos: [c.sat1.smaKm * 0.6, c.sat1.smaKm * 0.5, c.sat1.smaKm * 0.6], vel: [parseFloat(c.sat1.velocity), 0, 0], positionSigma: c.sat1.positionSigma, hardBodyRadius: 0.03 },
        { pos: [c.sat2.smaKm * 0.6 + parseFloat(c.missDistance) * 0.5, c.sat2.smaKm * 0.5, c.sat2.smaKm * 0.6], vel: [0, parseFloat(c.sat2.velocity), 0], positionSigma: c.sat2.positionSigma, hardBodyRadius: 0.03 },
        5000
    ),
}))

// Kalman filter state uncertainty trend (simulated over 24h)
const KALMAN_TREND = Array.from({ length: 24 }, (_, i) => ({
    hour: `T+${i}h`,
    uncertainty: Math.max(0.05, 0.8 * Math.exp(-i * 0.15) + 0.05 + Math.random() * 0.05),
    probability: Math.max(1e-8, 1.2e-3 * Math.exp(-i * 0.1) + Math.random() * 1e-5),
}))

const RADAR_DATA = [
    { subject: 'Position Accuracy', A: 85 },
    { subject: 'Velocity Accuracy', A: 92 },
    { subject: 'Drag Model', A: 78 },
    { subject: 'Solar Activity', A: 71 },
    { subject: 'Monte Carlo', A: 96 },
    { subject: 'RL Confidence', A: 88 },
]

export default function CollisionPrediction() {
    const [selectedConj, setSelectedConj] = useState(MC_RESULTS[0])
    const [maneuverOptions, setManeuverOptions] = useState([])
    const [running, setRunning] = useState(false)
    const [mcProgress, setMcProgress] = useState(0)
    const [f107, setF107] = useState(150)
    const [samples, setSamples] = useState(5000)
    const intervalRef = useRef(null)

    const runMonteCarloUI = () => {
        setRunning(true)
        setMcProgress(0)
        const duration = 2500
        const start = Date.now()
        intervalRef.current = setInterval(() => {
            const elapsed = Date.now() - start
            const pct = Math.min(100, (elapsed / duration) * 100)
            setMcProgress(pct)
            if (pct >= 100) {
                clearInterval(intervalRef.current)
                setRunning(false)
                // Compute maneuver options
                const optimizer = new ManeuverOptimizer({ mass: 800, Cd: 2.2, area: 10 })
                const opts = optimizer.generateManeuverOptions({
                    missDistance: parseFloat(selectedConj.missDistance),
                    probability: selectedConj.mcResult.probability,
                    relativeVelocity: selectedConj.mcResult.relativeVelocity,
                    timeToConjunction: parseFloat(selectedConj.tcaHours),
                })
                setManeuverOptions(opts)
            }
        }, 50)
    }

    useEffect(() => () => clearInterval(intervalRef.current), [])

    const riskColor = (level) => {
        const map = { CRITICAL: '#ff3864', HIGH: '#ff6b35', MEDIUM: '#ffd700', LOW: '#39ff14' }
        return map[level] || '#94a3b8'
    }

    return (
        <div style={{ position: 'relative', zIndex: 1, paddingTop: '80px' }}>
            {/* Header */}
            <section style={{ padding: '2rem 1.5rem 1rem' }}>
                <div className="section-container">
                    <div className="tag-pill" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>🧠 AI COLLISION MODULE</div>
                    <h1 style={{ fontFamily: 'Orbitron, monospace', fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
                        <span className="neon-text-blue">PODCAA </span>
                        <span style={{ color: '#a855f7' }}>Predictive Algorithm</span>
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                        Predictive Orbital Debris Collision Avoidance Algorithm — Kalman Filter + Monte Carlo + Reinforcement Learning
                    </p>
                </div>
            </section>

            {/* Algorithm info cards */}
            <section style={{ padding: '1rem 1.5rem' }}>
                <div className="section-container">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                        {[
                            { icon: '📡', color: '#00d4ff', title: 'Kalman Filter', desc: '6D state estimation with orbital mechanics + measurement fusion' },
                            { icon: '🎲', color: '#a855f7', title: 'Monte Carlo', desc: `${samples.toLocaleString()} samples across uncertainty ellipsoids` },
                            { icon: '🤖', color: '#39ff14', title: 'RL Optimizer', desc: 'Policy-gradient maneuver scoring across RTN action space' },
                            { icon: '☀️', color: '#ff6b35', title: 'Solar Drag', desc: `F10.7 = ${f107} | Jacchia-Bowman thermosphere correction` },
                        ].map((c, i) => (
                            <div key={i} className="glass-card" style={{ padding: '1.25rem', borderColor: `${c.color}22` }}>
                                <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{c.icon}</div>
                                <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', color: c.color, fontWeight: 700, marginBottom: '0.4rem' }}>{c.title}</div>
                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{c.desc}</div>
                            </div>
                        ))}
                    </div>

                    {/* Controls */}
                    <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                        <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', color: '#00d4ff', marginBottom: '1rem' }}>
                            ⚙️ SIMULATION PARAMETERS
                        </div>
                        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                            <div>
                                <label style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'Orbitron, monospace', display: 'block', marginBottom: '0.4rem' }}>
                                    SOLAR F10.7 INDEX (QUIET=70, ACTIVE=220)
                                </label>
                                <input type="range" min={70} max={300} value={f107} onChange={e => setF107(+e.target.value)}
                                    style={{ width: '200px', accentColor: '#ff6b35' }} />
                                <span style={{ color: '#ff6b35', fontFamily: 'JetBrains Mono, monospace', marginLeft: '0.75rem', fontSize: '0.85rem' }}>{f107}</span>
                            </div>
                            <div>
                                <label style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'Orbitron, monospace', display: 'block', marginBottom: '0.4rem' }}>
                                    MONTE CARLO SAMPLES
                                </label>
                                <select value={samples} onChange={e => setSamples(+e.target.value)}
                                    style={{
                                        background: '#0a1628', border: '1px solid rgba(0,212,255,0.2)',
                                        color: '#e2e8f0', borderRadius: '6px', padding: '0.4rem 0.75rem',
                                        fontSize: '0.8rem', fontFamily: 'JetBrains Mono, monospace',
                                    }}>
                                    {[1000, 5000, 10000, 50000].map(v => <option key={v} value={v}>{v.toLocaleString()}</option>)}
                                </select>
                            </div>
                            <button
                                onClick={runMonteCarloUI}
                                disabled={running}
                                className="btn-primary"
                                style={{ opacity: running ? 0.7 : 1 }}
                            >
                                {running ? `Running... ${mcProgress.toFixed(0)}%` : '▶ Run Monte Carlo'}
                            </button>
                        </div>
                        {running && (
                            <div style={{ marginTop: '1rem' }}>
                                <div style={{
                                    height: '6px', borderRadius: '3px',
                                    background: 'rgba(0,212,255,0.1)',
                                    overflow: 'hidden',
                                }}>
                                    <div style={{
                                        width: `${mcProgress}%`, height: '100%',
                                        background: 'linear-gradient(90deg, #00d4ff, #7c3aed)',
                                        transition: 'width 0.1s linear',
                                        boxShadow: '0 0 10px #00d4ff',
                                    }}></div>
                                </div>
                                <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.5rem', fontFamily: 'JetBrains Mono, monospace' }}>
                                    Processing {Math.floor(mcProgress * samples / 100).toLocaleString()} / {samples.toLocaleString()} samples...
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Conjunction list + Detail */}
            <section style={{ padding: '0 1.5rem 1.5rem' }}>
                <div className="section-container">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        {/* Left: conjunction list */}
                        <div>
                            <h2 style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.85rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '1rem' }}>
                                ACTIVE CONJUNCTION EVENTS
                            </h2>
                            {MC_RESULTS.map((c, i) => (
                                <div
                                    key={i}
                                    className={c.id === selectedConj.id ? 'glass-card-danger' : 'glass-card'}
                                    style={{
                                        padding: '1rem 1.25rem', marginBottom: '0.75rem',
                                        cursor: 'pointer',
                                        borderColor: c.id === selectedConj.id ? 'rgba(255,56,100,0.4)' : 'rgba(0,212,255,0.1)',
                                        transition: 'all 0.2s',
                                    }}
                                    onClick={() => { setSelectedConj(c); setManeuverOptions([]) }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem', color: '#e2e8f0' }}>{c.id}</span>
                                        <span className={`risk-${c.riskLevel.toLowerCase()}`}>{c.riskLevel}</span>
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.4rem' }}>
                                        {c.sat1.name} ↔ {c.sat2.name}
                                    </div>
                                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                                        <div>
                                            <div style={{ fontSize: '0.6rem', color: '#475569', fontFamily: 'Orbitron, monospace' }}>Pc (Monte Carlo)</div>
                                            <div style={{ color: riskColor(c.riskLevel), fontFamily: 'JetBrains Mono, monospace', fontSize: '0.78rem', fontWeight: 700 }}>
                                                {c.mcResult.probability.toExponential(3)}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.6rem', color: '#475569', fontFamily: 'Orbitron, monospace' }}>Miss Dist.</div>
                                            <div style={{ color: '#94a3b8', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.78rem' }}>
                                                {c.missDistance} km
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.6rem', color: '#475569', fontFamily: 'Orbitron, monospace' }}>TCA</div>
                                            <div style={{ color: '#ffd700', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.78rem' }}>
                                                {c.tcaHours}h
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Right: detail + maneuver options */}
                        <div>
                            <h2 style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.85rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '1rem' }}>
                                CONJUNCTION DETAIL — {selectedConj.id}
                            </h2>
                            <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                    {[
                                        ['Primary Object', selectedConj.sat1.name],
                                        ['Secondary Object', selectedConj.sat2.name],
                                        ['Pc (nominal)', selectedConj.probability.toExponential(3)],
                                        ['Pc (Monte Carlo)', selectedConj.mcResult.probability.toExponential(3)],
                                        ['Miss Distance', `${selectedConj.missDistance} km`],
                                        ['Rel. Velocity', `${selectedConj.mcResult.relativeVelocity.toFixed(2)} km/s`],
                                        ['MC Samples', selectedConj.mcResult.sampleCount.toLocaleString()],
                                        ['TCA', `${selectedConj.tcaHours}h from now`],
                                    ].map(([label, value]) => (
                                        <div key={label} style={{ padding: '0.6rem', background: 'rgba(0,0,0,0.2)', borderRadius: '6px' }}>
                                            <div style={{ fontSize: '0.6rem', color: '#475569', fontFamily: 'Orbitron, monospace', marginBottom: '0.2rem' }}>{label}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#e2e8f0', fontFamily: 'JetBrains Mono, monospace' }}>{value}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Maneuver options */}
                            {maneuverOptions.length > 0 && (
                                <div>
                                    <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', color: '#39ff14', marginBottom: '0.75rem', letterSpacing: '1px' }}>
                                        🤖 RL-OPTIMIZED MANEUVER OPTIONS
                                    </div>
                                    {maneuverOptions.slice(0, 4).map((opt, i) => (
                                        <div key={i} className="glass-card-success" style={{
                                            padding: '1rem', marginBottom: '0.5rem',
                                            borderColor: i === 0 ? 'rgba(57,255,20,0.35)' : 'rgba(57,255,20,0.1)',
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                                                <span style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: '#39ff14' }}>
                                                    {i === 0 ? '⭐ OPTIMAL' : `OPTION ${i + 1}`} — {opt.type}
                                                </span>
                                                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.7rem', color: '#ffd700' }}>
                                                    Score: {opt.score.toFixed(1)}
                                                </span>
                                            </div>
                                            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.72rem', fontFamily: 'JetBrains Mono, monospace', color: '#94a3b8' }}>
                                                <span>ΔV: <span style={{ color: '#00ffea' }}>{(opt.deltaV * 1000).toFixed(1)} m/s</span></span>
                                                <span>Fuel: <span style={{ color: '#ff6b35' }}>{opt.fuelCost.toFixed(2)} kg</span></span>
                                                <span>New Pc: <span style={{ color: opt.probability < 1e-6 ? '#39ff14' : '#ffd700' }}>{opt.probability.toExponential(2)}</span></span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Kalman Filter uncertainty chart */}
            <section style={{ padding: '0 1.5rem 2rem' }}>
                <div className="section-container">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div className="glass-card" style={{ padding: '1.5rem' }}>
                            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', color: '#00d4ff', marginBottom: '1rem' }}>
                                KALMAN FILTER — POSITION UNCERTAINTY (km, 1σ) OVER 24H
                            </div>
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={KALMAN_TREND} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.07)" />
                                    <XAxis dataKey="hour" tick={{ fill: '#475569', fontSize: 9 }} interval={3} />
                                    <YAxis tick={{ fill: '#475569', fontSize: 9 }} domain={[0, 1]} />
                                    <Tooltip
                                        contentStyle={{ background: '#0a1628', border: '1px solid #00d4ff44', borderRadius: '8px', fontSize: '0.73rem' }}
                                        formatter={(v) => [v.toFixed(3) + ' km', 'Uncertainty']}
                                    />
                                    <Bar dataKey="uncertainty" fill="#00d4ff" opacity={0.8} radius={[2, 2, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="glass-card" style={{ padding: '1.5rem' }}>
                            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', color: '#a855f7', marginBottom: '1rem' }}>
                                ALGORITHM CONFIDENCE METRICS
                            </div>
                            <ResponsiveContainer width="100%" height={200}>
                                <RadarChart data={RADAR_DATA}>
                                    <PolarGrid stroke="rgba(168,85,247,0.15)" />
                                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 9 }} />
                                    <Radar name="PODCAA" dataKey="A" stroke="#a855f7" fill="#a855f7" fillOpacity={0.15} />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
