import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import LandingPage from './pages/LandingPage'
import RoleSelector from './pages/RoleSelector'
import WorkerLogin from './pages/WorkerLogin'
import EmployerLogin from './pages/EmployerLogin'
import AdminLogin from './pages/AdminLogin'
import WorkerRegistration from './pages/WorkerRegistration'
import WorkerDashboard from './pages/WorkerDashboard'
import JobBoard from './pages/JobBoard'
import JobDetail from './pages/JobDetail'
import EmployerDashboard from './pages/EmployerDashboard'
import PostJob from './pages/PostJob'
import SchemeQuestionnaire from './pages/SchemeQuestionnaire'
import AdminDashboard from './pages/AdminDashboard'
import AboutPage from './pages/AboutPage'

export default function App() {
  return (
    <Layout>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<RoleSelector />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/jobs" element={<JobBoard />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/schemes" element={<SchemeQuestionnaire />} />

        {/* Worker Auth */}
        <Route path="/worker/login" element={<WorkerLogin />} />
        <Route path="/worker/register" element={<WorkerRegistration />} />
        <Route path="/worker/dashboard" element={
          <ProtectedRoute allowedRoles={['worker']}>
            <WorkerDashboard />
          </ProtectedRoute>
        } />

        {/* Employer Auth */}
        <Route path="/employer/login" element={<EmployerLogin />} />
        <Route path="/employer/dashboard" element={
          <ProtectedRoute allowedRoles={['employer']}>
            <EmployerDashboard />
          </ProtectedRoute>
        } />
        <Route path="/employer/post-job" element={
          <ProtectedRoute allowedRoles={['employer']}>
            <PostJob />
          </ProtectedRoute>
        } />

        {/* Admin Auth */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
