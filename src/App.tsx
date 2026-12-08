import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import MainLayout from './layouts/MainLayout'
import RandomHome from './variants/RandomHome'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import About from './pages/About'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import Tools from './pages/Tools'
import ToolDetail from './pages/ToolDetail'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import ProtectedRoute from './components/ProtectedRoute'
import NotFound from './pages/NotFound'

// Private pages carry ~340 KB of source (curricula, plans). Splitting them out
// keeps the public bundle small, which is what a first-time visitor downloads.
const V1Axon = lazy(() => import('./variants/V1Axon'))
const V2Metrics = lazy(() => import('./variants/V2Metrics'))
const V3Profile = lazy(() => import('./variants/V3Profile'))
const V4Type = lazy(() => import('./variants/V4Type'))
const V5Tunnel = lazy(() => import('./variants/V5Tunnel'))
const V6Dots = lazy(() => import('./variants/V6Dots'))
const V7Folds = lazy(() => import('./variants/V7Folds'))
const DSA = lazy(() => import('./pages/DSA'))
const DSAv2 = lazy(() => import('./pages/DSAv2'))
const DSAv3 = lazy(() => import('./pages/DSAv3'))
const Admin = lazy(() => import('./pages/Admin'))
const AdminPlan = lazy(() => import('./pages/AdminPlan'))
const AIMLRoadmap = lazy(() => import('./pages/AIMLRoadmap'))

export default function App() {
  return (
    <ThemeProvider>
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
              <Route path="/v6-dots" element={<V6Dots />} />
              <Route path="/v7-folds" element={<V7Folds />} />
              <Route path="/tools" element={<Tools />} />
              <Route path="/tools/:id" element={<ToolDetail />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:id" element={<ProjectDetail />} />
              <Route path="/apps" element={<Navigate to="/projects" replace />} />
              <Route path="/about" element={<About />} />
              <Route path="/productivity" element={<Navigate to="/" replace />} />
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
    </ThemeProvider>
  )
}
