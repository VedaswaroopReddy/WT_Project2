import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Starfield from './components/Starfield'
import LandingPage from './pages/LandingPage'
import AboutPage from './pages/AboutPage'
import OrbitalTracker from './pages/OrbitalTracker'
import CollisionPrediction from './pages/CollisionPrediction'
import ClimateMonitor from './pages/ClimateMonitor'
import DisasterPrediction from './pages/DisasterPrediction'
import AdminPanel from './pages/AdminPanel'
import ApiDocs from './pages/ApiDocs'
import ContactPage from './pages/ContactPage'
import './index.css'

function App() {
  return (
    <Router>
      <div style={{ position: 'relative', minHeight: '100vh' }}>
        <Starfield />
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/tracker" element={<OrbitalTracker />} />
          <Route path="/collision" element={<CollisionPrediction />} />
          <Route path="/climate" element={<ClimateMonitor />} />
          <Route path="/disaster" element={<DisasterPrediction />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/api-docs" element={<ApiDocs />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
