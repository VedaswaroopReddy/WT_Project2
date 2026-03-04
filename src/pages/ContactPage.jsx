import { useState } from 'react'

const TEAM = [
    {
        name: 'Dr. Anya Kowalski', role: 'Chief Orbital Mechanics Engineer',
        bio: 'Former ESA/NASA conjunction analysis lead. Author of CDM 2.0 standard.',
        avatar: '👩‍🚀', color: '#00d4ff',
    },
    {
        name: 'Ravi Menon', role: 'Lead AI/ML Architect',
        bio: 'PhD Astrodynamics (MIT). Specializes in RL-based trajectory optimization.',
        avatar: '👨‍💻', color: '#a855f7',
    },
    {
        name: 'Sofia Chen', role: 'Head of Earth Observation',
        bio: 'Remote sensing expert. 12 years at Planet Labs & Copernicus Programme.',
        avatar: '🛰️', color: '#39ff14',
    },
]

export default function ContactPage() {
    const [form, setForm] = useState({ name: '', email: '', org: '', subject: 'API_ACCESS', message: '' })
    const [submitted, setSubmitted] = useState(false)

    const handleSubmit = (e) => {
        e.preventDefault()
        setSubmitted(true)
        setTimeout(() => setSubmitted(false), 4000)
    }

    const inputStyle = {
        width: '100%', padding: '0.75rem 1rem',
        background: 'rgba(0, 5, 20, 0.8)',
        border: '1px solid rgba(0, 212, 255, 0.2)',
        borderRadius: '8px', color: '#e2e8f0',
        fontSize: '0.9rem', outline: 'none',
        fontFamily: 'Inter, sans-serif',
        transition: 'border-color 0.2s',
    }

    return (
        <div style={{ position: 'relative', zIndex: 1, paddingTop: '80px' }}>
            {/* Header */}
            <section style={{ padding: '2rem 1.5rem 1rem', textAlign: 'center' }}>
                <div className="section-container">
                    <div className="tag-pill" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>📬 CONTACT</div>
                    <h1 style={{ fontFamily: 'Orbitron, monospace', fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
                        <span className="gradient-text">Get in Touch</span>
                    </h1>
                    <p style={{ color: '#64748b', marginTop: '0.75rem', maxWidth: '600px', margin: '0.75rem auto 0', fontSize: '1rem', lineHeight: 1.7 }}>
                        Request API access, explore partnership opportunities, or consult with our orbital mechanics team
                        about space traffic management integration.
                    </p>
                </div>
            </section>

            <section style={{ padding: '3rem 1.5rem 5rem' }}>
                <div className="section-container">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
                        {/* Contact form */}
                        <div>
                            <h2 style={{ fontFamily: 'Orbitron, monospace', fontSize: '1rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '1.5rem' }}>
                                SEND A MESSAGE
                            </h2>
                            {submitted ? (
                                <div className="glass-card-success" style={{ padding: '2rem', textAlign: 'center' }}>
                                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
                                    <div style={{ fontFamily: 'Orbitron, monospace', color: '#39ff14', fontWeight: 700, marginBottom: '0.5rem' }}>
                                        MESSAGE TRANSMITTED
                                    </div>
                                    <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                                        Your inquiry has been logged and routed to our mission control team. Expect a response within 24 hours.
                                    </p>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <div>
                                            <label style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'Orbitron, monospace', letterSpacing: '0.5px', display: 'block', marginBottom: '0.4rem' }}>
                                                FULL NAME
                                            </label>
                                            <input
                                                type="text" required style={inputStyle}
                                                placeholder="Dr. Jane Smith"
                                                value={form.name}
                                                onChange={e => setForm({ ...form, name: e.target.value })}
                                                onFocus={e => e.target.style.borderColor = '#00d4ff'}
                                                onBlur={e => e.target.style.borderColor = 'rgba(0,212,255,0.2)'}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'Orbitron, monospace', letterSpacing: '0.5px', display: 'block', marginBottom: '0.4rem' }}>
                                                EMAIL
                                            </label>
                                            <input
                                                type="email" required style={inputStyle}
                                                placeholder="you@agency.org"
                                                value={form.email}
                                                onChange={e => setForm({ ...form, email: e.target.value })}
                                                onFocus={e => e.target.style.borderColor = '#00d4ff'}
                                                onBlur={e => e.target.style.borderColor = 'rgba(0,212,255,0.2)'}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'Orbitron, monospace', letterSpacing: '0.5px', display: 'block', marginBottom: '0.4rem' }}>
                                            ORGANIZATION
                                        </label>
                                        <input
                                            type="text" style={inputStyle}
                                            placeholder="ESA / SpaceX / NASA / University..."
                                            value={form.org}
                                            onChange={e => setForm({ ...form, org: e.target.value })}
                                            onFocus={e => e.target.style.borderColor = '#00d4ff'}
                                            onBlur={e => e.target.style.borderColor = 'rgba(0,212,255,0.2)'}
                                        />
                                    </div>

                                    <div>
                                        <label style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'Orbitron, monospace', letterSpacing: '0.5px', display: 'block', marginBottom: '0.4rem' }}>
                                            INQUIRY TYPE
                                        </label>
                                        <select
                                            style={{ ...inputStyle, cursor: 'pointer' }}
                                            value={form.subject}
                                            onChange={e => setForm({ ...form, subject: e.target.value })}
                                        >
                                            <option value="API_ACCESS">API Access Request</option>
                                            <option value="PARTNERSHIP">Partnership / Integration</option>
                                            <option value="RESEARCH">Research Collaboration</option>
                                            <option value="DEMO">Request a Live Demo</option>
                                            <option value="PATENT">Patent / Technology Licensing</option>
                                            <option value="PRESS">Media / Press Inquiry</option>
                                            <option value="OTHER">Other</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'Orbitron, monospace', letterSpacing: '0.5px', display: 'block', marginBottom: '0.4rem' }}>
                                            MESSAGE
                                        </label>
                                        <textarea
                                            rows={5} required style={{ ...inputStyle, resize: 'vertical' }}
                                            placeholder="Describe your use case, integration requirements, or questions..."
                                            value={form.message}
                                            onChange={e => setForm({ ...form, message: e.target.value })}
                                            onFocus={e => e.target.style.borderColor = '#00d4ff'}
                                            onBlur={e => e.target.style.borderColor = 'rgba(0,212,255,0.2)'}
                                        />
                                    </div>

                                    <button type="submit" className="btn-primary" style={{ width: '100%', fontSize: '0.9rem' }}>
                                        🚀 TRANSMIT MESSAGE
                                    </button>
                                </form>
                            )}
                        </div>

                        {/* Right: Contact info + Team */}
                        <div>
                            {/* Contact details */}
                            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                                <h3 style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.8rem', color: '#00d4ff', marginBottom: '1.25rem' }}>
                                    HEADQUARTERS
                                </h3>
                                {[
                                    { icon: '📍', label: 'Address', value: 'GSSP Research Center, 100 Orbital Drive, Houston, TX 77058' },
                                    { icon: '📧', label: 'Mission Control', value: 'ops@gssp.earth' },
                                    { icon: '📧', label: 'API & Business', value: 'api@gssp.earth' },
                                    { icon: '🌐', label: 'Platform', value: 'https://gssp.earth' },
                                    { icon: '🔒', label: 'Security', value: 'security@gssp.earth' },
                                ].map((item, i) => (
                                    <div key={i} style={{ display: 'flex', gap: '1rem', padding: '0.6rem 0', borderBottom: '1px solid rgba(0,212,255,0.06)' }}>
                                        <span style={{ fontSize: '1rem', flexShrink: 0 }}>{item.icon}</span>
                                        <div>
                                            <div style={{ fontSize: '0.65rem', color: '#475569', fontFamily: 'Orbitron, monospace', letterSpacing: '0.5px' }}>{item.label}</div>
                                            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '0.1rem' }}>{item.value}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Team */}
                            <h3 style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.8rem', color: '#e2e8f0', marginBottom: '1rem' }}>
                                CORE TEAM
                            </h3>
                            {TEAM.map((member, i) => (
                                <div key={i} className="glass-card" style={{
                                    padding: '1rem 1.25rem', marginBottom: '0.75rem', display: 'flex', gap: '1rem', alignItems: 'center',
                                    borderColor: `${member.color}18`,
                                }}>
                                    <div style={{ fontSize: '2rem', flexShrink: 0 }}>{member.avatar}</div>
                                    <div>
                                        <div style={{ fontWeight: 600, color: '#e2e8f0', fontSize: '0.88rem' }}>{member.name}</div>
                                        <div style={{ fontSize: '0.72rem', color: member.color, fontFamily: 'Orbitron, monospace', marginBottom: '0.25rem' }}>{member.role}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{member.bio}</div>
                                    </div>
                                </div>
                            ))}

                            {/* Social / external links */}
                            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                                {['GitHub', 'NASA STI', 'ESA Portal', 'SpaceTrack'].map(link => (
                                    <span key={link} className="tag-pill" style={{ cursor: 'pointer' }}>{link}</span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
