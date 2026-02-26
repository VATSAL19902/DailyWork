import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState, useEffect } from 'react'
import { supabase } from '../config/services'

export default function LandingPage() {
    const { currentUser, role } = useAuth()
    const navigate = useNavigate()
    const [searchVal, setSearchVal] = useState('')
    const [stats, setStats] = useState({ workers: 0, jobs: 0, schemes: 0, districts: 0 })

    useEffect(() => {
        const fetchStats = async () => {
            const [w, j, s] = await Promise.all([
                supabase.from('workers').select('*', { count: 'exact', head: true }),
                supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('status', 'active'),
                supabase.from('worker_schemes').select('*', { count: 'exact', head: true }),
            ])
            const dRes = await supabase.from('workers').select('district')
            const uniqueDistricts = new Set(dRes.data?.map(r => r.district).filter(Boolean))
            setStats({
                workers: w.count || 0,
                jobs: j.count || 0,
                schemes: s.count || 0,
                districts: uniqueDistricts.size || 0,
            })
        }
        fetchStats()
    }, [])

    const handleSearch = (e) => {
        e.preventDefault()
        navigate(`/jobs?q=${encodeURIComponent(searchVal)}`)
    }

    return (
        <>
            {/* Hero */}
            <section className="bg-white py-16 md:py-20">
                <div className="max-w-[1100px] mx-auto px-4">
                    <div className="max-w-[700px]">
                        <h1 style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }} className="mb-4">
                            Connecting workers to work.<br />Connecting families to support.
                        </h1>
                        <p className="text-[1.1875rem] text-text-secondary mb-8">
                            DailyWork helps daily wage workers find regular jobs and access government welfare schemes — all in one place.
                        </p>
                        <div className="flex flex-wrap gap-4 mb-10">
                            <Link to={currentUser && role === 'worker' ? '/worker/dashboard' : '/worker/login'} className="btn-primary no-underline">
                                Find Work Near You
                            </Link>
                            <Link to={currentUser && role === 'employer' ? '/employer/dashboard' : '/employer/login'} className="btn-outline no-underline">
                                Post a Job
                            </Link>
                        </div>
                        <form onSubmit={handleSearch} className="flex">
                            <input
                                className="form-input flex-1"
                                placeholder="Enter your trade or pincode"
                                value={searchVal}
                                onChange={e => setSearchVal(e.target.value)}
                            />
                            <button type="submit" className="btn-primary">Search Jobs</button>
                        </form>
                    </div>
                </div>
            </section>

            {/* Feature Strip */}
            <section className="bg-surface py-12">
                <div className="max-w-[1100px] mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-5">
                    {[
                        { title: 'Find Daily Jobs', desc: 'Discover verified jobs near you, matched to your trade and skills. Apply instantly.' },
                        { title: 'Access Welfare Schemes', desc: 'Check your eligibility for 10+ government schemes and apply in minutes.' },
                        { title: 'Government Support Data', desc: 'Real-time analytics on employment, poverty indicators, and scheme uptake.' },
                    ].map((c, i) => (
                        <div key={i} className="card">
                            <h3 className="text-[1.5rem] font-bold mb-2">{c.title}</h3>
                            <p className="text-text-secondary text-base">{c.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* How it works */}
            <section className="bg-white py-14">
                <div className="max-w-[1100px] mx-auto px-4">
                    <h2 style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.1 }} className="mb-8">How DailyWork helps you</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { num: '1', title: 'Register in minutes', desc: 'Sign up with your mobile number. Add your skills, location, and availability. No paperwork.' },
                            { num: '2', title: 'Find work nearby', desc: 'Browse daily jobs matched to your trade and location. Apply instantly and get confirmed.' },
                            { num: '3', title: 'Access government schemes', desc: 'Discover welfare schemes you\'re eligible for. Check eligibility and apply — all in one place.' },
                        ].map(s => (
                            <div key={s.num} className="border-l-4 border-primary pl-5 py-2">
                                <span className="text-primary font-bold text-2xl">{s.num}</span>
                                <h3 className="text-xl font-bold mt-1 mb-2">{s.title}</h3>
                                <p className="text-text-secondary">{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Stats Strip */}
            <section className="bg-primary-dark py-12">
                <div className="max-w-[1100px] mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white">
                    {[
                        { val: stats.workers.toLocaleString('en-IN'), label: 'Workers Registered' },
                        { val: stats.jobs.toLocaleString('en-IN'), label: 'Jobs This Month' },
                        { val: stats.schemes.toLocaleString('en-IN'), label: 'Schemes Connected' },
                        { val: stats.districts.toLocaleString('en-IN'), label: 'Districts Covered' },
                    ].map((s, i) => (
                        <div key={i}>
                            <div className="text-4xl md:text-5xl font-bold mb-1">{s.val}</div>
                            <div className="text-sm text-white/70">{s.label}</div>
                        </div>
                    ))}
                </div>
            </section>
        </>
    )
}
