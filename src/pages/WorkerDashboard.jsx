import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../config/services'
import { useAuth } from '../context/AuthContext'

export default function WorkerDashboard() {
    const { uid } = useAuth()
    const [worker, setWorker] = useState(null)
    const [apps, setApps] = useState([])
    const [schemes, setSchemes] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!uid) return
        const fetch = async () => {
            const [wRes, aRes, sRes] = await Promise.all([
                supabase.from('workers').select('*').eq('uid', uid).single(),
                supabase.from('applications').select('*, jobs(title, employer_name, daily_pay, duration_days)').eq('worker_id', uid).order('applied_at', { ascending: false }),
                supabase.from('worker_schemes').select('*').eq('worker_id', uid).order('enrolled_at', { ascending: false }),
            ])
            setWorker(wRes.data)
            setApps(aRes.data || [])
            setSchemes(sRes.data || [])
            setLoading(false)
        }
        fetch()
    }, [uid])

    if (loading) return <div className="max-w-[1100px] mx-auto px-4 py-10"><p className="text-text-secondary text-lg">Loading dashboard...</p></div>

    const completed = apps.filter(a => a.status === 'completed')
    const now = new Date()
    const weekAgo = new Date(now); weekAgo.setDate(now.getDate() - 7)
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const weekEarn = completed.filter(a => a.completed_at && new Date(a.completed_at) >= weekAgo).reduce((s, a) => s + (a.amount_paid || 0), 0)
    const monthEarn = completed.filter(a => a.completed_at && new Date(a.completed_at) >= monthStart).reduce((s, a) => s + (a.amount_paid || 0), 0)
    const totalEarn = completed.reduce((s, a) => s + (a.amount_paid || 0), 0)

    return (
        <div className="max-w-[1100px] mx-auto px-4 py-10">
            <h1 style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.1 }} className="mb-2">Welcome back, {worker?.name || 'Worker'}</h1>

            {/* Profile banner */}
            {worker && worker.profile_complete < 100 && (
                <div className="bg-warning-bg border-l-4 border-warning p-4 mb-8 flex items-center justify-between flex-wrap gap-4">
                    <div>
                        <p className="font-bold text-warning-text">Complete your profile to unlock all welfare schemes</p>
                        <div className="w-48 h-2 bg-white mt-2"><div className="h-full bg-accent" style={{ width: `${worker.profile_complete}%` }} /></div>
                    </div>
                    <Link to="/worker/register" className="btn-primary text-sm py-2 px-4 no-underline">Complete Now</Link>
                </div>
            )}

            {/* Earnings */}
            <h2 className="text-[1.5rem] font-bold mb-4">Earnings Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
                <div className="kpi-card" style={{ borderLeftColor: '#158187' }}><div className="kpi-value">₹{weekEarn.toLocaleString('en-IN')}</div><div className="kpi-label">This Week</div></div>
                <div className="kpi-card" style={{ borderLeftColor: '#1d70b8' }}><div className="kpi-value">₹{monthEarn.toLocaleString('en-IN')}</div><div className="kpi-label">This Month</div></div>
                <div className="kpi-card" style={{ borderLeftColor: '#00703c' }}><div className="kpi-value">₹{totalEarn.toLocaleString('en-IN')}</div><div className="kpi-label">Total Earned</div></div>
            </div>

            {/* Work History */}
            <h2 className="text-[1.5rem] font-bold mb-4">Your Job History</h2>
            <div className="overflow-x-auto mb-10">
                <table className="data-table">
                    <thead><tr><th>Date</th><th>Job</th><th>Employer</th><th>Amount</th><th>Status</th></tr></thead>
                    <tbody>
                        {apps.length === 0 ? (
                            <tr><td colSpan={5} className="text-center text-text-secondary py-8">No jobs yet. <Link to="/jobs">Browse available jobs →</Link></td></tr>
                        ) : apps.map(a => (
                            <tr key={a.id}>
                                <td className="whitespace-nowrap">{new Date(a.applied_at).toLocaleDateString('en-IN')}</td>
                                <td><Link to={`/jobs/${a.job_id}`} className="font-bold">{a.jobs?.title || 'Job'}</Link></td>
                                <td>{a.jobs?.employer_name || '—'}</td>
                                <td className="font-bold">₹{(a.amount_paid || 0).toLocaleString('en-IN')}</td>
                                <td><span className={`tag ${a.status === 'completed' ? 'tag-green' : a.status === 'accepted' ? 'tag-blue' : a.status === 'rejected' ? 'tag-red' : 'tag-yellow'}`}>{a.status}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Schemes */}
            <h2 className="text-[1.5rem] font-bold mb-4">Your Welfare Schemes</h2>
            {schemes.length === 0 ? (
                <div className="bg-white border border-border p-6 text-center">
                    <p className="text-text-secondary text-lg mb-3">No schemes enrolled.</p>
                    <Link to="/schemes" className="btn-primary no-underline">Find Schemes →</Link>
                </div>
            ) : (
                <div className="space-y-3 mb-8">
                    {schemes.map(s => (
                        <div key={s.id} className="card flex items-center justify-between flex-wrap gap-2">
                            <div>
                                <p className="font-bold text-lg">{s.scheme_name}</p>
                                <p className="text-sm text-text-secondary">{s.ministry} · Enrolled {new Date(s.enrolled_at).toLocaleDateString('en-IN')}</p>
                            </div>
                            <span className={`tag ${s.status === 'approved' ? 'tag-green' : s.status === 'rejected' ? 'tag-red' : 'tag-yellow'}`}>{s.status}</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Quick Actions */}
            <div className="border-t border-border pt-8 mt-4 flex flex-wrap gap-4">
                <Link to="/jobs" className="btn-primary no-underline">Browse Jobs</Link>
                <Link to="/schemes" className="btn-outline no-underline">Find Schemes</Link>
                <Link to="/worker/register" className="btn-outline no-underline">Edit Profile</Link>
            </div>
        </div>
    )
}
