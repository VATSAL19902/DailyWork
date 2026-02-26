import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../config/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const TRADES = ['Mason', 'Carpenter', 'Electrician', 'Plumber', 'Driver', 'Farm Labour', 'Domestic Help', 'Factory Worker', 'Painter', 'Welder', 'Tailor', 'Other']

export default function PostJob() {
    const navigate = useNavigate()
    const { uid } = useAuth()
    const toast = useToast()
    const [d, setD] = useState({
        title: '', trade_required: '', workers_needed: 1, location: '',
        pincode: '', start_date: '', duration_days: 1, daily_pay: 400, description: '',
    })
    const [errors, setErrors] = useState({})
    const [saving, setSaving] = useState(false)

    const up = (k, v) => setD(p => ({ ...p, [k]: v }))

    const handleSubmit = async (e) => {
        e.preventDefault()
        const err = {}
        if (!d.title.trim()) err.title = 'Enter a job title'
        if (!d.trade_required) err.trade_required = 'Select trade'
        if (!d.location.trim()) err.location = 'Enter work location'
        if (!d.pincode || d.pincode.length !== 6) err.pincode = 'Enter 6-digit pincode'
        if (!d.start_date) err.start_date = 'Select start date'
        if (d.daily_pay < 400) err.daily_pay = 'Pay must meet minimum wage of ₹400/day'
        if (d.description.length > 300) err.description = 'Max 300 characters'
        setErrors(err)
        if (Object.keys(err).length) return

        setSaving(true)
        // Fetch employer name
        let employerName = 'Employer'
        if (uid) {
            const { data } = await supabase.from('employers').select('name, company').eq('uid', uid).single()
            if (data) employerName = data.company || data.name
        }

        const { error } = await supabase.from('jobs').insert({
            employer_id: uid,
            employer_name: employerName,
            title: d.title,
            trade_required: d.trade_required,
            workers_needed: Number(d.workers_needed),
            location: d.location,
            pincode: d.pincode,
            start_date: d.start_date,
            duration_days: Number(d.duration_days),
            daily_pay: Number(d.daily_pay),
            description: d.description,
        })
        setSaving(false)
        if (error) { toast.error(error.message); return }
        toast.success('Job posted successfully. Workers will be notified.')
        navigate('/employer/dashboard')
    }

    return (
        <div className="max-w-[1100px] mx-auto px-4 py-10">
            <div className="max-w-[632px]">
                <h1 style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }} className="mb-2">Post a New Job</h1>
                <p className="text-text-secondary text-[1.1875rem] mb-8">Fill in the details to post a job listing.</p>

                <form onSubmit={handleSubmit}>
                    <div className="mb-5">
                        <label className="form-label">Job Title</label>
                        {errors.title && <p className="text-error font-bold text-sm mb-1">⚠ {errors.title}</p>}
                        <input className={`form-input ${errors.title ? 'error' : ''}`} value={d.title} onChange={e => up('title', e.target.value)} placeholder="e.g. Brick Wall Construction" />
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-5">
                        <div>
                            <label className="form-label">Trade Required</label>
                            {errors.trade_required && <p className="text-error font-bold text-sm mb-1">⚠ {errors.trade_required}</p>}
                            <select className="form-select" value={d.trade_required} onChange={e => up('trade_required', e.target.value)}>
                                <option value="">Select</option>
                                {TRADES.map(t => <option key={t}>{t}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="form-label">Workers needed</label>
                            <input type="number" className="form-input" min={1} value={d.workers_needed} onChange={e => up('workers_needed', e.target.value)} />
                        </div>
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Work Location (address)</label>
                        {errors.location && <p className="text-error font-bold text-sm mb-1">⚠ {errors.location}</p>}
                        <input className={`form-input ${errors.location ? 'error' : ''}`} value={d.location} onChange={e => up('location', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-3 gap-4 mb-5">
                        <div>
                            <label className="form-label">Pincode</label>
                            {errors.pincode && <p className="text-error font-bold text-sm mb-1">⚠ {errors.pincode}</p>}
                            <input className={`form-input ${errors.pincode ? 'error' : ''}`} maxLength={6} value={d.pincode} onChange={e => up('pincode', e.target.value)} />
                        </div>
                        <div>
                            <label className="form-label">Start Date</label>
                            {errors.start_date && <p className="text-error font-bold text-sm mb-1">⚠ {errors.start_date}</p>}
                            <input type="date" className="form-input" min={new Date().toISOString().split('T')[0]} value={d.start_date} onChange={e => up('start_date', e.target.value)} />
                        </div>
                        <div>
                            <label className="form-label">Duration (days)</label>
                            <input type="number" className="form-input" min={1} value={d.duration_days} onChange={e => up('duration_days', e.target.value)} />
                        </div>
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Daily Pay Rate (₹)</label>
                        {errors.daily_pay && <p className="text-error font-bold text-sm mb-1">⚠ {errors.daily_pay}</p>}
                        <div className="bg-warning-bg border-l-4 border-warning p-3 mb-2">
                            <p className="text-sm text-warning-text font-bold">All wages must meet state minimum wage guidelines (₹400/day minimum)</p>
                        </div>
                        <input type="number" className={`form-input max-w-[200px] ${errors.daily_pay ? 'error' : ''}`} min={400} value={d.daily_pay} onChange={e => up('daily_pay', Number(e.target.value))} />
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Job Description ({d.description.length}/300)</label>
                        {errors.description && <p className="text-error font-bold text-sm mb-1">⚠ {errors.description}</p>}
                        <textarea className="form-input" maxLength={300} value={d.description} onChange={e => up('description', e.target.value)} />
                    </div>
                    {d.daily_pay >= 400 && d.duration_days > 0 && (
                        <div className="bg-surface p-4 mb-6">
                            <p className="text-base">Total cost per worker: <strong className="text-accent text-xl">₹{(d.daily_pay * d.duration_days).toLocaleString('en-IN')}</strong></p>
                        </div>
                    )}
                    <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Posting...' : 'Post Job →'}</button>
                </form>
            </div>
        </div>
    )
}
