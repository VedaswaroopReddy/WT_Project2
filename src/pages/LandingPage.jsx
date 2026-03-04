import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import EarthCanvas from '../components/EarthCanvas'

// Mock satellite counter stats
const STATS = [
    { label: 'Active Satellites', value: 8942, suffix: '' },
    { label: 'Debris Objects', value: 36521, suffix: '' },
    { label: 'Collision Alerts', value: 127, suffix: '' },
    { label: 'Maneuvers Saved', value: 4983, suffix: '' },
]

function AnimatedCount({ target, duration = 2000 }) {
    const [count, setCount] = useState(0)
    const ref = useRef(null)
    const hasStarted = useRef(false)

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !hasStarted.current) {
                hasStarted.current = true
                const start = Date.now()
                const tick = () => {
                    const elapsed = Date.now() - start
                    const progress = Math.min(elapsed / duration, 1)
                    const ease = 1 - Math.pow(1 - progress, 3)
                    setCount(Math.floor(ease * target))
                    if (progress < 1) requestAnimationFrame(tick)
                }
                requestAnimationFrame(tick)
            }
        }, { threshold: 0.5 })
        if (ref.current) observer.observe(ref.current)
        return () => observer.disconnect()
    }, [target, duration])

    return <span ref={ref}>{count.toLocaleString()}</span>
}

const FEATURES = [
    {
        icon: '🛰️',
        title: 'Real-Time Orbital Tracking',
        desc: 'Monitor 8,000+ satellites and 36,000+ debris objects with live TLE propagation and 3D visualization.',
        color: '#00d4ff',
    },
    {
        icon: '🧠',
        title: 'AI Collision Prediction',
        desc: 'PODCAA algorithm combines Kalman filtering, Monte Carlo simulation, and RL-based maneuver optimization.',
        color: '#7c3aed',
    },
    {
        icon: '🌍',
        title: 'Climate Monitoring',
        desc: 'Satellite-derived deforestation mapping, sea-level anomalies, and atmospheric CO₂ trend analysis.',
        color: '#39ff14',
    },
    {
        icon: '🌪️',
        title: 'Disaster Prediction',
        desc: 'AI-powered cyclone tracking, flood risk mapping, and wildfire early warning from multi-spectral imagery.',
        color: '#ff6b35',
    },
    {
        icon: '⚡',
        title: 'Automated Maneuver Planning',
        desc: 'Fuel-optimal avoidance trajectory calculation with solar pressure and atmospheric drag compensation.',
        color: '#ffd700',
    },
    {
        icon: '🔒',
        title: 'Coordinated Space Traffic',
        desc: 'Multi-operator collision prevention coordination with ITU-compliant frequency interference avoidance.',
        color: '#ff3864',
    },
]

const ALERTS = [
    { id: 'ISS-2024-A', risk: 'CRITICAL', sat1: 'ISS (25544)', sat2: 'Debris 1999-025DW', prob: '1:782', time: '04h 22m', color: '#ff3864' },
    { id: 'STK-4821', risk: 'HIGH', sat1: 'Starlink-4821', sat2: 'Cosmos 2142', prob: '1:4200', time: '11h 07m', color: '#ff6b35' },
    { id: 'OT-2023-B', risk: 'MEDIUM', sat1: 'OneWeb-123', sat2: 'Debris 2015-031C', prob: '1:12000', time: '23h 55m', color: '#ffd700' },
]

export default function LandingPage() {
    const [currentAlert, setCurrentAlert] = useState(0)

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentAlert(prev => (prev + 1) % ALERTS.length)
        }, 3500)
        return () => clearInterval(interval)
    }, [])

    return (
        <div style={{ position: 'relative', zIndex: 1 }}>
            {/* ===================== HERO SECTION ===================== */}
            <section style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '100px 1.5rem 2rem',
                position: 'relative',
                overflow: 'hidden',
            }}>
                {/* Grid overlay */}
                <div style={{
                    position: 'absolute', inset: 0,
                    backgroundImage: 'linear-gradient(rgba(0,212,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.04) 1px, transparent 1px)',
                    backgroundSize: '50px 50px',
                    pointerEvents: 'none',
                }}></div>

                {/* Scan line */}
                <div style={{
                    position: 'absolute', left: 0, right: 0,
                    height: '2px',
                    background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.5), transparent)',
                    animation: 'scan 4s linear infinite',
                    pointerEvents: 'none',
                    zIndex: 2,
                }}></div>

                {/* Tag */}
                <div style={{
                    marginBottom: '1.5rem',
                    display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center',
                }}>
                    <span className="tag-pill">🌍 Global Space Sustainability</span>
                    <span className="tag-pill">🛰️ Orbital Defense Network</span>
                    <span className="tag-pill">🧠 AI-Powered</span>
                </div>

                {/* Hero title */}
                <h1 style={{
                    fontFamily: 'Orbitron, monospace',
                    fontWeight: 900,
                    fontSize: 'clamp(2rem, 5vw, 4.5rem)',
                    textAlign: 'center',
                    lineHeight: 1.1,
                    marginBottom: '1.5rem',
                    maxWidth: '900px',
                }}>
                    <span className="gradient-text">Defending Earth's Orbital Shell</span>
                    <br />
                    <span style={{ color: '#e2e8f0', fontSize: '0.65em', fontWeight: 700 }}>
                        WITH AI-DRIVEN SPACE SUSTAINABILITY
                    </span>
                </h1>

                <p style={{
                    textAlign: 'center',
                    maxWidth: '680px',
                    color: '#94a3b8',
                    fontSize: '1.1rem',
                    marginBottom: '3rem',
                    lineHeight: 1.7,
                }}>
                    The <strong style={{ color: '#00d4ff' }}>Global Space & Satellite Sustainability Platform</strong> prevents
                    Kessler Syndrome through real-time orbital debris tracking, predictive collision avoidance,
                    and coordinated space traffic management — powered by the <strong style={{ color: '#a855f7' }}>PODCAA algorithm</strong>.
                </p>

                {/* CTA buttons */}
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '4rem' }}>
                    <Link to="/tracker">
                        <button className="btn-primary" style={{ fontSize: '0.9rem', padding: '0.9rem 2.5rem' }}>
                            🛰️ Launch Tracker
                        </button>
                    </Link>
                    <Link to="/collision">
                        <button className="btn-outline" style={{ fontSize: '0.9rem', padding: '0.9rem 2.5rem' }}>
                            🧠 AI Collision Model
                        </button>
                    </Link>
                </div>

                {/* Live alert ticker */}
                <div style={{
                    width: '100%', maxWidth: '700px',
                    background: 'rgba(10, 5, 25, 0.8)',
                    border: `1px solid ${ALERTS[currentAlert].color}44`,
                    borderRadius: '12px',
                    padding: '1rem 1.5rem',
                    display: 'flex', alignItems: 'center', gap: '1rem',
                    transition: 'border-color 0.5s ease',
                }}>
                    <div style={{
                        width: '8px', height: '8px', borderRadius: '50%',
                        background: ALERTS[currentAlert].color,
                        boxShadow: `0 0 10px ${ALERTS[currentAlert].color}`,
                        flexShrink: 0,
                        animation: 'pulse 1.5s ease infinite',
                    }}></div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: '#64748b', letterSpacing: '1px' }}>
                            LIVE COLLISION ALERT
                        </span>
                        <div style={{ color: '#e2e8f0', fontSize: '0.85rem', marginTop: '0.2rem' }}>
                            <strong style={{ color: ALERTS[currentAlert].color }}>
                                [{ALERTS[currentAlert].risk}]
                            </strong>{' '}
                            {ALERTS[currentAlert].sat1}{' '}
                            <span style={{ color: '#64748b' }}>↔</span>{' '}
                            {ALERTS[currentAlert].sat2}
                        </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'Orbitron, monospace' }}>P(collision)</div>
                        <div style={{ color: ALERTS[currentAlert].color, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>
                            {ALERTS[currentAlert].prob}
                        </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'Orbitron, monospace' }}>TCA</div>
                        <div style={{ color: '#ffd700', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>
                            {ALERTS[currentAlert].time}
                        </div>
                    </div>
                </div>
            </section>

            {/* ===================== STATS SECTION ===================== */}
            <section style={{ padding: '4rem 1.5rem' }}>
                <div className="section-container">
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '1.5rem',
                    }}>
                        {STATS.map((stat, i) => (
                            <div key={i} className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
                                <div className="stat-number">
                                    <AnimatedCount target={stat.value} />
                                    {stat.suffix}
                                </div>
                                <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.5rem', fontFamily: 'Orbitron, monospace', letterSpacing: '1px', textTransform: 'uppercase' }}>
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===================== EARTH VISUALIZATION ===================== */}
            <section style={{ padding: '4rem 1.5rem' }}>
                <div className="section-container" style={{ textAlign: 'center' }}>
                    <div className="tag-pill" style={{ marginBottom: '1rem', display: 'inline-block' }}>
                        3D LIVE TRACKER
                    </div>
                    <h2 style={{
                        fontFamily: 'Orbitron, monospace', fontWeight: 800,
                        fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
                        marginBottom: '0.75rem',
                    }}>
                        <span className="neon-text-blue">Real-Time Orbital Shell</span>
                    </h2>
                    <p style={{ color: '#64748b', marginBottom: '2rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
                        Visualizing Earth's orbital environment in real time. Debris fields, active satellite constellations, and risk zones rendered in 3D.
                    </p>
                    <EarthCanvas />
                    <div style={{ marginTop: '1.5rem' }}>
                        <Link to="/tracker">
                            <button className="btn-primary">Open Full Tracker Dashboard →</button>
                        </Link>
                    </div>
                </div>
            </section>

            {/* ===================== FEATURES GRID ===================== */}
            <section style={{ padding: '5rem 1.5rem' }}>
                <div className="section-container">
                    <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                        <div className="tag-pill" style={{ marginBottom: '1rem', display: 'inline-block' }}>PLATFORM CAPABILITIES</div>
                        <h2 style={{
                            fontFamily: 'Orbitron, monospace', fontWeight: 800,
                            fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
                        }}>
                            <span className="gradient-text">Comprehensive Space Intelligence</span>
                        </h2>
                    </div>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                        gap: '1.5rem',
                    }}>
                        {FEATURES.map((f, i) => (
                            <div key={i} className="glass-card" style={{
                                padding: '2rem',
                                borderColor: `${f.color}22`,
                                transition: 'all 0.3s ease',
                                cursor: 'default',
                            }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.borderColor = `${f.color}66`
                                    e.currentTarget.style.transform = 'translateY(-4px)'
                                    e.currentTarget.style.boxShadow = `0 12px 40px ${f.color}22`
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.borderColor = `${f.color}22`
                                    e.currentTarget.style.transform = 'translateY(0)'
                                    e.currentTarget.style.boxShadow = 'none'
                                }}
                            >
                                <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>{f.icon}</div>
                                <h3 style={{
                                    fontFamily: 'Orbitron, monospace', fontWeight: 700,
                                    fontSize: '0.95rem', color: f.color, marginBottom: '0.75rem',
                                    letterSpacing: '0.5px',
                                }}>
                                    {f.title}
                                </h3>
                                <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.7 }}>
                                    {f.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===================== KESSLER SYNDROME WARNING ===================== */}
            <section style={{ padding: '5rem 1.5rem' }}>
                <div className="section-container">
                    <div className="glass-card-danger" style={{
                        padding: '3rem',
                        borderRadius: '20px',
                        display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'center',
                    }}>
                        <div style={{ flex: 1, minWidth: '280px' }}>
                            <div style={{
                                fontFamily: 'Orbitron, monospace', fontSize: '0.7rem',
                                color: '#ff3864', letterSpacing: '2px', marginBottom: '0.75rem',
                            }}>
                                ⚠️ KESSLER SYNDROME RISK
                            </div>
                            <h2 style={{
                                fontFamily: 'Orbitron, monospace', fontWeight: 800,
                                fontSize: 'clamp(1.3rem, 3vw, 2rem)',
                                marginBottom: '1rem', color: '#e2e8f0',
                            }}>
                                Low Earth Orbit is Approaching
                                <span className="neon-text-red"> Critical Density</span>
                            </h2>
                            <p style={{ color: '#94a3b8', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                                NASA estimates an orbital debris cascade becomes <strong style={{ color: '#ff6b35' }}>self-sustaining</strong> above
                                600 km altitude with current debris density. One mega-constellation failure event could
                                trigger an unstoppable chain reaction rendering LEO <strong style={{ color: '#ff3864' }}>permanently unusable</strong> for centuries.
                            </p>
                            <Link to="/about">
                                <button className="btn-danger">Learn About the Threat →</button>
                            </Link>
                        </div>
                        <div style={{
                            flex: '0 0 auto',
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '1rem',
                            minWidth: '260px',
                        }}>
                            {[
                                { label: 'LEO Debris', value: '>27,000', color: '#ff3864' },
                                { label: 'Sub-1cm Objects', value: '~500M', color: '#ff6b35' },
                                { label: 'Annual Growth', value: '+8.4%', color: '#ffd700' },
                                { label: 'Cascade Risk', value: 'ELEVATED', color: '#ff3864' },
                            ].map((item, i) => (
                                <div key={i} style={{
                                    background: 'rgba(255, 56, 100, 0.05)',
                                    border: `1px solid ${item.color}33`,
                                    borderRadius: '12px',
                                    padding: '1.25rem',
                                    textAlign: 'center',
                                }}>
                                    <div style={{
                                        fontFamily: 'Orbitron, monospace', fontWeight: 800,
                                        fontSize: '1.2rem', color: item.color,
                                        textShadow: `0 0 10px ${item.color}88`,
                                    }}>
                                        {item.value}
                                    </div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.25rem', fontFamily: 'Orbitron, monospace', letterSpacing: '0.5px' }}>
                                        {item.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ===================== QUICK LINKS ===================== */}
            <section style={{ padding: '4rem 1.5rem' }}>
                <div className="section-container">
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '1rem',
                    }}>
                        {[
                            { label: '🛰️ Orbital Tracker', path: '/tracker', color: '#00d4ff' },
                            { label: '🧠 AI Collision', path: '/collision', color: '#7c3aed' },
                            { label: '🌍 Climate Monitor', path: '/climate', color: '#39ff14' },
                            { label: '🌪️ Disaster Predict', path: '/disaster', color: '#ff6b35' },
                            { label: '⚙️ Admin Panel', path: '/admin', color: '#ffd700' },
                        ].map((item, i) => (
                            <Link key={i} to={item.path} style={{ textDecoration: 'none' }}>
                                <div style={{
                                    padding: '1.25rem',
                                    background: 'rgba(13, 33, 55, 0.6)',
                                    border: `1px solid ${item.color}22`,
                                    borderRadius: '12px',
                                    textAlign: 'center',
                                    color: item.color,
                                    fontFamily: 'Orbitron, monospace',
                                    fontWeight: 600,
                                    fontSize: '0.8rem',
                                    letterSpacing: '0.5px',
                                    transition: 'all 0.3s ease',
                                    cursor: 'pointer',
                                }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.background = `${item.color}15`
                                        e.currentTarget.style.transform = 'translateY(-3px)'
                                        e.currentTarget.style.boxShadow = `0 8px 25px ${item.color}22`
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.background = 'rgba(13, 33, 55, 0.6)'
                                        e.currentTarget.style.transform = 'translateY(0)'
                                        e.currentTarget.style.boxShadow = 'none'
                                    }}
                                >
                                    {item.label}
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===================== FOOTER ===================== */}
            <footer style={{
                padding: '3rem 1.5rem',
                borderTop: '1px solid rgba(0, 212, 255, 0.1)',
                textAlign: 'center',
                color: '#475569',
                fontSize: '0.8rem',
            }}>
                <div style={{
                    fontFamily: 'Orbitron, monospace',
                    color: '#00d4ff',
                    fontWeight: 700,
                    marginBottom: '0.5rem',
                    letterSpacing: '2px',
                }}>
                    GSSP — GLOBAL SPACE & SATELLITE SUSTAINABILITY PLATFORM
                </div>
                <p>Protecting humanity's access to space through AI-driven orbital defense • PODCAA v3.2.1</p>
                <p style={{ marginTop: '0.5rem' }}>© 2026 GSSP Research Initiative. All rights reserved.</p>
            </footer>
        </div>
    )
}
