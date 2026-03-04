import { Link } from 'react-router-dom'

const TIMELINE = [
    { year: '1957', event: 'Sputnik 1 — first orbital debris piece (rocket casing)' },
    { year: '1978', event: 'Donald Kessler publishes the "Kessler Syndrome" cascade theory' },
    { year: '1983', event: "Solar Max satellite struck 250+ times by sub-mm debris" },
    { year: '2007', event: "China's ASAT test creates 3,000+ catalogued debris objects" },
    { year: '2009', event: 'Iridium-33 / Cosmos-2251 collision — first accidental satellite collision' },
    { year: '2021', event: 'Russia ASAT test generates 1,500+ trackable fragments in ISS orbit' },
    { year: '2023', event: 'SpaceX, OneWeb mega-constellations: >7,000 active satellites operational' },
    { year: '2026', event: 'GSSP Platform launched — AI-driven planetary orbital defense' },
]

export default function AboutPage() {
    return (
        <div style={{ position: 'relative', zIndex: 1, paddingTop: '80px' }}>
            {/* Header */}
            <section style={{ padding: '4rem 1.5rem 2rem', textAlign: 'center' }}>
                <div className="section-container">
                    <div className="tag-pill" style={{ marginBottom: '1rem', display: 'inline-block' }}>
                        THE PROBLEM
                    </div>
                    <h1 style={{
                        fontFamily: 'Orbitron, monospace', fontWeight: 900,
                        fontSize: 'clamp(2rem, 4vw, 3.5rem)',
                        marginBottom: '1.5rem', lineHeight: 1.1,
                    }}>
                        <span className="gradient-text">The Kessler Syndrome:</span>
                        <br />
                        <span style={{ color: '#e2e8f0' }}>Earth's Greatest Existential Risk</span>
                    </h1>
                    <p style={{ color: '#94a3b8', maxWidth: '700px', margin: '0 auto', fontSize: '1.1rem', lineHeight: 1.7 }}>
                        Named after NASA scientist Donald J. Kessler (1978), this cascade effect describes a scenario in which
                        Low Earth Orbit becomes so densely populated with debris that each collision creates more fragments —
                        eventually making space access permanently impossible for generations.
                    </p>
                </div>
            </section>

            {/* Kessler Explanation */}
            <section style={{ padding: '3rem 1.5rem' }}>
                <div className="section-container">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                        {[
                            {
                                icon: '💥', color: '#ff3864',
                                title: 'The Cascade Mechanism',
                                desc: 'A single collision between large objects in LEO generates thousands of high-velocity fragments. Each fragment can destroy another satellite, generating more debris. Beyond a critical density threshold, no satellite can survive launch into LEO.',
                            },
                            {
                                icon: '🌐', color: '#ff6b35',
                                title: 'Critical Altitude Zones',
                                desc: 'The most densely populated orbital shells are 400–600 km (ISS regime) and 800–1200 km (Sun-synchronous). At 800 km, debris persists for over 200 years due to minimal atmospheric drag. Starlink (550 km) debris decays within 5 years.',
                            },
                            {
                                icon: '📡', color: '#ffd700',
                                title: 'Impact on Civilization',
                                desc: 'GPS navigation, weather forecasting, broadband internet, financial trading, and military communications all depend on space assets. Loss of LEO access would disable critical infrastructure used by 8 billion people globally.',
                            },
                        ].map((item, i) => (
                            <div key={i} className="glass-card" style={{ padding: '2rem', borderColor: `${item.color}22` }}>
                                <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>{item.icon}</div>
                                <h3 style={{
                                    fontFamily: 'Orbitron, monospace', fontSize: '0.9rem',
                                    fontWeight: 700, color: item.color, marginBottom: '0.75rem',
                                }}>{item.title}</h3>
                                <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.7 }}>{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Statistics */}
            <section style={{ padding: '3rem 1.5rem' }}>
                <div className="section-container">
                    <h2 style={{
                        fontFamily: 'Orbitron, monospace', fontWeight: 800,
                        fontSize: '1.5rem', marginBottom: '2rem', textAlign: 'center',
                        color: '#00d4ff', textShadow: '0 0 15px #00d4ff66',
                    }}>Current Orbital Environment</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        {[
                            { label: 'Catalogued Objects', value: '36,521', sub: '>10 cm trackable', color: '#ff3864' },
                            { label: 'Sub-10cm Debris', value: '~500,000', sub: '1-10 cm range', color: '#ff6b35' },
                            { label: 'Sub-1cm Particles', value: '~100M+', sub: 'Hypervelocity risk', color: '#ffd700' },
                            { label: 'ISS Maneuvers', value: '32+', sub: 'Since 1999', color: '#00d4ff' },
                            { label: 'Active Satellites', value: '8,942', sub: 'Jan 2026 count', color: '#39ff14' },
                            { label: 'Avg Debris Velocity', value: '7.8 km/s', sub: 'vs 800 m/s bullet', color: '#a855f7' },
                        ].map((s, i) => (
                            <div key={i} className="glass-card" style={{ padding: '1.5rem', textAlign: 'center', borderColor: `${s.color}22` }}>
                                <div style={{
                                    fontFamily: 'Orbitron, monospace', fontSize: '1.4rem',
                                    fontWeight: 800, color: s.color,
                                    textShadow: `0 0 10px ${s.color}66`,
                                    marginBottom: '0.25rem',
                                }}>{s.value}</div>
                                <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', color: '#e2e8f0', letterSpacing: '1px', marginBottom: '0.25rem' }}>
                                    {s.label}
                                </div>
                                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{s.sub}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Timeline */}
            <section style={{ padding: '3rem 1.5rem' }}>
                <div className="section-container">
                    <h2 style={{
                        fontFamily: 'Orbitron, monospace', fontWeight: 800,
                        fontSize: '1.5rem', marginBottom: '2rem', textAlign: 'center', color: '#e2e8f0',
                    }}>Orbital Debris History Timeline</h2>
                    <div style={{ maxWidth: '800px', margin: '0 auto', position: 'relative' }}>
                        <div style={{
                            position: 'absolute', left: '80px', top: 0, bottom: 0,
                            width: '1px',
                            background: 'linear-gradient(to bottom, transparent, rgba(0,212,255,0.4), transparent)',
                        }}></div>
                        {TIMELINE.map((item, i) => (
                            <div key={i} style={{
                                display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', alignItems: 'flex-start',
                            }}>
                                <div style={{
                                    flexShrink: 0, width: '68px', textAlign: 'right',
                                    fontFamily: 'Orbitron, monospace', fontWeight: 700,
                                    color: '#00d4ff', fontSize: '0.75rem',
                                }}>{item.year}</div>
                                <div style={{
                                    width: '12px', height: '12px', flexShrink: 0,
                                    background: '#00d4ff', borderRadius: '50%',
                                    marginTop: '2px',
                                    boxShadow: '0 0 8px #00d4ff',
                                }}></div>
                                <div style={{ color: '#94a3b8', fontSize: '0.875rem', paddingTop: '0' }}>{item.event}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* GSSP Solution */}
            <section style={{ padding: '3rem 1.5rem 5rem' }}>
                <div className="section-container">
                    <div className="glass-card-success" style={{ padding: '3rem', borderRadius: '20px' }}>
                        <h2 style={{
                            fontFamily: 'Orbitron, monospace', fontWeight: 800,
                            color: '#39ff14', marginBottom: '1.5rem', fontSize: '1.5rem',
                        }}>
                            🚀 The GSSP Solution
                        </h2>
                        <p style={{ color: '#94a3b8', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            The Global Space & Satellite Sustainability Platform takes a <strong style={{ color: '#00ffea' }}>proactive approach</strong> to orbital debris
                            management. Rather than passive collision warning, GSSP's <strong style={{ color: '#39ff14' }}>PODCAA algorithm</strong> continuously
                            propagates all catalogued objects, scores conjunction risks in real time, and when threshold is exceeded,
                            automatically computes and transmits fuel-optimal avoidance maneuvers to satellite operators.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                            <Link to="/tracker"><button className="btn-primary">View Orbital Tracker</button></Link>
                            <Link to="/collision"><button className="btn-outline">AI Collision Module</button></Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
