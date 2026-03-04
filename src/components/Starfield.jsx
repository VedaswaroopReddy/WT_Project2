import { useEffect, useRef } from 'react'

/**
 * Starfield Component
 * Renders an animated starfield using HTML5 Canvas.
 * Stars twinkle randomly for an authentic deep-space atmosphere.
 */
export default function Starfield() {
    const canvasRef = useRef(null)

    useEffect(() => {
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        let animationId

        const stars = []
        const STAR_COUNT = 280

        const resize = () => {
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight
        }
        resize()
        window.addEventListener('resize', resize)

        // Initialize stars with random positions, sizes, and twinkle phases
        for (let i = 0; i < STAR_COUNT; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                r: Math.random() * 1.5 + 0.3,
                alpha: Math.random(),
                speed: Math.random() * 0.008 + 0.002,
                phase: Math.random() * Math.PI * 2,
                color: Math.random() > 0.8
                    ? `hsl(${200 + Math.random() * 60}, 80%, 90%)`
                    : '#ffffff',
            })
        }

        const draw = (t) => {
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            stars.forEach(s => {
                // Sinusoidal twinkle
                const alpha = 0.4 + 0.6 * Math.abs(Math.sin(t * s.speed + s.phase))
                ctx.beginPath()
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
                ctx.fillStyle = s.color.replace(')', `, ${alpha})`).replace('hsl', 'hsla').replace('#ffffff', `rgba(255,255,255,${alpha})`)
                // Simpler approach
                ctx.globalAlpha = alpha
                ctx.fillStyle = s.color
                ctx.fill()
            })
            ctx.globalAlpha = 1

            // Nebula-like subtle glow patches
            const gradient = ctx.createRadialGradient(
                canvas.width * 0.2, canvas.height * 0.3, 0,
                canvas.width * 0.2, canvas.height * 0.3, 300
            )
            gradient.addColorStop(0, 'rgba(100, 0, 200, 0.04)')
            gradient.addColorStop(1, 'transparent')
            ctx.fillStyle = gradient
            ctx.fillRect(0, 0, canvas.width, canvas.height)

            const gradient2 = ctx.createRadialGradient(
                canvas.width * 0.8, canvas.height * 0.7, 0,
                canvas.width * 0.8, canvas.height * 0.7, 250
            )
            gradient2.addColorStop(0, 'rgba(0, 100, 200, 0.04)')
            gradient2.addColorStop(1, 'transparent')
            ctx.fillStyle = gradient2
            ctx.fillRect(0, 0, canvas.width, canvas.height)

            animationId = requestAnimationFrame(draw)
        }

        animationId = requestAnimationFrame(draw)
        return () => {
            cancelAnimationFrame(animationId)
            window.removeEventListener('resize', resize)
        }
    }, [])

    return (
        <canvas
            ref={canvasRef}
            id="starfield"
            style={{
                position: 'fixed',
                top: 0, left: 0,
                width: '100%', height: '100%',
                pointerEvents: 'none',
                zIndex: 0,
            }}
        />
    )
}
