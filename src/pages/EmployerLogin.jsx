import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../config/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function EmployerLogin() {
    const [isSignUp, setIsSignUp] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [name, setName] = useState('')
    const [company, setCompany] = useState('')
    const [mobile, setMobile] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const { loginEmployer } = useAuth()
    const toast = useToast()
    const navigate = useNavigate()

    const handleSignIn = async (e) => {
        e.preventDefault()
        setError(''); setLoading(true)
        try {
            const { data, error: err } = await supabase.auth.signInWithPassword({ email, password })
            if (err) throw err
            loginEmployer(data.user)
            toast.success('Signed in as employer')
            navigate('/employer/dashboard')
        } catch (err) {
            setError(err.message || 'Login failed')
        }
        setLoading(false)
    }

    const handleSignUp = async (e) => {
        e.preventDefault()
        setError(''); setLoading(true)
        try {
            const { data, error: err } = await supabase.auth.signUp({ email, password })
            if (err) throw err
            // Insert employer record
            await supabase.from('employers').insert({
                uid: data.user.id, name, email, company, mobile,
            })
            loginEmployer(data.user)
            toast.success('Account created successfully!')
            navigate('/employer/dashboard')
        } catch (err) {
            setError(err.message || 'Registration failed')
        }
        setLoading(false)
    }

    return (
        <div className="max-w-[1100px] mx-auto px-4 py-12">
            <div className="max-w-md">
                <Link to="/login" className="text-base text-primary mb-6 inline-block">← Back to role selection</Link>
                <h1 style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }} className="mb-2">
                    {isSignUp ? 'Create Employer Account' : 'Employer Sign In'}
                </h1>
                <p className="text-text-secondary text-[1.1875rem] mb-8">
                    {isSignUp ? 'Register to post jobs' : 'Sign in with your email and password'}
                </p>

                {error && (
                    <div className="bg-error-bg border-l-4 border-error p-4 mb-6">
                        <p className="font-bold text-error-dark">⚠ {error}</p>
                    </div>
                )}

                <form onSubmit={isSignUp ? handleSignUp : handleSignIn}>
                    {isSignUp && (
                        <>
                            <div className="mb-5">
                                <label className="form-label">Full Name</label>
                                <input className="form-input" value={name} onChange={e => setName(e.target.value)} required />
                            </div>
                            <div className="mb-5">
                                <label className="form-label">Company Name</label>
                                <input className="form-input" value={company} onChange={e => setCompany(e.target.value)} required />
                            </div>
                            <div className="mb-5">
                                <label className="form-label">Mobile</label>
                                <input className="form-input" type="tel" maxLength={10} value={mobile} onChange={e => setMobile(e.target.value)} />
                            </div>
                        </>
                    )}
                    <div className="mb-5">
                        <label className="form-label">Email address</label>
                        <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Password</label>
                        <input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
                    </div>
                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Please wait...' : isSignUp ? 'Create Account →' : 'Sign In →'}
                    </button>
                </form>

                <div className="mt-6">
                    <button
                        onClick={() => { setIsSignUp(!isSignUp); setError('') }}
                        className="text-primary underline bg-transparent border-none cursor-pointer font-[inherit] text-base"
                    >
                        {isSignUp ? 'Already have an account? Sign in' : 'Don\'t have an account? Register'}
                    </button>
                </div>
            </div>
        </div>
    )
}
