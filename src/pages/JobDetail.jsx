import { useParams, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { supabase } from '../config/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function JobDetail() {
    const { id } = useParams()
    const [job, setJob] = useState(null)
    const [loading, setLoading] = useState(true)
    const [applied, setApplied] = useState(false)
    const { uid } = useAuth()
    const toast = useToast()

    useEffect(() => {
        const fetch = async () => {
            const { data } = await supabase.from('jobs').select('*').eq('id', id).single()
            setJob(data)
            if (uid && data) {
                const { data: apps } = await supabase.from('applications').select('id').eq('worker_id', uid).eq('job_id', id)
                if (apps?.length) setApplied(true)
            }
            setLoading(false)
        }
        fetch()
    }, [id, uid])

    const handleApply = async () => {
        if (!uid) { toast.warning('Please sign in to apply'); return }
        const { error } = await supabase.from('applications').insert({ worker_id: uid, job_id: id })
        if (error) { toast.error(error.message); return }
        setApplied(true)
        toast.success('Application submitted!')
    }

    if (loading) return <div className="max-w-[1100px] mx-auto px-4 py-10"><p className="text-text-secondary text-lg">Loading...</p></div>
    if (!job) return <div className="max-w-[1100px] mx-auto px-4 py-10"><Link to="/jobs" className="text-primary">← Back</Link><h1 className="text-3xl font-bold mt-4">Job not found</h1></div>

    return (
        <div className="max-w-[1100px] mx-auto px-4 py-10">
            <Link to="/jobs" className="text-base text-primary mb-6 inline-block">← Back to jobs</Link>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                    <h1 style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }} className="mb-2">{job.title}</h1>
                    <p className="text-text-secondary text-[1.1875rem] mb-6">{job.employer_name}</p>
                    <h2 className="text-[1.5rem] font-bold mb-3">Description</h2>
                    <p className="text-[1.1875rem] mb-6">{job.description || 'No description provided.'}</p>
                    <h2 className="text-[1.5rem] font-bold mb-3">Requirements</h2>
                    <ul className="text-[1.1875rem] mb-6 space-y-1">
                        <li>Trade: <strong>{job.trade_required}</strong></li>
                        <li>Workers: <strong>{job.workers_needed}</strong></li>
                        <li>Start: <strong>{job.start_date ? new Date(job.start_date).toLocaleDateString('en-IN') : 'TBD'}</strong></li>
                    </ul>
                    <div className="bg-surface p-5 grid grid-cols-3 gap-4">
                        <div><p className="text-sm text-text-secondary">Daily Pay</p><p className="text-2xl font-bold text-accent">₹{job.daily_pay}</p></div>
                        <div><p className="text-sm text-text-secondary">Duration</p><p className="text-2xl font-bold">{job.duration_days} days</p></div>
                        <div><p className="text-sm text-text-secondary">Total</p><p className="text-2xl font-bold text-accent">₹{(job.daily_pay * job.duration_days).toLocaleString('en-IN')}</p></div>
                    </div>
                </div>
                <div>
                    <div className="card mb-4">
                        <h3 className="text-xl font-bold mb-3">Employer</h3>
                        <p className="text-lg font-bold mb-1">{job.employer_name}</p>
                        <p className="text-text-secondary text-base mb-4">{job.location} · {job.pincode}</p>
                        {applied ? (
                            <div className="bg-success-bg border-l-4 border-accent p-3"><p className="font-bold text-success-text">✓ Application Submitted</p></div>
                        ) : (
                            <button className="btn-primary w-full justify-center" onClick={handleApply}>Apply Now →</button>
                        )}
                    </div>
                    <div className="card">
                        <h4 className="font-bold text-base mb-2">Details</h4>
                        <dl className="space-y-2 text-base">
                            <div className="flex justify-between"><dt className="text-text-secondary">Status</dt><dd><span className={`tag ${job.status === 'active' ? 'tag-green' : 'tag-red'}`}>{job.status}</span></dd></div>
                            <div className="flex justify-between"><dt className="text-text-secondary">Posted</dt><dd>{new Date(job.created_at).toLocaleDateString('en-IN')}</dd></div>
                        </dl>
                    </div>
                </div>
            </div>
        </div>
    )
}
