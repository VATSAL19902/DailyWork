import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../config/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function AdminLogin() {
    const [empId, setEmpId] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const { loginAdmin } = useAuth()
    const toast = useToast()
    const navigate = useNavigate()

    const handleLogin = async (e) => {
        e.preventDefault()
        setError(''); setLoading(true)
        try {
            // Use employee ID as email (admin accounts are created in Supabase)
            const email = empId.includes('@') ? empId : `${empId}@dailywork.gov.in`
            const { data, error: err } = await supabase.auth.signInWithPassword({ email, password })
            if (err) throw err
            loginAdmin(data.user)
            toast.success('Signed in as administrator')
            navigate('/admin/dashboard')
        } catch (err) {
            setError(err.message || 'Login failed. Check your credentials.')
        }
        setLoading(false)
    }

    return (
        <div className="max-w-[1100px] mx-auto px-4 py-12">
            <div className="max-w-md">
                <Link to="/login" className="text-base text-primary mb-6 inline-block">← Back to role selection</Link>
                <h1 style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }} className="mb-2">Government Login</h1>
                <p className="text-text-secondary text-[1.1875rem] mb-8">Sign in with your employee ID and password</p>

                {error && (
                    <div className="bg-error-bg border-l-4 border-error p-4 mb-6">
                        <p className="font-bold text-error-dark">⚠ {error}</p>
                    </div>
                )}

                <form onSubmit={handleLogin}>
                    <div className="mb-5">
                        <label className="form-label">Employee ID</label>
                        <input className="form-input" value={empId} onChange={e => setEmpId(e.target.value)} placeholder="ADM001" required />
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Password</label>
                        <input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In →'}
                    </button>
                </form>
            </div>
        </div>
    )
}
