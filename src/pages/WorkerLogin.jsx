import { useState, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth'
import { auth, supabase } from '../config/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function WorkerLogin() {
    const [mobile, setMobile] = useState('')
    const [otpSent, setOtpSent] = useState(false)
    const [otp, setOtp] = useState(['', '', '', '', '', ''])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const confirmRef = useRef(null)
    const recaptchaRef = useRef(null)
    const { loginWorker } = useAuth()
    const toast = useToast()
    const navigate = useNavigate()

    const setupRecaptcha = () => {
        if (!recaptchaRef.current) {
            recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' })
        }
        return recaptchaRef.current
    }

    const handleSendOTP = async (e) => {
        e.preventDefault()
        setError('')
        if (mobile.length !== 10) { setError('Enter a valid 10-digit mobile number'); return }
        setLoading(true)
        try {
            const verifier = setupRecaptcha()
            const result = await signInWithPhoneNumber(auth, '+91' + mobile, verifier)
            confirmRef.current = result
            setOtpSent(true)
            toast.success('OTP sent to +91' + mobile)
        } catch (err) {
            console.error(err)
            setError(err.message || 'Failed to send OTP. Please try again.')
            if (recaptchaRef.current) { recaptchaRef.current.clear(); recaptchaRef.current = null }
        }
        setLoading(false)
    }

    const handleVerifyOTP = async (e) => {
        e.preventDefault()
        const code = otp.join('')
        if (code.length !== 6) { setError('Enter the 6-digit OTP'); return }
        setLoading(true)
        setError('')
        try {
            const result = await confirmRef.current.confirm(code)
            const user = result.user
            // Upsert worker in Supabase
            await supabase.from('workers').upsert(
                { uid: user.uid, mobile: mobile },
                { onConflict: 'uid' }
            )
            loginWorker(user)
            toast.success('Signed in successfully!')
            navigate('/worker/dashboard')
        } catch (err) {
            console.error(err)
            setError(err.message || 'Invalid OTP. Please try again.')
        }
        setLoading(false)
    }

    const handleOtpChange = (index, value) => {
        if (value.length > 1) value = value.slice(-1)
        const arr = [...otp]
        arr[index] = value
        setOtp(arr)
        if (value && index < 5) {
            const next = document.getElementById(`otp-${index + 1}`)
            if (next) next.focus()
        }
    }

    return (
        <div className="max-w-[1100px] mx-auto px-4 py-12">
            <div className="max-w-md">
                <Link to="/login" className="text-base text-primary mb-6 inline-block">← Back to role selection</Link>
                <h1 style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }} className="mb-2">Worker Sign In</h1>
                <p className="text-text-secondary text-[1.1875rem] mb-8">Sign in with your mobile number via OTP</p>

                {error && (
                    <div className="bg-error-bg border-l-4 border-error p-4 mb-6">
                        <p className="font-bold text-error-dark">⚠ {error}</p>
                    </div>
                )}

                {!otpSent ? (
                    <form onSubmit={handleSendOTP}>
                        <div className="mb-6">
                            <label className="form-label">Mobile number</label>
                            <p className="text-text-secondary text-base mb-2">Enter your 10-digit mobile number</p>
                            <div className="flex items-center gap-2">
                                <span className="text-[1.1875rem] font-bold text-text-secondary">+91</span>
                                <input
                                    className="form-input flex-1"
                                    type="tel"
                                    maxLength={10}
                                    value={mobile}
                                    onChange={e => setMobile(e.target.value.replace(/\D/g, ''))}
                                    placeholder="9876543210"
                                />
                            </div>
                        </div>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Sending...' : 'Send OTP →'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOTP}>
                        <div className="mb-6">
                            <label className="form-label">Enter OTP</label>
                            <p className="text-text-secondary text-base mb-3">We sent a 6-digit code to +91{mobile}</p>
                            <div className="flex gap-2">
                                {otp.map((digit, i) => (
                                    <input
                                        key={i}
                                        id={`otp-${i}`}
                                        type="text"
                                        maxLength={1}
                                        value={digit}
                                        onChange={e => handleOtpChange(i, e.target.value)}
                                        className="form-input w-12 h-12 text-center text-xl"
                                    />
                                ))}
                            </div>
                        </div>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Verifying...' : 'Verify & Sign In →'}
                        </button>
                        <p className="mt-4 text-base">
                            <button type="button" onClick={() => { setOtpSent(false); setOtp(['', '', '', '', '', '']); setError('') }} className="text-primary underline bg-transparent border-none cursor-pointer font-[inherit] text-base">
                                Change number
                            </button>
                        </p>
                    </form>
                )}

                <div className="mt-8 pt-6 border-t border-border">
                    <p className="text-[1.1875rem]">New worker? <Link to="/worker/register" className="font-bold">Register now →</Link></p>
                </div>

                <div id="recaptcha-container"></div>
            </div>
        </div>
    )
}
