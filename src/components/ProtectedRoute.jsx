import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, allowedRoles }) {
    const { currentUser, role, loading } = useAuth()

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <p className="text-text-secondary text-lg">Loading…</p>
            </div>
        )
    }

    if (!currentUser) return <Navigate to="/login" replace />
    if (allowedRoles && !allowedRoles.includes(role)) return <Navigate to="/login" replace />

    return children
}
