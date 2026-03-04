import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'

const NAV_LINKS = [
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About' },
    { path: '/tracker', label: 'Orbital Tracker' },
    { path: '/collision', label: 'AI Collision' },
    { path: '/climate', label: 'Climate' },
    { path: '/disaster', label: 'Disaster' },
    { path: '/admin', label: 'Admin' },
    { path: '/api-docs', label: 'API Docs' },
    { path: '/contact', label: 'Contact' },
]

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    const [alertCount, setAlertCount] = useState(3)
    const location = useLocation()

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20)
        window.addEventListener('scroll', onScroll)
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    return (
        <nav style={{
            position: 'fixed', top: 0, left: 0, right: 0,
            zIndex: 1000,
            background: scrolled
                ? 'rgba(2, 8, 23, 0.95)'
                : 'rgba(2, 8, 23, 0.7)',
            backdropFilter: 'blur(20px)',
            borderBottom: scrolled
                ? '1px solid rgba(0, 212, 255, 0.25)'
                : '1px solid rgba(0, 212, 255, 0.1)',
            transition: 'all 0.3s ease',
            padding: '0 1.5rem',
        }}>
            <div style={{
                maxWidth: '1400px', margin: '0 auto',
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between',
                height: '64px',
            }}>
                {/* Logo */}
                <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                        width: '36px', height: '36px',
                        background: 'linear-gradient(135deg, #00d4ff, #7c3aed)',
                        borderRadius: '8px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.2rem',
                        boxShadow: '0 0 15px rgba(0,212,255,0.4)',
                    }}>🛰️</div>
                    <div>
                        <div style={{
                            fontFamily: 'Orbitron, monospace',
                            fontWeight: 800, fontSize: '0.9rem',
                            color: '#00d4ff',
                            textShadow: '0 0 10px #00d4ff88',
                            letterSpacing: '2px',
                        }}>GSSP</div>
                        <div style={{ fontSize: '0.6rem', color: '#64748b', letterSpacing: '1px' }}>
                            ORBITAL DEFENSE NETWORK
                        </div>
                    </div>
                </Link>

                {/* Desktop nav */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                    className="hidden md:flex">
                    {NAV_LINKS.map(link => (
                        <Link
                            key={link.path}
                            to={link.path}
                            style={{
                                textDecoration: 'none',
                                padding: '0.4rem 0.75rem',
                                borderRadius: '6px',
                                fontSize: '0.78rem',
                                fontWeight: 500,
                                letterSpacing: '0.5px',
                                color: location.pathname === link.path ? '#00d4ff' : '#94a3b8',
                                background: location.pathname === link.path
                                    ? 'rgba(0, 212, 255, 0.1)'
                                    : 'transparent',
                                border: location.pathname === link.path
                                    ? '1px solid rgba(0, 212, 255, 0.2)'
                                    : '1px solid transparent',
                                transition: 'all 0.2s ease',
                            }}
                            onMouseEnter={e => {
                                if (location.pathname !== link.path) {
                                    e.target.style.color = '#e2e8f0'
                                    e.target.style.background = 'rgba(255,255,255,0.05)'
                                }
                            }}
                            onMouseLeave={e => {
                                if (location.pathname !== link.path) {
                                    e.target.style.color = '#94a3b8'
                                    e.target.style.background = 'transparent'
                                }
                            }}
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>

                {/* Right side */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {/* Alert badge */}
                    <div style={{ position: 'relative', cursor: 'pointer' }}
                        onClick={() => setAlertCount(0)}>
                        <div style={{
                            width: '36px', height: '36px',
                            border: '1px solid rgba(255,56,100,0.3)',
                            borderRadius: '8px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '1rem',
                            background: 'rgba(255, 56, 100, 0.08)',
                            cursor: 'pointer',
                        }}>🔔</div>
                        {alertCount > 0 && (
                            <div style={{
                                position: 'absolute', top: '-4px', right: '-4px',
                                width: '16px', height: '16px',
                                background: '#ff3864',
                                borderRadius: '50%',
                                fontSize: '0.6rem',
                                fontWeight: 700,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'white',
                                boxShadow: '0 0 8px #ff386488',
                            }}>{alertCount}</div>
                        )}
                    </div>

                    {/* Live status */}
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                        background: 'rgba(57, 255, 20, 0.08)',
                        border: '1px solid rgba(57, 255, 20, 0.25)',
                        borderRadius: '8px',
                        padding: '0.35rem 0.75rem',
                    }}>
                        <div style={{
                            width: '7px', height: '7px',
                            background: '#39ff14',
                            borderRadius: '50%',
                            boxShadow: '0 0 8px #39ff14',
                            animation: 'pulse 2s ease infinite',
                        }}></div>
                        <span style={{
                            fontSize: '0.7rem',
                            fontFamily: 'Orbitron, monospace',
                            color: '#39ff14',
                            letterSpacing: '1px',
                        }}>LIVE</span>
                    </div>

                    {/* Mobile menu button */}
                    <button
                        style={{
                            background: 'none', border: 'none',
                            color: '#94a3b8', cursor: 'pointer',
                            fontSize: '1.2rem',
                            display: 'block',
                        }}
                        className="md:hidden"
                        onClick={() => setMobileOpen(!mobileOpen)}
                    >
                        {mobileOpen ? '✕' : '☰'}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {mobileOpen && (
                <div style={{
                    padding: '1rem',
                    borderTop: '1px solid rgba(0,212,255,0.1)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.25rem',
                }}>
                    {NAV_LINKS.map(link => (
                        <Link
                            key={link.path}
                            to={link.path}
                            onClick={() => setMobileOpen(false)}
                            style={{
                                textDecoration: 'none',
                                padding: '0.7rem 1rem',
                                borderRadius: '8px',
                                fontSize: '0.85rem',
                                fontWeight: 500,
                                color: location.pathname === link.path ? '#00d4ff' : '#94a3b8',
                                background: location.pathname === link.path ? 'rgba(0, 212, 255, 0.1)' : 'transparent',
                            }}
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>
            )}
        </nav>
    )
}
