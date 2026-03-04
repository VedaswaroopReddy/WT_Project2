import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

// Mock system health metrics
const SYSTEM_METRICS = Array.from({ length: 12 }, (_, i) => ({
    time: `${i * 2}:00`,
    apiCalls: 800 + Math.floor(Math.random() * 600),
    latency: 80 + Math.floor(Math.random() * 40),
    conjunctions: 8 + Math.floor(Math.random() * 8),
}))

const OPERATORS = [
    { name: 'SpaceX Starlink', sats: 6248, status: 'NOMINAL', lastSync: '2m ago', alertsOpen: 3 },
    { name: 'OneWeb', sats: 648, status: 'NOMINAL', lastSync: '5m ago', alertsOpen: 1 },
    { name: 'Planet Labs', sats: 220, status: 'WARNING', lastSync: '12m ago', alertsOpen: 7 },
    { name: 'Amazon Kuiper', sats: 584, status: 'NOMINAL', lastSync: '3m ago', alertsOpen: 0 },
    { name: 'ISRO', sats: 51, status: 'NOMINAL', lastSync: '8m ago', alertsOpen: 2 },
    { name: 'ESA', sats: 34, status: 'NOMINAL', lastSync: '1m ago', alertsOpen: 1 },
]

const JOBS = [
    { id: 'JOB-2026-0893', type: 'TLE Ingestion', status: 'RUNNING', progress: 67, started: '3m ago', color: '#00d4ff' },
    { id: 'JOB-2026-0894', type: 'Monte Carlo Batch', status: 'RUNNING', progress: 34, started: '8m ago', color: '#a855f7' },
    { id: 'JOB-2026-0895', type: 'CDM Generation', status: 'QUEUED', progress: 0, started: 'Pending', color: '#ffd700' },
    { id: 'JOB-2026-0892', type: 'Climate ML Inference', status: 'COMPLETED', progress: 100, started: '14m ago', color: '#39ff14' },
    { id: 'JOB-2026-0891', type: 'Debris Propagation', status: 'COMPLETED', progress: 100, started: '22m ago', color: '#39ff14' },
]

export default function AdminPanel() {
    const [activeSection, setActiveSection] = useState('overview')

    const sections = [
        { id: 'overview', label: 'System Overview' },
        { id: 'operators', label: 'Operators' },
        { id: 'jobs', label: 'Job Queue' },
        { id: 'database', label: 'Database' },
    ]

    return (
        <div style={{ position: 'relative', zIndex: 1, paddingTop: '80px' }}>
            {/* Header */}
            <section style={{ padding: '2rem 1.5rem 1rem' }}>
                <div className="section-container">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <div className="tag-pill">⚙️ ADMIN</div>
                        <div style={{
                            padding: '0.25rem 0.75rem', borderRadius: '6px', fontSize: '0.7rem',
                            fontFamily: 'Orbitron, monospace',
                            background: 'rgba(57,255,20,0.1)', border: '1px solid rgba(57,255,20,0.25)',
                            color: '#39ff14',
                        }}>● ALL SYSTEMS NOMINAL</div>
                    </div>
                    <h1 style={{ fontFamily: 'Orbitron, monospace', fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
                        <span className="neon-text-blue">Admin Control Panel</span>
                    </h1>
                </div>
            </section>

            {/* Nav tabs */}
            <section style={{ padding: '0 1.5rem 1rem' }}>
                <div className="section-container">
                    <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid rgba(0,212,255,0.1)', paddingBottom: '0.5rem' }}>
                        {sections.map(s => (
                            <button key={s.id} onClick={() => setActiveSection(s.id)}
                                style={{
                                    padding: '0.5rem 1rem', border: 'none', cursor: 'pointer',
                                    borderRadius: '8px 8px 0 0', fontSize: '0.78rem',
                                    fontFamily: 'Orbitron, monospace', letterSpacing: '0.5px',
                                    background: activeSection === s.id ? 'rgba(0,212,255,0.1)' : 'transparent',
                                    color: activeSection === s.id ? '#00d4ff' : '#475569',
                                    borderBottom: activeSection === s.id ? '2px solid #00d4ff' : '2px solid transparent',
                                }}>
                                {s.label}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            <section style={{ padding: '0 1.5rem 4rem' }}>
                <div className="section-container">

                    {/* Overview */}
                    {activeSection === 'overview' && (
                        <div>
                            {/* System stats */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                                {[
                                    { label: 'API Uptime', value: '99.97%', color: '#39ff14' },
                                    { label: 'Satellites Tracked', value: '36,521', color: '#00d4ff' },
                                    { label: 'CDMs Generated', value: '12,847', color: '#a855f7' },
                                    { label: 'DB Records', value: '4.2M', color: '#ffd700' },
                                    { label: 'Maneuvers Sent', value: '287', color: '#39ff14' },
                                    { label: 'Avg Latency', value: '94ms', color: '#00d4ff' },
                                ].map((s, i) => (
                                    <div key={i} className="glass-card" style={{ padding: '1.25rem', textAlign: 'center', borderColor: `${s.color}22` }}>
                                        <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 800, fontSize: '1.4rem', color: s.color }}>{s.value}</div>
                                        <div style={{ fontSize: '0.65rem', color: '#64748b', marginTop: '0.25rem', fontFamily: 'Orbitron, monospace', letterSpacing: '0.5px' }}>{s.label}</div>
                                    </div>
                                ))}
                            </div>

                            {/* API Traffic chart */}
                            <div className="glass-card" style={{ padding: '1.5rem', height: '240px', marginBottom: '1.5rem' }}>
                                <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', color: '#00d4ff', marginBottom: '1rem' }}>
                                    📊 API CALL VOLUME — LAST 24 HOURS
                                </div>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={SYSTEM_METRICS}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,212,255,0.06)" />
                                        <XAxis dataKey="time" tick={{ fill: '#475569', fontSize: 10 }} />
                                        <YAxis tick={{ fill: '#475569', fontSize: 10 }} />
                                        <Tooltip contentStyle={{ background: '#0a1628', border: '1px solid #00d4ff44', borderRadius: '8px', fontSize: '0.73rem' }} />
                                        <Bar dataKey="apiCalls" fill="#00d4ff" opacity={0.75} radius={[3, 3, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* System checks */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                                {[
                                    { name: 'TLE Ingestor', status: 'RUNNING', uptime: '14d 3h', color: '#39ff14' },
                                    { name: 'SGP4 Propagator', status: 'RUNNING', uptime: '14d 3h', color: '#39ff14' },
                                    { name: 'Monte Carlo Engine', status: 'RUNNING', uptime: '7d 11h', color: '#39ff14' },
                                    { name: 'RL Maneuver Optimizer', status: 'RUNNING', uptime: '7d 11h', color: '#39ff14' },
                                    { name: 'CDM Notifier', status: 'RUNNING', uptime: '14d 3h', color: '#39ff14' },
                                    { name: 'Climate ML Pipeline', status: 'RUNNING', uptime: '3d 8h', color: '#39ff14' },
                                    { name: 'PostgreSQL + PostGIS', status: 'RUNNING', uptime: '30d 0h', color: '#39ff14' },
                                    { name: 'Redis Cache', status: 'RUNNING', uptime: '14d 3h', color: '#39ff14' },
                                ].map((svc, i) => (
                                    <div key={i} className="glass-card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', borderColor: `${svc.color}15` }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: svc.color, boxShadow: `0 0 8px ${svc.color}`, flexShrink: 0 }}></div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: '0.8rem', color: '#e2e8f0', fontWeight: 500 }}>{svc.name}</div>
                                            <div style={{ fontSize: '0.68rem', color: '#475569' }}>Uptime: {svc.uptime}</div>
                                        </div>
                                        <span style={{
                                            padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.65rem',
                                            fontFamily: 'Orbitron, monospace',
                                            background: `${svc.color}15`, color: svc.color, border: `1px solid ${svc.color}33`,
                                        }}>{svc.status}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Operators */}
                    {activeSection === 'operators' && (
                        <div>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid rgba(0,212,255,0.15)' }}>
                                        {['Operator', 'Assets', 'Status', 'Last Sync', 'Open Alerts', 'Actions'].map(h => (
                                            <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontFamily: 'Orbitron, monospace', fontSize: '0.65rem', color: '#475569' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {OPERATORS.map((op, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid rgba(0,212,255,0.05)' }}>
                                            <td style={{ padding: '1rem', color: '#e2e8f0', fontWeight: 600 }}>{op.name}</td>
                                            <td style={{ padding: '1rem', fontFamily: 'JetBrains Mono, monospace', color: '#94a3b8' }}>{op.sats.toLocaleString()}</td>
                                            <td style={{ padding: '1rem' }}>
                                                <span style={{
                                                    padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.65rem',
                                                    fontFamily: 'Orbitron, monospace',
                                                    color: op.status === 'NOMINAL' ? '#39ff14' : '#ffd700',
                                                    background: op.status === 'NOMINAL' ? 'rgba(57,255,20,0.08)' : 'rgba(255,215,0,0.08)',
                                                    border: `1px solid ${op.status === 'NOMINAL' ? 'rgba(57,255,20,0.2)' : 'rgba(255,215,0,0.2)'}`,
                                                }}>{op.status}</span>
                                            </td>
                                            <td style={{ padding: '1rem', fontSize: '0.75rem', color: '#64748b' }}>{op.lastSync}</td>
                                            <td style={{ padding: '1rem', fontFamily: 'JetBrains Mono, monospace', color: op.alertsOpen > 3 ? '#ff3864' : '#94a3b8' }}>
                                                {op.alertsOpen}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <button style={{
                                                    padding: '0.3rem 0.75rem', borderRadius: '6px', fontSize: '0.7rem',
                                                    fontFamily: 'Orbitron, monospace', cursor: 'pointer',
                                                    background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.25)',
                                                    color: '#00d4ff',
                                                }}>Notify</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Job Queue */}
                    {activeSection === 'jobs' && (
                        <div>
                            {JOBS.map((job, i) => (
                                <div key={i} className="glass-card" style={{ padding: '1.25rem', marginBottom: '0.75rem', borderColor: `${job.color}22` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        <div>
                                            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem', color: '#00d4ff', marginBottom: '0.2rem' }}>{job.id}</div>
                                            <div style={{ fontWeight: 600, color: '#e2e8f0' }}>{job.type}</div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'Orbitron, monospace' }}>Started: {job.started}</span>
                                            <span style={{
                                                padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.65rem',
                                                fontFamily: 'Orbitron, monospace',
                                                background: `${job.color}15`, border: `1px solid ${job.color}33`, color: job.color,
                                            }}>{job.status}</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{ flex: 1, height: '6px', borderRadius: '3px', background: 'rgba(255,255,255,0.05)' }}>
                                            <div style={{
                                                width: `${job.progress}%`, height: '100%', borderRadius: '3px',
                                                background: job.color,
                                                boxShadow: job.progress > 0 && job.progress < 100 ? `0 0 8px ${job.color}` : 'none',
                                                transition: 'width 0.3s ease',
                                            }}></div>
                                        </div>
                                        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem', color: job.color }}>{job.progress}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Database */}
                    {activeSection === 'database' && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
                            {[
                                {
                                    table: 'satellites', rows: '36,521', size: '24.8 MB',
                                    fields: ['norad_id BIGINT PK', 'name VARCHAR(64)', 'type VARCHAR(20)', 'altitude_km DECIMAL', 'inclination_deg DECIMAL', 'eccentricity DECIMAL', 'raan_deg DECIMAL', 'updated_at TIMESTAMPTZ'],
                                    indexes: ['idx_satellites_type', 'idx_satellites_altitude', 'idx_satellites_norad'],
                                },
                                {
                                    table: 'conjunctions', rows: '12,847', size: '18.2 MB',
                                    fields: ['cdm_id VARCHAR(32) PK', 'sat1_id BIGINT FK', 'sat2_id BIGINT FK', 'probability DECIMAL', 'miss_distance_km DECIMAL', 'tca_time TIMESTAMPTZ', 'risk_level VARCHAR(16)', 'maneuver_sent BOOLEAN'],
                                    indexes: ['idx_conj_tca', 'idx_conj_probability', 'idx_conj_risk'],
                                },
                                {
                                    table: 'orbital_positions (PostGIS)', rows: '4.2M', size: '1.8 GB',
                                    fields: ['position_id BIGSERIAL PK', 'sat_id BIGINT FK', 'epoch TIMESTAMPTZ', 'pos_eci GEOMETRY(POINTZ)', 'vel_eci DECIMAL[3]', 'pos_sigma_km DECIMAL'],
                                    indexes: ['idx_pos_sat_epoch', 'gist_pos_eci (spatial)', 'idx_pos_epoch'],
                                },
                                {
                                    table: 'climate_observations', rows: '892K', size: '340 MB',
                                    fields: ['obs_id BIGSERIAL PK', 'sensor_type VARCHAR(32)', 'region GEOMETRY(POLYGON)', 'observed_at TIMESTAMPTZ', 'ndvi DECIMAL', 'temperature_k DECIMAL', 'co2_ppm DECIMAL', 'data_source VARCHAR(64)'],
                                    indexes: ['gist_region (spatial)', 'idx_clim_sensor_date'],
                                },
                            ].map((t, i) => (
                                <div key={i} className="glass-card" style={{ padding: '1.5rem' }}>
                                    <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.8rem', color: '#00d4ff', marginBottom: '0.5rem' }}>
                                        📋 {t.table}
                                    </div>
                                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.72rem', color: '#64748b', marginBottom: '1rem' }}>
                                        <span>Rows: <span style={{ color: '#e2e8f0' }}>{t.rows}</span></span>
                                        <span>Size: <span style={{ color: '#e2e8f0' }}>{t.size}</span></span>
                                    </div>
                                    <div className="terminal-bg" style={{ padding: '1rem', marginBottom: '0.75rem', overflow: 'auto' }}>
                                        {t.fields.map((f, fi) => (
                                            <div key={fi} style={{ color: '#94a3b8', fontSize: '0.72rem', marginBottom: '0.2rem' }}>
                                                <span style={{ color: '#00d4ff' }}>{f.split(' ')[0]}</span>
                                                {' '}
                                                <span style={{ color: '#a855f7' }}>{f.split(' ').slice(1).join(' ')}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div style={{ fontSize: '0.68rem', color: '#475569', fontFamily: 'Orbitron, monospace' }}>
                                        INDEXES: {t.indexes.join(' | ')}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    )
}
