import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * EarthCanvas Component
 * Renders a 3D Earth with:
 * - Procedural globe texture with ocean/land shading
 * - Orbiting satellite debris particles
 * - Atmospheric glow
 * - Animated orbit rings
 * - Hotspot alert markers
 */
export default function EarthCanvas({ height = '500px', showDebris = true }) {
    const mountRef = useRef(null)

    useEffect(() => {
        const mount = mountRef.current
        if (!mount) return

        const width = mount.clientWidth
        const h = parseInt(height)

        // Scene setup
        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(45, width / h, 0.1, 1000)
        camera.position.set(0, 0, 3.5)

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
        renderer.setSize(width, h)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        renderer.setClearColor(0x000000, 0)
        mount.appendChild(renderer.domElement)

        // === EARTH GEOMETRY ===
        const earthGeo = new THREE.SphereGeometry(1, 64, 64)

        // Procedural Earth texture using canvas
        const texCanvas = document.createElement('canvas')
        texCanvas.width = 1024
        texCanvas.height = 512
        const texCtx = texCanvas.getContext('2d')

        // Ocean gradient
        const oceanGrad = texCtx.createLinearGradient(0, 0, 0, 512)
        oceanGrad.addColorStop(0, '#0a1628')
        oceanGrad.addColorStop(0.5, '#0d2137')
        oceanGrad.addColorStop(1, '#061020')
        texCtx.fillStyle = oceanGrad
        texCtx.fillRect(0, 0, 1024, 512)

        // Landmass blobs (simplified continents)
        const lands = [
            // North America
            { x: 200, y: 150, rx: 110, ry: 90 },
            // South America
            { x: 250, y: 310, rx: 60, ry: 100 },
            // Europe/Africa
            { x: 510, y: 135, rx: 65, ry: 70 },
            { x: 530, y: 290, rx: 75, ry: 120 },
            // Asia
            { x: 660, y: 130, rx: 160, ry: 100 },
            // Australia
            { x: 780, y: 340, rx: 70, ry: 55 },
            // Greenland
            { x: 320, y: 75, rx: 50, ry: 45 },
        ]

        lands.forEach(land => {
            const grad = texCtx.createRadialGradient(land.x, land.y, 0, land.x, land.y, Math.max(land.rx, land.ry))
            grad.addColorStop(0, 'rgba(22, 101, 52, 0.95)')
            grad.addColorStop(0.6, 'rgba(14, 70, 36, 0.85)')
            grad.addColorStop(1, 'transparent')
            texCtx.fillStyle = grad
            texCtx.beginPath()
            texCtx.ellipse(land.x, land.y, land.rx, land.ry, 0, 0, Math.PI * 2)
            texCtx.fill()
        })

            // Ice caps
            ;[{ y: 0, h: 60 }, { y: 452, h: 60 }].forEach(cap => {
                const g = texCtx.createLinearGradient(0, cap.y, 0, cap.y + cap.h)
                g.addColorStop(0, 'rgba(200, 230, 255, 0.9)')
                g.addColorStop(1, 'transparent')
                texCtx.fillStyle = g
                texCtx.fillRect(0, cap.y, 1024, cap.h)
            })

        // City lights (glowing dots)
        const cities = [
            [200, 155], [245, 165], [510, 148], [525, 305], [660, 148],
            [700, 160], [720, 155], [780, 345], [390, 140], [430, 155],
        ]
        cities.forEach(([cx, cy]) => {
            const g = texCtx.createRadialGradient(cx, cy, 0, cx, cy, 12)
            g.addColorStop(0, 'rgba(255, 200, 100, 0.9)')
            g.addColorStop(1, 'transparent')
            texCtx.fillStyle = g
            texCtx.beginPath()
            texCtx.arc(cx, cy, 12, 0, Math.PI * 2)
            texCtx.fill()
        })

        const earthTexture = new THREE.CanvasTexture(texCanvas)

        const earthMat = new THREE.MeshPhongMaterial({
            map: earthTexture,
            specular: new THREE.Color(0x002244),
            shininess: 25,
        })
        const earth = new THREE.Mesh(earthGeo, earthMat)
        scene.add(earth)

        // === ATMOSPHERE GLOW ===
        const atmGeo = new THREE.SphereGeometry(1.08, 64, 64)
        const atmMat = new THREE.MeshPhongMaterial({
            color: 0x003355,
            transparent: true,
            opacity: 0.18,
            side: THREE.FrontSide,
        })
        const atm = new THREE.Mesh(atmGeo, atmMat)
        scene.add(atm)

        // Outer glow ring
        const glowGeo = new THREE.SphereGeometry(1.15, 32, 32)
        const glowMat = new THREE.MeshPhongMaterial({
            color: 0x0066aa,
            transparent: true,
            opacity: 0.07,
            side: THREE.BackSide,
        })
        scene.add(new THREE.Mesh(glowGeo, glowMat))

        // === ORBIT RINGS ===
        const ringColors = [0x00d4ff, 0xff3864, 0xffd700, 0xa855f7]
        const ringTilts = [0.2, 0.6, 1.1, 0.9]
        const ringRadii = [1.6, 2.0, 2.4, 1.8]

        ringColors.forEach((color, i) => {
            const ringGeo = new THREE.TorusGeometry(ringRadii[i], 0.004, 8, 120)
            const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 })
            const ring = new THREE.Mesh(ringGeo, ringMat)
            ring.rotation.x = ringTilts[i]
            ring.rotation.y = i * 0.7
            scene.add(ring)
        })

        // === DEBRIS PARTICLES ===
        if (showDebris) {
            const debrisCount = 600
            const positions = new Float32Array(debrisCount * 3)
            const debrisColors = new Float32Array(debrisCount * 3)

            for (let i = 0; i < debrisCount; i++) {
                // Random orbital shell (altitude 160-2000 km represented as radius 1.2-1.9)
                const altitude = 1.2 + Math.random() * 0.7
                const theta = Math.random() * Math.PI * 2
                const phi = (Math.random() - 0.5) * Math.PI

                positions[i * 3] = altitude * Math.cos(phi) * Math.cos(theta)
                positions[i * 3 + 1] = altitude * Math.sin(phi)
                positions[i * 3 + 2] = altitude * Math.cos(phi) * Math.sin(theta)

                // Color by risk: red = high risk, yellow = medium, green = low
                const risk = Math.random()
                if (risk > 0.9) {
                    debrisColors[i * 3] = 1; debrisColors[i * 3 + 1] = 0.22; debrisColors[i * 3 + 2] = 0.39
                } else if (risk > 0.75) {
                    debrisColors[i * 3] = 1; debrisColors[i * 3 + 1] = 0.42; debrisColors[i * 3 + 2] = 0.21
                } else {
                    debrisColors[i * 3] = 0; debrisColors[i * 3 + 1] = 0.83; debrisColors[i * 3 + 2] = 1
                }
            }

            const debrisGeo = new THREE.BufferGeometry()
            debrisGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
            debrisGeo.setAttribute('color', new THREE.BufferAttribute(debrisColors, 3))
            const debrisMat = new THREE.PointsMaterial({ size: 0.018, vertexColors: true, sizeAttenuation: true })
            scene.add(new THREE.Points(debrisGeo, debrisMat))
        }

        // === LIGHTING ===
        const ambient = new THREE.AmbientLight(0x112233, 1.5)
        scene.add(ambient)
        // Sun-like directional light from the right
        const sun = new THREE.DirectionalLight(0xffffff, 2.5)
        sun.position.set(5, 3, 5)
        scene.add(sun)

        // === MOUSE INTERACTION ===
        let mouseX = 0, mouseY = 0
        const onMouseMove = (e) => {
            const rect = mount.getBoundingClientRect()
            mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2
            mouseY = -((e.clientY - rect.top) / rect.height - 0.5) * 2
        }
        mount.addEventListener('mousemove', onMouseMove)

        // === ANIMATION LOOP ===
        let frameId
        const clock = new THREE.Clock()

        const animate = () => {
            frameId = requestAnimationFrame(animate)
            const t = clock.getElapsedTime()

            // Rotate earth slowly
            earth.rotation.y = t * 0.08
            atm.rotation.y = t * 0.06

            // Subtle camera parallax on mouse
            camera.position.x += (mouseX * 0.3 - camera.position.x) * 0.03
            camera.position.y += (mouseY * 0.3 - camera.position.y) * 0.03
            camera.lookAt(scene.position)

            renderer.render(scene, camera)
        }
        animate()

        // Resize handler
        const handleResize = () => {
            const w = mount.clientWidth
            camera.aspect = w / h
            camera.updateProjectionMatrix()
            renderer.setSize(w, h)
        }
        window.addEventListener('resize', handleResize)

        return () => {
            cancelAnimationFrame(frameId)
            mount.removeEventListener('mousemove', onMouseMove)
            window.removeEventListener('resize', handleResize)
            if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement)
            renderer.dispose()
        }
    }, [height, showDebris])

    return (
        <div
            ref={mountRef}
            style={{
                width: '100%',
                height,
                borderRadius: '20px',
                overflow: 'hidden',
                border: '1px solid rgba(0, 212, 255, 0.2)',
                background: 'transparent',
                cursor: 'grab',
            }}
        />
    )
}
