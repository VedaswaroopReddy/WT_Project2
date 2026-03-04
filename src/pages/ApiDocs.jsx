import { useState } from 'react'

const ENDPOINTS = [
    {
        method: 'GET', path: '/api/v1/satellites', tag: 'Satellites',
        desc: 'List all tracked satellite and debris objects with current orbital elements.',
        params: [
            { name: 'type', type: 'string', desc: 'Filter by type: ACTIVE | DEBRIS' },
            { name: 'constellation', type: 'string', desc: 'Filter by constellation (Starlink, OneWeb, GPS)' },
            { name: 'alt_min', type: 'float', desc: 'Minimum altitude filter (km)' },
            { name: 'alt_max', type: 'float', desc: 'Maximum altitude filter (km)' },
            { name: 'limit', type: 'int', desc: 'Max records (default 100, max 1000)' },
        ],
        responseExample: `{
  "count": 36521,
  "data": [
    {
      "norad_id": 25544,
      "name": "ISS (ZARYA)",
      "type": "ACTIVE",
      "altitude_km": 415.3,
      "inclination_deg": 51.64,
      "velocity_km_s": 7.667,
      "period_min": 92.68,
      "risk_score": 0.12,
      "tle_epoch": "2026-03-03T06:42:17Z"
    }
  ]
}`,
        color: '#39ff14',
    },
    {
        method: 'POST', path: '/api/v1/conjunctions/compute', tag: 'Collision',
        desc: 'Run PODCAA conjunction assessment for a given satellite pair over a defined time window.',
        params: [
            { name: 'sat1_id', type: 'int', desc: 'NORAD catalog ID of primary satellite (required)' },
            { name: 'sat2_id', type: 'int', desc: 'NORAD catalog ID of secondary object (required)' },
            { name: 'tca_hours', type: 'float', desc: 'Time window to analyze (hours, default: 72)' },
            { name: 'mc_samples', type: 'int', desc: 'Monte Carlo sample count (default: 10000)' },
            { name: 'f107', type: 'float', desc: 'Solar F10.7 flux override (default: real-time)' },
        ],
        responseExample: `{
  "cdm_id": "CDM-2026-18472",
  "probability": 1.82e-4,
  "miss_distance_km": 0.482,
  "relative_velocity_km_s": 8.34,
  "risk_level": "CRITICAL",
  "tca_time": "2026-03-04T14:22:07Z",
  "kalman_uncertainty_km": 0.12,
  "mc_samples": 10000,
  "maneuver_recommended": true,
  "optimal_maneuver": {
    "type": "IN_TRACK",
    "dv_km_s": 0.082,
    "fuel_cost_kg": 0.34,
    "new_probability": 2.1e-7
  }
}`,
        color: '#ff3864',
    },
    {
        method: 'GET', path: '/api/v1/conjunctions', tag: 'Collision',
        desc: 'Retrieve all active conjunction events above probability threshold.',
        params: [
            { name: 'min_probability', type: 'float', desc: 'Lower probability threshold (default: 1e-6)' },
            { name: 'risk_level', type: 'string', desc: 'Filter: CRITICAL | HIGH | MEDIUM | LOW' },
            { name: 'tca_before', type: 'datetime', desc: 'Limit to events occurring before time (ISO 8601)' },
        ],
        responseExample: `{
  "count": 127,
  "data": [
    {
      "cdm_id": "CDM-2026-18472",
      "sat1": "ISS (25544)",
      "sat2": "Debris 1999-025DW",
      "probability": 1.82e-4,
      "miss_distance_km": 0.482,
      "risk_level": "CRITICAL",
      "tca_time": "2026-03-04T14:22:07Z"
    }
  ]
}`,
        color: '#ff3864',
    },
    {
        method: 'POST', path: '/api/v1/maneuver/plan', tag: 'Maneuver',
        desc: 'Compute fuel-optimal avoidance maneuver using RL-based optimizer.',
        params: [
            { name: 'cdm_id', type: 'string', desc: 'Conjunction Data Message ID (required)' },
            { name: 'fuel_constraint_kg', type: 'float', desc: 'Maximum allowable delta-V fuel (kg)' },
            { name: 'execute', type: 'bool', desc: 'Send maneuver command to operator API (default: false)' },
        ],
        responseExample: `{
  "maneuver_id": "MVR-2026-04821",
  "type": "IN_TRACK",
  "burn_time": "2026-03-04T08:15:00Z",
  "dv_radial": 0.0,
  "dv_intrack": -0.082,
  "dv_crosstrack": 0.0,
  "delta_v_total_ms": 82.0,
  "fuel_cost_kg": 0.34,
  "new_probability": 2.1e-7,
  "rl_score": 94.2,
  "status": "PLANNED"
}`,
        color: '#a855f7',
    },
    {
        method: 'GET', path: '/api/v1/climate/deforestation', tag: 'Climate',
        desc: 'Satellite-derived forest loss detection results from NDVI ML classifier.',
        params: [
            { name: 'region', type: 'geojson', desc: 'GeoJSON polygon AOI' },
            { name: 'year', type: 'int', desc: 'Analysis year (2014–2026, default: latest)' },
            { name: 'resolution', type: 'string', desc: 'Output resolution: 10m | 30m | 100m' },
        ],
        responseExample: `{
  "region": "Amazon Basin",
  "year": 2026,
  "forest_loss_ha": 4920000,
  "trend_pct": 12.1,
  "high_risk_pixels": 84729,
  "co2_equivalent_gt": 2.14,
  "grid": [/* 2D float array */]
}`,
        color: '#39ff14',
    },
    {
        method: 'GET', path: '/api/v1/disaster/events', tag: 'Disaster',
        desc: 'Active disaster event monitoring with AI confidence scores.',
        params: [
            { name: 'type', type: 'string', desc: 'Event type: CYCLONE | FLOOD | WILDFIRE | DROUGHT' },
            { name: 'min_confidence', type: 'float', desc: 'Minimum AI forecast confidence (0–1)' },
        ],
        responseExample: `{
  "count": 4,
  "data": [
    {
      "event_id": "CYC-2026-01",
      "type": "CYCLONE",
      "name": "VEERA",
      "category": "CAT-5",
      "wind_speed_kmh": 195,
      "confidence": 0.94,
      "landfall_probability": 0.89,
      "tca_hours": 18
    }
  ]
}`,
        color: '#ff6b35',
    },
]

const METHOD_COLOR = { GET: '#39ff14', POST: '#ff6b35', DELETE: '#ff3864', PUT: '#ffd700' }

export default function ApiDocs() {
    const [openEndpoint, setOpenEndpoint] = useState(ENDPOINTS[0].path)
    const [activeTag, setActiveTag] = useState('All')
    const tags = ['All', 'Satellites', 'Collision', 'Maneuver', 'Climate', 'Disaster']

    const filtered = activeTag === 'All' ? ENDPOINTS : ENDPOINTS.filter(e => e.tag === activeTag)

    return (
        <div style={{ position: 'relative', zIndex: 1, paddingTop: '80px' }}>
            {/* Header */}
            <section style={{ padding: '2rem 1.5rem 1rem' }}>
                <div className="section-container">
                    <div className="tag-pill" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>📖 REST API</div>
                    <h1 style={{ fontFamily: 'Orbitron, monospace', fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
                        <span className="neon-text-blue">API Documentation</span>
                    </h1>
                    <p style={{ color: '#64748b', marginTop: '0.5rem', fontSize: '0.85rem' }}>
                        Base URL: <code style={{ color: '#00d4ff', fontFamily: 'JetBrains Mono, monospace' }}>https://api.gssp.earth/v1</code>
                        &nbsp;•&nbsp; Auth: <code style={{ color: '#a855f7' }}>Bearer JWT</code>
                        &nbsp;•&nbsp; Rate limit: 1000 req/min (enterprise: unlimited)
                    </p>
                </div>
            </section>

            {/* Auth info */}
            <section style={{ padding: '0 1.5rem 1.5rem' }}>
                <div className="section-container">
                    <div className="terminal-bg" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
                        <div style={{ color: '#475569', fontSize: '0.7rem', fontFamily: 'Orbitron, monospace', marginBottom: '0.75rem' }}>
                            # AUTHENTICATION
                        </div>
                        <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>
                            <span style={{ color: '#39ff14' }}>curl</span>
                            {' '}<span style={{ color: '#ff6b35' }}>-H</span>
                            {' "Authorization: Bearer '}
                            <span style={{ color: '#00d4ff' }}>YOUR_API_KEY</span>
                            {'" \\'}
                        </div>
                        <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginLeft: '1.5rem' }}>
                            {'https://api.gssp.earth/v1/satellites'}
                        </div>
                    </div>

                    {/* Tag filters */}
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                        {tags.map(tag => (
                            <button key={tag} onClick={() => setActiveTag(tag)}
                                style={{
                                    padding: '0.4rem 1rem', borderRadius: '8px', fontSize: '0.75rem',
                                    fontFamily: 'Orbitron, monospace', letterSpacing: '0.5px',
                                    cursor: 'pointer', border: 'none',
                                    background: activeTag === tag ? 'rgba(0,212,255,0.15)' : 'rgba(255,255,255,0.05)',
                                    color: activeTag === tag ? '#00d4ff' : '#475569',
                                    border: activeTag === tag ? '1px solid rgba(0,212,255,0.3)' : '1px solid transparent',
                                }}>
                                {tag}
                            </button>
                        ))}
                    </div>

                    {/* Endpoints */}
                    {filtered.map((ep, i) => (
                        <div key={i} className="glass-card" style={{ marginBottom: '1rem', overflow: 'hidden' }}>
                            {/* Endpoint header */}
                            <div
                                style={{
                                    padding: '1rem 1.5rem',
                                    cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', gap: '1rem',
                                    borderBottom: openEndpoint === ep.path ? '1px solid rgba(0,212,255,0.1)' : 'none',
                                }}
                                onClick={() => setOpenEndpoint(openEndpoint === ep.path ? null : ep.path)}
                            >
                                <span style={{
                                    padding: '0.3rem 0.75rem', borderRadius: '6px', fontSize: '0.7rem',
                                    fontFamily: 'Orbitron, monospace', fontWeight: 700,
                                    color: METHOD_COLOR[ep.method] || '#94a3b8',
                                    background: `${METHOD_COLOR[ep.method]}15`,
                                    border: `1px solid ${METHOD_COLOR[ep.method]}33`,
                                    minWidth: '48px', textAlign: 'center',
                                }}>{ep.method}</span>
                                <code style={{ fontFamily: 'JetBrains Mono, monospace', color: '#e2e8f0', fontSize: '0.85rem', flex: 1 }}>
                                    {ep.path}
                                </code>
                                <span style={{
                                    padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.65rem',
                                    fontFamily: 'Orbitron, monospace',
                                    background: `${ep.color}10`, color: ep.color, border: `1px solid ${ep.color}22`,
                                }}>{ep.tag}</span>
                                <span style={{ color: '#475569', fontSize: '0.8rem' }}>{openEndpoint === ep.path ? '▲' : '▼'}</span>
                            </div>

                            {/* Expanded details */}
                            {openEndpoint === ep.path && (
                                <div style={{ padding: '1.5rem' }}>
                                    <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>{ep.desc}</p>

                                    <h4 style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: '#64748b', marginBottom: '0.75rem', letterSpacing: '1px' }}>
                                        PARAMETERS
                                    </h4>
                                    <div style={{ marginBottom: '1.5rem' }}>
                                        {ep.params.map((p, pi) => (
                                            <div key={pi} style={{ display: 'flex', gap: '1.5rem', padding: '0.6rem 0', borderBottom: '1px solid rgba(0,212,255,0.05)', flexWrap: 'wrap' }}>
                                                <code style={{ fontFamily: 'JetBrains Mono, monospace', color: '#00d4ff', fontSize: '0.78rem', minWidth: '140px' }}>{p.name}</code>
                                                <span style={{ color: '#a855f7', fontSize: '0.75rem', fontFamily: 'JetBrains Mono, monospace', minWidth: '60px' }}>{p.type}</span>
                                                <span style={{ color: '#64748b', fontSize: '0.78rem', flex: 1 }}>{p.desc}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <h4 style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: '#64748b', marginBottom: '0.75rem', letterSpacing: '1px' }}>
                                        RESPONSE EXAMPLE
                                    </h4>
                                    <div className="terminal-bg" style={{ padding: '1rem', overflowX: 'auto' }}>
                                        <pre style={{ color: '#94a3b8', fontSize: '0.75rem', margin: 0, lineHeight: 1.6 }}>
                                            {ep.responseExample}
                                        </pre>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </section>
        </div>
    )
}
