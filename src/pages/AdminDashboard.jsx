import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../config/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import Papa from 'papaparse'
import jsPDF from 'jspdf'

const SIDEBAR_ITEMS = ['Overview', 'Worker Registry', 'Poverty Map', 'Scheme Disbursals', 'Job Market Data', 'Reports']
const COLORS = ['#003078', '#1d70b8', '#00703c', '#d4351c', '#fd0', '#505a5f']

export default function AdminDashboard() {
    const [tab, setTab] = useState('Overview')
    const [sideOpen, setSideOpen] = useState(false)

    return (
        <div className="flex min-h-[calc(100vh-60px)]">
            {/* Sidebar */}
            <aside className={`${sideOpen ? 'block' : 'hidden'} md:block w-[240px] bg-primary-dark flex-shrink-0`}>
                <div className="p-5 text-white font-bold text-lg border-b border-white/20">DailyWork Admin</div>
                <nav className="py-2">
                    {SIDEBAR_ITEMS.map(item => (
                        <button key={item} onClick={() => { setTab(item); setSideOpen(false) }}
                            className={`w-full text-left px-5 py-3 text-base text-white border-none cursor-pointer font-[inherit] ${tab === item ? 'bg-primary font-bold' : 'bg-transparent hover:bg-white/10'}`}
                        >{item}</button>
                    ))}
                </nav>
                <div className="border-t border-white/20 p-4">
                    <LogoutBtn />
                </div>
            </aside>

            {/* Mobile sidebar toggle */}
            <button onClick={() => setSideOpen(!sideOpen)} className="md:hidden fixed bottom-4 right-4 z-50 bg-primary-dark text-white w-12 h-12 flex items-center justify-center cursor-pointer border-none text-xl">☰</button>

            {/* Main */}
            <main className="flex-1 p-6 md:p-10 overflow-x-hidden">
                <h1 className="text-3xl font-bold mb-6">{tab}</h1>
                {tab === 'Overview' && <OverviewTab />}
                {tab === 'Worker Registry' && <WorkerRegistryTab />}
                {tab === 'Poverty Map' && <PovertyMapTab />}
                {tab === 'Scheme Disbursals' && <SchemeDisbursalsTab />}
                {tab === 'Job Market Data' && <JobMarketDataTab />}
                {tab === 'Reports' && <ReportsTab />}
            </main>
        </div>
    )
}

function LogoutBtn() {
    const { logout } = useAuth()
    const navigate = useNavigate()
    return <button onClick={async () => { await logout(); navigate('/login') }} className="text-white underline bg-transparent border-none cursor-pointer font-[inherit] text-base">Logout</button>
}

function OverviewTab() {
    const [kpis, setKpis] = useState({ workers: 0, bpl: 0, schemes: 0, activeJobs: 0 })
    useEffect(() => {
        (async () => {
            const [w, bpl, s, j] = await Promise.all([
                supabase.from('workers').select('*', { count: 'exact', head: true }),
                supabase.from('workers').select('*', { count: 'exact', head: true }).gt('poverty_score', 60),
                supabase.from('worker_schemes').select('*', { count: 'exact', head: true }),
                supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('status', 'active'),
            ])
            setKpis({ workers: w.count || 0, bpl: bpl.count || 0, schemes: s.count || 0, activeJobs: j.count || 0 })
        })()
    }, [])
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
                { val: kpis.workers, label: 'Total Workers', color: '#1d70b8' },
                { val: kpis.bpl, label: 'Below Poverty Line', color: '#d4351c' },
                { val: kpis.schemes, label: 'Schemes This Quarter', color: '#00703c' },
                { val: kpis.activeJobs, label: 'Active Jobs', color: '#f47738' },
            ].map((k, i) => (
                <div key={i} className="kpi-card" style={{ borderLeftColor: k.color }}>
                    <div className="kpi-value">{k.val.toLocaleString('en-IN')}</div>
                    <div className="kpi-label">{k.label}</div>
                </div>
            ))}
        </div>
    )
}

function WorkerRegistryTab() {
    const [workers, setWorkers] = useState([])
    const [search, setSearch] = useState('')
    const [page, setPage] = useState(0)
    const [selected, setSelected] = useState(null)
    const PER_PAGE = 20

    useEffect(() => {
        (async () => {
            const { data } = await supabase.from('workers').select('*').order('created_at', { ascending: false })
            setWorkers(data || [])
        })()
    }, [])

    const filtered = workers.filter(w =>
        (w.name || '').toLowerCase().includes(search.toLowerCase()) ||
        (w.pincode || '').includes(search) || (w.district || '').toLowerCase().includes(search.toLowerCase())
    )
    const paged = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE)
    const totalPages = Math.ceil(filtered.length / PER_PAGE)

    const scoreClass = (s) => s > 60 ? 'tag-red' : s > 40 ? 'tag-yellow' : 'tag-green'

    return (
        <>
            <input className="form-input max-w-sm mb-4" placeholder="Search name, pincode, district..." value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} />
            <div className="overflow-x-auto">
                <table className="data-table">
                    <thead><tr><th>Name</th><th>Trade</th><th>District</th><th>Income</th><th>Poverty Score</th><th>Actions</th></tr></thead>
                    <tbody>
                        {paged.map(w => (
                            <tr key={w.id}>
                                <td className="font-bold">{w.name || '—'}</td>
                                <td><span className="tag tag-blue">{w.trade || '—'}</span></td>
                                <td>{w.district || '—'}</td>
                                <td>₹{(w.monthly_income || 0).toLocaleString('en-IN')}</td>
                                <td><span className={`tag ${scoreClass(w.poverty_score || 0)}`}>{w.poverty_score || 0}</span></td>
                                <td><button className="text-sm font-bold text-primary underline cursor-pointer bg-transparent border-none" onClick={() => setSelected(w)}>View</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {totalPages > 1 && (
                <div className="flex items-center gap-3 mt-4">
                    <button disabled={page === 0} onClick={() => setPage(page - 1)} className="btn-outline text-sm py-1 px-3 disabled:opacity-50">Previous</button>
                    <span className="text-sm text-text-secondary">Page {page + 1} of {totalPages}</span>
                    <button disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)} className="btn-outline text-sm py-1 px-3 disabled:opacity-50">Next</button>
                </div>
            )}
            {selected && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setSelected(null)}>
                    <div className="bg-white max-w-lg w-full mx-4 p-6 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-start mb-4">
                            <h2 className="text-2xl font-bold">{selected.name}</h2>
                            <button onClick={() => setSelected(null)} className="text-2xl cursor-pointer bg-transparent border-none">×</button>
                        </div>
                        <dl className="space-y-2 text-base">
                            {[['Mobile', selected.mobile], ['Aadhaar', selected.aadhaar], ['Trade', selected.trade], ['District', selected.district], ['Pincode', selected.pincode], ['Income', `₹${(selected.monthly_income || 0).toLocaleString('en-IN')}/mo`], ['Family', selected.family_size], ['Housing', selected.housing_type], ['Land', selected.land_ownership ? 'Yes' : 'No'], ['Poverty Score', `${selected.poverty_score || 0}/100`], ['Availability', selected.availability], ['Registered', selected.created_at ? new Date(selected.created_at).toLocaleDateString('en-IN') : '—']].map(([k, v]) => (
                                <div key={k} className="flex justify-between border-b border-surface pb-1"><dt className="text-text-secondary">{k}</dt><dd className="font-bold">{v || '—'}</dd></div>
                            ))}
                        </dl>
                    </div>
                </div>
            )}
        </>
    )
}

function PovertyMapTab() {
    const [data, setData] = useState([])
    useEffect(() => {
        (async () => {
            const { data: workers } = await supabase.from('workers').select('district, poverty_score, monthly_income')
            const map = {}
                ; (workers || []).forEach(w => {
                    if (!w.district) return
                    if (!map[w.district]) map[w.district] = { scores: [], incomes: [], count: 0 }
                    map[w.district].scores.push(w.poverty_score || 0)
                    map[w.district].incomes.push(w.monthly_income || 0)
                    map[w.district].count++
                })
            setData(Object.entries(map).map(([name, d]) => ({
                name, count: d.count,
                avgScore: Math.round(d.scores.reduce((a, b) => a + b, 0) / d.count),
                avgIncome: Math.round(d.incomes.reduce((a, b) => a + b, 0) / d.count),
            })).sort((a, b) => b.avgScore - a.avgScore))
        })()
    }, [])
    return (
        <>
            <p className="text-text-secondary mb-4">Poverty Distribution by District</p>
            <div className="overflow-x-auto">
                <table className="data-table">
                    <thead><tr><th>District</th><th>Workers</th><th>Avg Poverty Score</th><th>Avg Income</th></tr></thead>
                    <tbody>
                        {data.map(d => (
                            <tr key={d.name}>
                                <td className="font-bold">{d.name}</td>
                                <td>{d.count}</td>
                                <td><div className="flex items-center gap-2"><div className="w-20 h-3 bg-border"><div className={`h-full ${d.avgScore > 60 ? 'bg-error' : d.avgScore > 40 ? 'bg-[#f47738]' : 'bg-accent'}`} style={{ width: `${d.avgScore}%` }} /></div><span className="font-bold">{d.avgScore}</span></div></td>
                                <td>₹{d.avgIncome.toLocaleString('en-IN')}</td>
                            </tr>
                        ))}
                        {data.length === 0 && <tr><td colSpan={4} className="text-center py-8 text-text-secondary">No worker data yet</td></tr>}
                    </tbody>
                </table>
            </div>
        </>
    )
}

function SchemeDisbursalsTab() {
    const [schemes, setSchemes] = useState([])
    const [filter, setFilter] = useState('')
    const toast = useToast()
    useEffect(() => {
        (async () => {
            const { data } = await supabase.from('worker_schemes').select('*').order('enrolled_at', { ascending: false })
            setSchemes(data || [])
        })()
    }, [])

    const filtered = schemes.filter(s => !filter || (s.scheme_name || '').toLowerCase().includes(filter.toLowerCase()) || (s.worker_id || '').includes(filter))
    const updateStatus = async (id, status) => {
        const { error } = await supabase.from('worker_schemes').update({ status }).eq('id', id)
        if (error) { toast.error(error.message); return }
        setSchemes(prev => prev.map(s => s.id === id ? { ...s, status } : s))
        toast.success(`Scheme ${status}`)
    }
    return (
        <>
            <input className="form-input max-w-sm mb-4" placeholder="Filter by scheme name..." value={filter} onChange={e => setFilter(e.target.value)} />
            <div className="overflow-x-auto">
                <table className="data-table">
                    <thead><tr><th>Worker ID</th><th>Scheme</th><th>Ministry</th><th>Enrolled</th><th>Benefit</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        {filtered.map(s => (
                            <tr key={s.id}>
                                <td className="font-bold">{s.worker_id}</td>
                                <td>{s.scheme_name}</td>
                                <td>{s.ministry}</td>
                                <td className="whitespace-nowrap">{new Date(s.enrolled_at).toLocaleDateString('en-IN')}</td>
                                <td>₹{(s.benefit_amount || 0).toLocaleString('en-IN')}</td>
                                <td><span className={`tag ${s.status === 'approved' ? 'tag-green' : s.status === 'rejected' ? 'tag-red' : 'tag-yellow'}`}>{s.status}</span></td>
                                <td className="flex gap-2">
                                    <button onClick={() => updateStatus(s.id, 'approved')} className="text-xs font-bold text-accent underline cursor-pointer bg-transparent border-none">Approve</button>
                                    <button onClick={() => updateStatus(s.id, 'rejected')} className="text-xs font-bold text-error underline cursor-pointer bg-transparent border-none">Reject</button>
                                </td>
                            </tr>
                        ))}
                        {filtered.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-text-secondary">No scheme records</td></tr>}
                    </tbody>
                </table>
            </div>
        </>
    )
}

function JobMarketDataTab() {
    const [barData, setBarData] = useState([])
    const [lineData, setLineData] = useState([])
    const [pieData, setPieData] = useState([])
    useEffect(() => {
        (async () => {
            // Jobs by trade
            const { data: jobs } = await supabase.from('jobs').select('trade_required')
            const tc = {}; (jobs || []).forEach(j => { tc[j.trade_required] = (tc[j.trade_required] || 0) + 1 })
            setBarData(Object.entries(tc).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count))

            // Worker registrations by month
            const { data: workers } = await supabase.from('workers').select('created_at')
            const mc = {};
            (workers || []).forEach(w => {
                const d = new Date(w.created_at)
                const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
                mc[key] = (mc[key] || 0) + 1
            })
            setLineData(Object.entries(mc).sort().map(([month, count]) => ({ month, count })))

            // Scheme distribution
            const { data: schemes } = await supabase.from('worker_schemes').select('scheme_name')
            const sc = {}; (schemes || []).forEach(s => { sc[s.scheme_name] = (sc[s.scheme_name] || 0) + 1 })
            setPieData(Object.entries(sc).map(([name, value]) => ({ name, value })))
        })()
    }, [])
    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div><h3 className="text-xl font-bold mb-4">Jobs by Trade</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={barData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-30} textAnchor="end" height={80} /><YAxis /><Tooltip /><Bar dataKey="count" fill="#1d70b8" /></BarChart>
                    </ResponsiveContainer>
                </div>
                <div><h3 className="text-xl font-bold mb-4">Registrations by Month</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={lineData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip /><Line type="monotone" dataKey="count" stroke="#00703c" strokeWidth={2} /></LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
            {pieData.length > 0 && <div><h3 className="text-xl font-bold mb-4">Scheme Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart><Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>{pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart>
                </ResponsiveContainer>
            </div>}
        </div>
    )
}

function ReportsTab() {
    const [dateFrom, setDateFrom] = useState('')
    const [dateTo, setDateTo] = useState('')
    const toast = useToast()

    const downloadCSV = async () => {
        const { data } = await supabase.from('workers').select('*')
        if (!data?.length) { toast.warning('No data to export'); return }
        const csv = Papa.unparse(data)
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a'); a.href = url; a.download = 'worker_registry.csv'; a.click()
        URL.revokeObjectURL(url)
        toast.success('CSV downloaded')
    }

    const downloadPDF = async (type) => {
        const doc = new jsPDF()
        doc.setFontSize(18); doc.text(`DailyWork ${type} Report`, 20, 20)
        doc.setFontSize(12); doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, 20, 30)
        if (dateFrom || dateTo) doc.text(`Period: ${dateFrom || '—'} to ${dateTo || '—'}`, 20, 38)

        if (type === 'Poverty') {
            const { data } = await supabase.from('workers').select('name, district, poverty_score, monthly_income')
            let y = 50
            doc.setFontSize(10)
                ; (data || []).slice(0, 40).forEach((w, i) => {
                    if (y > 280) { doc.addPage(); y = 20 }
                    doc.text(`${i + 1}. ${w.name || '—'} | ${w.district || '—'} | Score: ${w.poverty_score || 0} | ₹${w.monthly_income || 0}`, 20, y)
                    y += 7
                })
        } else {
            const { data } = await supabase.from('worker_schemes').select('*')
            let y = 50
            doc.setFontSize(10)
                ; (data || []).slice(0, 40).forEach((s, i) => {
                    if (y > 280) { doc.addPage(); y = 20 }
                    doc.text(`${i + 1}. ${s.scheme_name} | Worker: ${s.worker_id} | ₹${s.benefit_amount || 0} | ${s.status}`, 20, y)
                    y += 7
                })
        }
        doc.save(`${type.toLowerCase()}_report.pdf`)
        toast.success('PDF downloaded')
    }

    return (
        <>
            <div className="flex flex-wrap gap-4 mb-6">
                <div><label className="form-label">From</label><input type="date" className="form-input" value={dateFrom} onChange={e => setDateFrom(e.target.value)} /></div>
                <div><label className="form-label">To</label><input type="date" className="form-input" value={dateTo} onChange={e => setDateTo(e.target.value)} /></div>
            </div>
            <div className="flex flex-wrap gap-3">
                <button className="btn-outline" onClick={downloadCSV}>Download Worker Registry CSV</button>
                <button className="btn-outline" onClick={() => downloadPDF('Poverty')}>Download Poverty Report PDF</button>
                <button className="btn-outline" onClick={() => downloadPDF('Scheme Disbursal')}>Download Scheme Disbursal Report PDF</button>
            </div>
        </>
    )
}
