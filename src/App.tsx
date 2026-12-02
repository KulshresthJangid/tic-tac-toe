import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { GenZProvider } from './context/GenZContext'
import { ThemeProvider } from './context/ThemeContext'
import MainLayout from './layouts/MainLayout'
import RandomHome from './variants/RandomHome'
import V1Axon from './variants/V1Axon'
import V2Metrics from './variants/V2Metrics'
import V3Profile from './variants/V3Profile'
import V4Type from './variants/V4Type'
import V5Tunnel from './variants/V5Tunnel'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import Apps from './pages/Apps'
import About from './pages/About'
import Productivity from './pages/Productivity'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import ProtectedRoute from './components/ProtectedRoute'
import NotFound from './pages/NotFound'

// Private pages carry ~340 KB of source (curricula, plans). Splitting them out
// keeps the public bundle small, which is what a first-time visitor downloads.
const DSA = lazy(() => import('./pages/DSA'))
const DSAv2 = lazy(() => import('./pages/DSAv2'))
const DSAv3 = lazy(() => import('./pages/DSAv3'))
const Admin = lazy(() => import('./pages/Admin'))
const AdminPlan = lazy(() => import('./pages/AdminPlan'))
const AIMLRoadmap = lazy(() => import('./pages/AIMLRoadmap'))

export default function App() {
  return (
    <ThemeProvider>
    <GenZProvider>
      <BrowserRouter>
        <MainLayout>
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<RandomHome />} />
              <Route path="/v1-axon" element={<V1Axon />} />
              <Route path="/v2-metrics" element={<V2Metrics />} />
              <Route path="/v3-profile" element={<V3Profile />} />
              <Route path="/v4-type" element={<V4Type />} />
              <Route path="/v5-tunnel" element={<V5Tunnel />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:id" element={<ProjectDetail />} />
              <Route path="/apps" element={<Apps />} />
              <Route path="/about" element={<About />} />
              <Route path="/productivity" element={<Productivity />} />
              <Route path="/hire" element={<Navigate to="/" replace />} />
              <Route path="/services/*" element={<Navigate to="/" replace />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/ai-ml" element={<ProtectedRoute><AIMLRoadmap /></ProtectedRoute>} />
              <Route path="/dsa" element={<ProtectedRoute><DSA /></ProtectedRoute>} />
              <Route path="/dsa-v2" element={<ProtectedRoute><DSAv2 /></ProtectedRoute>} />
              <Route path="/dsa-v3" element={<ProtectedRoute><DSAv3 /></ProtectedRoute>} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/admin/plan" element={<ProtectedRoute><AdminPlan /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </MainLayout>
      </BrowserRouter>
    </GenZProvider>
    </ThemeProvider>
  )
}
