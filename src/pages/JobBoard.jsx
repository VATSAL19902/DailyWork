import { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../config/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const TRADES = ['Mason', 'Carpenter', 'Electrician', 'Plumber', 'Driver', 'Farm Labour', 'Domestic Help', 'Factory Worker', 'Painter', 'Welder', 'Tailor', 'Other']

export default function JobBoard() {
    const [jobs, setJobs] = useState([])
    const [loading, setLoading] = useState(true)
    const [filters, setFilters] = useState({ trade: '', radius: '25', minPay: 0, sort: 'recent', duration: '' })
    const [page, setPage] = useState(0)
    const [searchParams] = useSearchParams()
    const { uid } = useAuth()
    const toast = useToast()
    const PER_PAGE = 10

    useEffect(() => {
        const fetchJobs = async () => {
            setLoading(true)
            let query = supabase.from('jobs').select('*').eq('status', 'active')
            const q = searchParams.get('q')
            if (q) query = query.or(`title.ilike.%${q}%,trade_required.ilike.%${q}%,pincode.ilike.%${q}%`)
            const { data, error } = await query.order('created_at', { ascending: false })
            if (!error) setJobs(data || [])
            setLoading(false)
        }
        fetchJobs()
    }, [searchParams])

    const filtered = useMemo(() => {
        let r = [...jobs]
        if (filters.trade) r = r.filter(j => j.trade_required === filters.trade)
        if (filters.minPay > 0) r = r.filter(j => j.daily_pay >= filters.minPay)
        if (filters.sort === 'pay') r.sort((a, b) => b.daily_pay - a.daily_pay)
        return r
    }, [jobs, filters])

    const paged = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE)
    const totalPages = Math.ceil(filtered.length / PER_PAGE)

    const handleApply = async (jobId) => {
        if (!uid) { toast.warning('Please sign in to apply'); return }
        const { error } = await supabase.from('applications').insert({ worker_id: uid, job_id: jobId })
        if (error) { toast.error(error.message); return }
        toast.success('Application submitted!')
    }

    return (
        <div className="max-w-[1100px] mx-auto px-4 py-10">
            <div className="grid grid-cols-1 md:grid-cols-[250px_1fr] gap-8">
                {/* Filter Sidebar */}
                <aside>
                    <h3 className="text-[1.5rem] font-bold mb-4">Filters</h3>
                    <div className="mb-5">
                        <label className="form-label">Trade Type</label>
                        <select className="form-select" value={filters.trade} onChange={e => setFilters(f => ({ ...f, trade: e.target.value }))}>
                            <option value="">All trades</option>
                            {TRADES.map(t => <option key={t}>{t}</option>)}
                        </select>
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Distance Radius</label>
                        <div className="flex flex-wrap gap-1 mt-1">
                            {['5', '10', '25', '50'].map(r => (
                                <button key={r} onClick={() => setFilters(f => ({ ...f, radius: r }))}
                                    className={`px-3 py-1 text-sm font-bold cursor-pointer border ${filters.radius === r ? 'bg-primary text-white border-primary' : 'bg-white border-border-dark'}`}
                                >{r}km</button>
                            ))}
                        </div>
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Daily Pay Range: ₹{filters.minPay}+</label>
                        <input type="range" min={0} max={2000} step={100} value={filters.minPay}
                            onChange={e => setFilters(f => ({ ...f, minPay: Number(e.target.value) }))}
                            className="w-full mt-1 accent-primary" />
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Sort By</label>
                        <select className="form-select" value={filters.sort} onChange={e => setFilters(f => ({ ...f, sort: e.target.value }))}>
                            <option value="recent">Most Recent</option>
                            <option value="pay">Highest Pay</option>
                        </select>
                    </div>
                    <button onClick={() => setFilters({ trade: '', radius: '25', minPay: 0, sort: 'recent', duration: '' })} className="text-primary underline bg-transparent border-none cursor-pointer text-base">Clear All</button>
                </aside>

                {/* Job Cards */}
                <div>
                    <h1 style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }} className="mb-2">Available Jobs</h1>
                    <p className="text-text-secondary text-[1.1875rem] mb-6">{filtered.length} jobs found</p>

                    {loading ? (
                        <p className="text-text-secondary text-lg py-8">Loading jobs...</p>
                    ) : paged.length === 0 ? (
                        <div className="bg-white border border-border p-8 text-center">
                            <p className="text-text-secondary text-lg">No jobs found. Try expanding your search radius.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {paged.map(job => (
                                <div key={job.id} className="card" style={{ marginBottom: 15 }}>
                                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                                        <div className="flex-1">
                                            <Link to={`/jobs/${job.id}`} className="text-[1.375rem] font-bold">{job.title}</Link>
                                            <p className="text-text-secondary text-base mt-1">{job.employer_name} · {job.location}</p>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                <span className="tag tag-blue">{job.trade_required}</span>
                                                <span className="text-sm text-text-secondary">Workers needed: {job.workers_needed}</span>
                                                <span className="text-sm text-text-secondary">Posted {new Date(job.created_at).toLocaleDateString('en-IN')}</span>
                                            </div>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <div className="text-[1.75rem] font-bold text-accent">₹{job.daily_pay}/day</div>
                                            <button className="btn-primary text-base mt-2 py-2 px-4" onClick={() => handleApply(job.id)}>Apply Now</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {totalPages > 1 && (
                        <div className="flex items-center gap-3 mt-6">
                            <button disabled={page === 0} onClick={() => setPage(page - 1)} className="btn-outline text-sm py-1 px-3 disabled:opacity-50">Previous</button>
                            <span className="text-sm text-text-secondary">Page {page + 1} of {totalPages}</span>
                            <button disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)} className="btn-outline text-sm py-1 px-3 disabled:opacity-50">Next</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
