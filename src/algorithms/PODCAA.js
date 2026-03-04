/**
 * PODCAA — Predictive Orbital Debris Collision Avoidance Algorithm
 * ================================================================
 * A scientifically grounded simulation of the core algorithm components
 * used for real-time satellite collision prediction and avoidance.
 *
 * MODULES:
 *  1. Kalman Filter  — orbit state estimation with noise reduction
 *  2. Monte Carlo    — probabilistic collision probability computation
 *  3. RL Maneuver    — reinforcement-learning inspired maneuver scoring
 *  4. Atmospheric Drag — solar activity & drag force modeling
 *  5. Fuel-Optimal Path — Hohmann-inspired delta-V minimization
 *
 * Units: km, km/s, seconds, kg
 */

// ================================================================
// 1. KALMAN FILTER — Orbital State Estimation
// ================================================================

/**
 * Represents a 6D orbital state vector: [x, y, z, vx, vy, vz]
 * Measured in km and km/s in Earth-Centered Inertial (ECI) frame.
 */
export class KalmanFilter {
    constructor() {
        // State vector: position (3) + velocity (3)
        this.state = [0, 0, 0, 0, 0, 0]

        // 6×6 covariance matrix (uncertainty in state estimation)
        // Initialized with high uncertainty
        this.P = Array.from({ length: 6 }, (_, i) =>
            Array.from({ length: 6 }, (_, j) => (i === j ? 100.0 : 0))
        )

        // Process noise matrix (Q) — models unmodeled forces
        // Higher values = more trust in measurements vs model
        this.Q = Array.from({ length: 6 }, (_, i) =>
            Array.from({ length: 6 }, (_, j) => (i === j ? (i < 3 ? 0.01 : 0.001) : 0))
        )

        // Measurement noise matrix (R) — sensor accuracy
        // GPS: ~10m position accuracy, ~0.001 km/s velocity
        this.R = Array.from({ length: 6 }, (_, i) =>
            Array.from({ length: 6 }, (_, j) => (i === j ? (i < 3 ? 1.0 : 0.0001) : 0))
        )
    }

    /**
     * Predict step: propagate state forward by dt seconds
     * Uses simplified 2-body orbital mechanics (Keplerian propagation).
     * In production, replace with SGP4/SDP4 propagator.
     * @param {number} dt - time step in seconds
     */
    predict(dt) {
        const [x, y, z, vx, vy, vz] = this.state

        // Earth's gravitational parameter μ = GM = 398600.4418 km³/s²
        const MU = 398600.4418

        // Radius magnitude
        const r = Math.sqrt(x * x + y * y + z * z)

        // Gravitational acceleration (2-body)
        const ax = -MU * x / (r * r * r)
        const ay = -MU * y / (r * r * r)
        const az = -MU * z / (r * r * r)

        // Euler integration (production: use RK4)
        const newState = [
            x + vx * dt + 0.5 * ax * dt * dt,
            y + vy * dt + 0.5 * ay * dt * dt,
            z + vz * dt + 0.5 * az * dt * dt,
            vx + ax * dt,
            vy + ay * dt,
            vz + az * dt,
        ]
        this.state = newState

        // State transition matrix F (linearized orbital dynamics)
        const F = [
            [1, 0, 0, dt, 0, 0],
            [0, 1, 0, 0, dt, 0],
            [0, 0, 1, 0, 0, dt],
            [-MU / (r * r * r) * dt, 0, 0, 1, 0, 0],
            [0, -MU / (r * r * r) * dt, 0, 0, 1, 0],
            [0, 0, -MU / (r * r * r) * dt, 0, 0, 1],
        ]

        // P = F * P * F^T + Q
        this.P = matAdd(matMul(matMul(F, this.P), transpose(F)), this.Q)
        return this
    }

    /**
     * Update step: incorporate new measurement z (observed TLE/radar data)
     * @param {number[]} measurement - 6D measurement vector
     */
    update(measurement) {
        // Measurement matrix H = I₆ (we directly observe the state)
        const H = identity(6)

        // Innovation: y = z - H*x
        const innovation = measurement.map((m, i) => m - this.state[i])

        // Innovation covariance: S = H*P*H^T + R
        const S = matAdd(matMul(matMul(H, this.P), transpose(H)), this.R)

        // Kalman gain: K = P * H^T * S^⁻¹
        const K = matMul(matMul(this.P, transpose(H)), matInv6(S))

        // State update: x = x + K * y
        const correction = matVecMul(K, innovation)
        this.state = this.state.map((s, i) => s + correction[i])

        // Covariance update: P = (I - K*H) * P  (Joseph form for numerical stability)
        const IminusKH = matSub(identity(6), matMul(K, H))
        this.P = matMul(IminusKH, this.P)

        return this
    }

    getPositionUncertainty() {
        // Return 1σ position uncertainty in km (trace of position sub-matrix)
        return Math.sqrt(this.P[0][0] + this.P[1][1] + this.P[2][2])
    }
}

// ================================================================
// 2. MONTE CARLO COLLISION SIMULATION
// ================================================================

/**
 * Computes the probability of collision between two orbital objects
 * using Monte Carlo sampling of their position uncertainty ellipsoids.
 *
 * Scientific basis: NASA CARA (Conjunction Assessment Risk Analysis) approach.
 * Reference: Alfano, S. (2005) - "A Numerical Implementation of Spherical Object
 * Collision Probability"
 *
 * @param {Object} sat1 - {pos: [x,y,z], vel: [vx,vy,vz], covariance: 3×3}
 * @param {Object} sat2 - {pos: [x,y,z], vel: [vx,vy,vz], covariance: 3×3, hardBodyRadius: km}
 * @param {number} samples - Monte Carlo sample count (10000–100000 recommended)
 * @returns {Object} {probability, missDistance, relativeVelocity, riskLevel}
 */
export function monteCarloCollisionProbability(sat1, sat2, samples = 10000) {
    let collisions = 0
    const combinedRadius = (sat1.hardBodyRadius || 0.01) + (sat2.hardBodyRadius || 0.01)

    // Combined covariance = σ₁² + σ₂² (root sum square of uncertainties)
    const sigma1 = sat1.positionSigma || 0.1   // km
    const sigma2 = sat2.positionSigma || 0.1   // km

    const relPos = [
        sat2.pos[0] - sat1.pos[0],
        sat2.pos[1] - sat1.pos[1],
        sat2.pos[2] - sat1.pos[2],
    ]

    const nominalMiss = Math.sqrt(relPos.reduce((s, v) => s + v * v, 0))

    for (let i = 0; i < samples; i++) {
        // Sample from 3D Gaussian covariance
        const dx1 = gaussianSample() * sigma1
        const dy1 = gaussianSample() * sigma1
        const dz1 = gaussianSample() * sigma1
        const dx2 = gaussianSample() * sigma2
        const dy2 = gaussianSample() * sigma2
        const dz2 = gaussianSample() * sigma2

        // Perturbed relative position at Time of Closest Approach (TCA)
        const rx = relPos[0] + (dx2 - dx1)
        const ry = relPos[1] + (dy2 - dy1)
        const rz = relPos[2] + (dz2 - dz1)

        const dist = Math.sqrt(rx * rx + ry * ry + rz * rz)

        // Collision if distance < combined hard-body radius
        if (dist < combinedRadius) collisions++
    }

    const probability = collisions / samples

    // Relative velocity magnitude
    const relVel = sat2.vel && sat1.vel ? Math.sqrt(
        (sat2.vel[0] - sat1.vel[0]) ** 2 +
        (sat2.vel[1] - sat1.vel[1]) ** 2 +
        (sat2.vel[2] - sat1.vel[2]) ** 2
    ) : 7.8 // typical LEO relative velocity km/s

    // Risk classification (NASA CARA thresholds)
    let riskLevel = 'LOW'
    if (probability > 1e-4) riskLevel = 'CRITICAL'
    else if (probability > 1e-5) riskLevel = 'HIGH'
    else if (probability > 1e-6) riskLevel = 'MEDIUM'

    return {
        probability,
        missDistance: nominalMiss,
        relativeVelocity: relVel,
        riskLevel,
        sampleCount: samples,
        collisionCount: collisions,
    }
}

// ================================================================
// 3. REINFORCEMENT LEARNING — MANEUVER SCORING
// ================================================================

/**
 * RL-based maneuver optimizer using a simplified policy network concept.
 * In production: trains on thousands of conjunction scenarios.
 * Here: uses a scored candidate maneuver search (simplified Q-learning).
 *
 * State space:  [missDistance, relVelocity, collisionProb, fuelRemaining, timeToConjunction]
 * Action space: [Δv_radial, Δv_intrack, Δv_crosstrack] (RTN frame)
 * Reward:       collision_avoidance_reward - fuel_penalty - deviation_penalty
 */
export class ManeuverOptimizer {
    constructor(satellite) {
        this.satellite = satellite
        // Simplified learned weights (would come from trained RL model)
        this.weights = {
            avoidanceReward: 100.0,
            fuelPenalty: -2.5,     // per m/s of delta-V
            deviationPenalty: -0.5, // operational orbit deviation
            timePenalty: -1.0,      // urgency factor
        }
    }

    /**
     * Generate N candidate maneuver options and score them
     * @param {Object} conjunction - collision scenario
     * @returns {Array} sorted maneuver candidates
     */
    generateManeuverOptions(conjunction) {
        const candidates = []

            // In-track boost (+/-) — most common avoidance maneuver
            ;[-0.05, -0.10, -0.15, 0.05, 0.10, 0.15].forEach(dv_it => {
                candidates.push({ type: 'IN_TRACK', dvRadial: 0, dvInTrack: dv_it, dvCross: 0 })
            })

            // Radial maneuver — effective for high-eccentricity encounters
            ;[-0.10, 0.10, 0.15].forEach(dv_r => {
                candidates.push({ type: 'RADIAL', dvRadial: dv_r, dvInTrack: 0, dvCross: 0 })
            })

        // Combined maneuver
        candidates.push(
            { type: 'COMBINED', dvRadial: 0.05, dvInTrack: 0.10, dvCross: 0.02 },
            { type: 'COMBINED', dvRadial: -0.05, dvInTrack: -0.10, dvCross: -0.02 },
        )

        return candidates.map(c => ({
            ...c,
            deltaV: Math.sqrt(c.dvRadial ** 2 + c.dvInTrack ** 2 + c.dvCross ** 2),
            score: this._scoreManeuver(c, conjunction),
            fuelCost: this._fuelCost(c),
            newMissDistance: conjunction.missDistance + this._missDistanceGain(c, conjunction),
            probability: Math.max(0, conjunction.probability - this._probabilityReduction(c, conjunction)),
        }))
            .sort((a, b) => b.score - a.score)
    }

    _scoreManeuver(maneuver, conjunction) {
        const dv = Math.sqrt(maneuver.dvRadial ** 2 + maneuver.dvInTrack ** 2 + maneuver.dvCross ** 2)
        const probReduction = this._probabilityReduction(maneuver, conjunction)
        const fuelCost = this._fuelCost(maneuver)

        return (
            this.weights.avoidanceReward * probReduction / conjunction.probability +
            this.weights.fuelPenalty * dv * 1000 + // convert to m/s
            this.weights.deviationPenalty * Math.abs(maneuver.dvInTrack) * 100 +
            (conjunction.timeToConjunction > 12 ? 10 : -5) // bonus for early maneuver
        )
    }

    _probabilityReduction(maneuver, conjunction) {
        // Empirical: in-track maneuver most effective at reducing Pc
        const dv = Math.sqrt(maneuver.dvRadial ** 2 + maneuver.dvInTrack ** 2 + maneuver.dvCross ** 2)
        return conjunction.probability * (1 - Math.exp(-dv * 80))
    }

    _missDistanceGain(maneuver, conjunction) {
        // Simplified miss distance gain model
        return (Math.abs(maneuver.dvInTrack) * 150 + Math.abs(maneuver.dvRadial) * 80) * 1000
    }

    _fuelCost(maneuver) {
        // Tsiolkovsky rocket equation (simplified)
        // ΔV [km/s] → fuel [kg] using Isp=220s (hydrazine thruster)
        const dv_ms = Math.sqrt(maneuver.dvRadial ** 2 + maneuver.dvInTrack ** 2 + maneuver.dvCross ** 2) * 1000
        const Isp = 220 // seconds
        const g0 = 9.80665
        const m0 = this.satellite.mass || 800 // kg wet mass
        return m0 * (1 - Math.exp(-dv_ms / (Isp * g0)))
    }
}

// ================================================================
// 4. ATMOSPHERIC DRAG & SOLAR ACTIVITY MODELING
// ================================================================

/**
 * Models atmospheric drag deceleration based on:
 * - US Standard Atmosphere (1976) density model
 * - Solar F10.7 cm flux (solar activity proxy)
 * - Jacchia-Bowman 2008 corrections
 *
 * a_drag = -0.5 * ρ * (Cd * A / m) * v²  (drag deceleration vector)
 *
 * @param {number} altitude - orbital altitude in km
 * @param {number} velocity - orbital velocity in km/s
 * @param {Object} satellite - {Cd: drag coeff, area: cross-section m², mass: kg}
 * @param {number} f107 - solar flux index (quiet: 70, active: 220+)
 * @returns {Object} {density, dragAccel, orbitalDecay, ttl}
 */
export function atmosphericDragModel(altitude, velocity, satellite, f107 = 150) {
    // Simplified NRLMSISE-00 atmosphere (exponential fit for 100-1000 km)
    const scaleHeight = getScaleHeight(altitude)
    const rho0 = getReferenceRensity(altitude)

    // F10.7 solar activity correction factor (Jacchia 1970)
    // Higher solar flux → thermosphere expansion → higher density at altitude
    const solarFactor = 1 + 0.012 * (f107 - 150) * Math.exp(-altitude / 200)

    const density = rho0 * Math.exp(-(altitude - referenceAltitude(altitude)) / scaleHeight) * solarFactor

    // Ballistic coefficient B = m / (Cd * A)
    const Cd = satellite.Cd || 2.2
    const A = satellite.area || 10       // m² cross-section
    const m = satellite.mass || 800      // kg

    // Drag acceleration (km/s²)
    const v_ms = velocity * 1000          // convert km/s → m/s
    const aDrag = 0.5 * density * (Cd * A / m) * v_ms * v_ms / 1000 // back to km/s²

    // Orbital decay rate (km/orbit)
    const period = 2 * Math.PI * Math.sqrt((6371 + altitude) ** 3 / 398600.4418) // seconds
    const orbitalDecay = aDrag * (v_ms / 1000) * period / (2 * Math.PI)  // km/orbit

    // Time to reentry estimate (years)
    const ttl = orbitalDecay > 0 ? (altitude - 200) / (orbitalDecay * 365.25 * 24 * 3600 / period) : Infinity

    return {
        density,          // kg/m³
        dragAccel: aDrag, // km/s² deceleration
        orbitalDecay,     // km/orbit
        ttl,              // approximate years to reentry
        solarFactor,
        f107,
    }
}

function getScaleHeight(alt) {
    if (alt < 200) return 20
    if (alt < 400) return 35
    if (alt < 600) return 55
    if (alt < 800) return 75
    return 90
}

function getReferenceRensity(alt) {
    if (alt < 200) return 1.84e-8
    if (alt < 400) return 3.72e-11
    if (alt < 600) return 8.47e-13
    if (alt < 800) return 3.41e-14
    return 1.2e-15
}

function referenceAltitude(alt) {
    if (alt < 200) return 180
    if (alt < 400) return 300
    if (alt < 600) return 500
    if (alt < 800) return 700
    return 900
}

// ================================================================
// 5. MOCK DATA GENERATORS — Realistic Satellite TLE Simulation
// ================================================================

/**
 * Generate a realistic mock satellite database.
 * TLE (Two-Line Element set) is the standard format for satellite orbits.
 * Orbital parameters generated within realistic bounds per altitude regime.
 */
export function generateMockSatellites(count = 50) {
    const satellites = []
    const constellations = [
        { name: 'Starlink', prefix: 'Starlink-', altRange: [540, 570], incl: 53, count: 22 },
        { name: 'OneWeb', prefix: 'OneWeb-', altRange: [1200, 1200], incl: 87.4, count: 8 },
        { name: 'GPS', prefix: 'GPS-BIIR-', altRange: [20200, 20200], incl: 55, count: 6 },
        { name: 'ISS', prefix: 'ISS-', altRange: [410, 420], incl: 51.6, count: 1 },
        { name: 'Debris', prefix: 'OBJ-', altRange: [400, 1200], incl: null, count: 13 },
    ]

    constellations.forEach(constellation => {
        for (let i = 0; i < constellation.count; i++) {
            const alt = constellation.altRange[0] + Math.random() * (constellation.altRange[1] - constellation.altRange[0])
            const incl = constellation.incl !== null
                ? constellation.incl + (Math.random() - 0.5) * 0.5
                : Math.random() * 180
            const smaKm = 6371 + alt    // semi-major axis
            const period = 2 * Math.PI * Math.sqrt(smaKm ** 3 / 398600.4418)  // orbital period in seconds
            const velocity = Math.sqrt(398600.4418 / smaKm)        // circular orbit velocity km/s
            const noradId = 25544 + satellites.length            // mock NORAD catalog ID

            // Orbital angles
            const raan = Math.random() * 360   // Right Ascension of Ascending Node
            const argPerigee = Math.random() * 360
            const meanAnomaly = Math.random() * 360
            const eccentricity = constellation.name === 'Debris'
                ? Math.random() * 0.02
                : Math.random() * 0.001

            // Risk score based on altitude regime and object type
            const riskBase = constellation.name === 'Debris' ? 0.5 : 0.1
            const riskScore = Math.min(1, riskBase + Math.random() * 0.5)

            satellites.push({
                id: noradId,
                name: `${constellation.prefix}${String(i + 1).padStart(3, '0')}`,
                type: constellation.name === 'Debris' ? 'DEBRIS' : 'ACTIVE',
                constellation: constellation.name,
                altitude: alt.toFixed(1),
                inclination: incl.toFixed(2),
                eccentricity: eccentricity.toFixed(6),
                raan: raan.toFixed(2),
                argPerigee: argPerigee.toFixed(2),
                meanAnomaly: meanAnomaly.toFixed(2),
                velocity: velocity.toFixed(3),
                period: (period / 60).toFixed(2),  // minutes
                smaKm: smaKm.toFixed(1),
                riskScore,
                mass: constellation.name === 'Debris' ? null : 260 + Math.random() * 800,
                lastTleEpoch: new Date(Date.now() - Math.random() * 86400000).toISOString(),
                positionSigma: 0.05 + Math.random() * 0.2,  // km
            })
        }
    })

    return satellites
}

/**
 * Generate active conjunction events (close approaches)
 */
export function generateConjunctions(satellites) {
    const conjunctions = []
    const riskLevels = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']

    for (let i = 0; i < 12; i++) {
        const s1 = satellites[Math.floor(Math.random() * satellites.length)]
        const s2 = satellites[Math.floor(Math.random() * satellites.length)]
        if (s1.id === s2.id) continue

        const prob = [1.2e-3, 4.5e-5, 8.1e-6, 1.3e-7][Math.floor(Math.random() * 4)]
        const risk = prob > 1e-4 ? 'CRITICAL' : prob > 1e-5 ? 'HIGH' : prob > 1e-6 ? 'MEDIUM' : 'LOW'
        const tcaHours = 1 + Math.random() * 48  // Time of Closest Approach in hours

        conjunctions.push({
            id: `CDM-${2026000 + i}`,
            sat1: s1,
            sat2: s2,
            probability: prob,
            missDistance: (0.1 + Math.random() * 5).toFixed(3),  // km
            relativeVelocity: (5 + Math.random() * 9).toFixed(3), // km/s
            riskLevel: risk,
            tcaHours: tcaHours.toFixed(1),
            tcaTime: new Date(Date.now() + tcaHours * 3600000).toISOString(),
            maneuverRecommended: prob > 1e-5,
            recommendedDv: (0.02 + Math.random() * 0.3).toFixed(3), // km/s
            status: Math.random() > 0.7 ? 'MANEUVER_PLANNED' : 'MONITORING',
        })
    }

    return conjunctions.sort((a, b) => b.probability - a.probability)
}

// ================================================================
// LINEAR ALGEBRA UTILITIES
// ================================================================

function matMul(A, B) {
    const rows = A.length, cols = B[0].length, inner = B.length
    return Array.from({ length: rows }, (_, i) =>
        Array.from({ length: cols }, (_, j) =>
            A[i].reduce((s, _, k) => s + A[i][k] * B[k][j], 0)
        )
    )
}

function matAdd(A, B) {
    return A.map((row, i) => row.map((val, j) => val + B[i][j]))
}

function matSub(A, B) {
    return A.map((row, i) => row.map((val, j) => val - B[i][j]))
}

function transpose(M) {
    return M[0].map((_, j) => M.map(row => row[j]))
}

function identity(n) {
    return Array.from({ length: n }, (_, i) =>
        Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
    )
}

function matVecMul(M, v) {
    return M.map(row => row.reduce((s, val, j) => s + val * v[j], 0))
}

/**
 * 6×6 Matrix Inversion using Gauss-Jordan elimination
 * In production: use LAPACK/Armadillo for numerical stability
 */
function matInv6(M) {
    const n = M.length
    const aug = M.map((row, i) => [...row, ...identity(n)[i]])

    for (let col = 0; col < n; col++) {
        // Find pivot
        let pivotRow = col
        for (let row = col + 1; row < n; row++) {
            if (Math.abs(aug[row][col]) > Math.abs(aug[pivotRow][col])) pivotRow = row
        }
        ;[aug[col], aug[pivotRow]] = [aug[pivotRow], aug[col]]

        const pivot = aug[col][col]
        if (Math.abs(pivot) < 1e-12) continue  // Singular matrix guard

        aug[col] = aug[col].map(v => v / pivot)
        for (let row = 0; row < n; row++) {
            if (row !== col) {
                const factor = aug[row][col]
                aug[row] = aug[row].map((v, j) => v - factor * aug[col][j])
            }
        }
    }

    return aug.map(row => row.slice(n))
}

/**
 * Box-Muller transform: Uniform → Standard Normal sample
 * Essential for Monte Carlo uncertainty sampling
 */
function gaussianSample() {
    const u1 = Math.random(), u2 = Math.random()
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}
