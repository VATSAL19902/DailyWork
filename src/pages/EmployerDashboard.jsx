import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../config/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function EmployerDashboard() {
    const [tab, setTab] = useState('jobs')
    const [jobs, setJobs] = useState([])
    const [loading, setLoading] = useState(true)
    const { uid } = useAuth()
    const toast = useToast()

    useEffect(() => {
        if (!uid) return
        const fetchJobs = async () => {
            const { data } = await supabase.from('jobs').select('*').eq('employer_id', uid).order('created_at', { ascending: false })
            setJobs(data || [])
            setLoading(false)
        }
        fetchJobs()
    }, [uid])

    const toggleStatus = async (jobId, currentStatus) => {
        const newStatus = currentStatus === 'active' ? 'closed' : 'active'
        const { error } = await supabase.from('jobs').update({ status: newStatus }).eq('id', jobId)
        if (error) { toast.error(error.message); return }
        setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status: newStatus } : j))
        toast.success(`Job ${newStatus === 'active' ? 'reopened' : 'closed'}`)
    }

    const getAppCount = async (jobId) => {
        const { count } = await supabase.from('applications').select('*', { count: 'exact', head: true }).eq('job_id', jobId)
        return count || 0
    }

    return (
        <div className="max-w-[1100px] mx-auto px-4 py-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }} className="mb-1">Employer Dashboard</h1>
                    <p className="text-text-secondary text-[1.1875rem]">Manage your job postings</p>
                </div>
                <Link to="/employer/post-job" className="btn-primary no-underline">Post a New Job →</Link>
            </div>

            {/* Tab Nav */}
            <div className="flex border-b border-border mb-6 gap-0">
                {[{ key: 'jobs', label: 'My Jobs' }, { key: 'post', label: 'Post a Job' }].map(t => (
                    <button key={t.key} onClick={() => t.key === 'post' ? window.location.href = '/employer/post-job' : setTab(t.key)}
                        className={`px-5 py-3 text-base font-bold border-b-[3px] cursor-pointer bg-transparent ${tab === t.key ? 'border-primary text-text-primary' : 'border-transparent text-text-secondary hover:border-border'}`}
                    >{t.label}</button>
                ))}
            </div>

            {loading ? (
                <p className="text-text-secondary py-8">Loading your jobs...</p>
            ) : jobs.length === 0 ? (
                <div className="bg-white border border-border p-8 text-center">
                    <p className="text-text-secondary text-lg mb-4">You haven't posted any jobs yet.</p>
                    <Link to="/employer/post-job" className="btn-primary no-underline">Post Your First Job →</Link>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Job Title</th>
                                <th>Trade</th>
                                <th>Location</th>
                                <th>Pay/Day</th>
                                <th>Posted</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {jobs.map(j => (
                                <tr key={j.id}>
                                    <td className="font-bold">{j.title}</td>
                                    <td><span className="tag tag-blue">{j.trade_required}</span></td>
                                    <td>{j.location}</td>
                                    <td className="font-bold">₹{j.daily_pay}</td>
                                    <td className="whitespace-nowrap">{new Date(j.created_at).toLocaleDateString('en-IN')}</td>
                                    <td><span className={`tag ${j.status === 'active' ? 'tag-green' : 'tag-red'}`}>{j.status}</span></td>
                                    <td>
                                        <button onClick={() => toggleStatus(j.id, j.status)}
                                            className={`text-sm font-bold underline cursor-pointer bg-transparent border-none ${j.status === 'active' ? 'text-error' : 'text-accent'}`}
                                        >{j.status === 'active' ? 'Close' : 'Reopen'}</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}
