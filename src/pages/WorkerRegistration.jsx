import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../config/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const TRADES = ['Mason', 'Carpenter', 'Electrician', 'Plumber', 'Driver', 'Farm Labour', 'Domestic Help', 'Factory Worker', 'Painter', 'Welder', 'Tailor', 'Other']

export default function WorkerRegistration() {
    const [step, setStep] = useState(1)
    const [d, setD] = useState({
        name: '', age: '', gender: '', mobile: '', aadhaar: '',
        trade: '', skills: [], experience: '',
        district: '', pincode: '', lat: null, lng: null, availability: 'Daily',
        monthly_income: '', family_size: '', housing_type: 'Rented', land_ownership: false,
    })
    const [errors, setErrors] = useState({})
    const [saving, setSaving] = useState(false)
    const { uid } = useAuth()
    const toast = useToast()
    const navigate = useNavigate()
    const up = (k, v) => setD(p => ({ ...p, [k]: v }))

    const validate = () => {
        const e = {}
        if (step === 1) {
            if (!d.name.trim()) e.name = 'Enter your full name'
            if (!d.age || d.age < 14 || d.age > 80) e.age = 'Enter valid age (14-80)'
            if (!d.gender) e.gender = 'Select gender'
            if (!d.mobile || d.mobile.length !== 10) e.mobile = 'Enter 10-digit mobile'
            if (!d.aadhaar || d.aadhaar.replace(/\s/g, '').length !== 12) e.aadhaar = 'Enter 12-digit Aadhaar'
        }
        if (step === 2 && !d.trade) e.trade = 'Select trade'
        if (step === 3) {
            if (!d.district.trim()) e.district = 'Enter district'
            if (!d.pincode || d.pincode.length !== 6) e.pincode = 'Enter 6-digit pincode'
        }
        if (step === 4) {
            if (!d.monthly_income || d.monthly_income < 0) e.monthly_income = 'Enter income'
            if (!d.family_size || d.family_size < 1) e.family_size = 'Enter family size'
        }
        setErrors(e); return Object.keys(e).length === 0
    }

    const calcPovertyScore = () => {
        let score = 0
        const inc = Number(d.monthly_income)
        if (inc < 5000) score += 35; else if (inc < 10000) score += 20
        if (Number(d.family_size) >= 7) score += 20; else if (Number(d.family_size) >= 4) score += 10
        if (d.housing_type === 'Homeless') score += 25; else if (d.housing_type === 'Rented') score += 10
        if (!d.land_ownership) score += 20
        return Math.min(100, score)
    }

    const handleNext = async () => {
        if (!validate()) return
        if (step < 4) { setStep(step + 1); return }
        // Step 4 — submit to Supabase
        setSaving(true)
        const score = calcPovertyScore()
        const row = {
            uid: uid || 'anon_' + Date.now(),
            name: d.name, mobile: d.mobile, aadhaar: d.aadhaar.replace(/\s/g, ''),
            trade: d.trade, skills: d.skills, district: d.district, pincode: d.pincode,
            lat: d.lat, lng: d.lng, availability: d.availability,
            monthly_income: Number(d.monthly_income), family_size: Number(d.family_size),
            housing_type: d.housing_type, land_ownership: d.land_ownership,
            poverty_score: score, profile_complete: 100,
        }
        const { error } = await supabase.from('workers').upsert(row, { onConflict: 'uid' })
        setSaving(false)
        if (error) { toast.error(error.message || 'Failed to save'); return }
        toast.success('Registration complete! Poverty score: ' + score)
        navigate('/worker/dashboard')
    }

    const detectGPS = () => {
        navigator.geolocation?.getCurrentPosition(
            pos => up('lat', pos.coords.latitude) || up('lng', pos.coords.longitude),
            () => toast.warning('Could not detect location')
        )
    }

    const progress = ((step - 1) / 4) * 100

    return (
        <div className="max-w-[1100px] mx-auto px-4 py-12">
            <div className="max-w-[632px]">
                <p className="text-text-secondary text-base">Step {step} of 4</p>
                <h1 style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }} className="mb-2">Register as a worker</h1>
                {/* Progress */}
                <div className="flex gap-2 mb-8 mt-4">
                    {[1, 2, 3, 4].map(s => (
                        <div key={s} className={`h-2 flex-1 ${s <= step ? 'bg-primary' : 'bg-border'} transition-colors`} />
                    ))}
                </div>

                {step === 1 && <>
                    <h2 className="text-[1.5rem] font-bold mb-6">Personal Details</h2>
                    <div className="mb-5">
                        <label className="form-label">Full Name</label>
                        {errors.name && <p className="text-error font-bold text-sm mb-1">⚠ {errors.name}</p>}
                        <input className={`form-input ${errors.name ? 'error' : ''}`} value={d.name} onChange={e => up('name', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-5">
                        <div>
                            <label className="form-label">Age</label>
                            {errors.age && <p className="text-error font-bold text-sm mb-1">⚠ {errors.age}</p>}
                            <input type="number" className={`form-input ${errors.age ? 'error' : ''}`} value={d.age} onChange={e => up('age', e.target.value)} min={14} max={80} />
                        </div>
                        <div>
                            <label className="form-label">Gender</label>
                            {errors.gender && <p className="text-error font-bold text-sm mb-1">⚠ {errors.gender}</p>}
                            <select className="form-select" value={d.gender} onChange={e => up('gender', e.target.value)}>
                                <option value="">Select</option><option>Male</option><option>Female</option><option>Other</option>
                            </select>
                        </div>
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Mobile Number</label>
                        {errors.mobile && <p className="text-error font-bold text-sm mb-1">⚠ {errors.mobile}</p>}
                        <input type="tel" className={`form-input max-w-sm ${errors.mobile ? 'error' : ''}`} maxLength={10} value={d.mobile} onChange={e => up('mobile', e.target.value)} readOnly={!!uid} />
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Aadhaar Number</label>
                        <p className="text-text-secondary text-sm mb-1">12-digit number</p>
                        {errors.aadhaar && <p className="text-error font-bold text-sm mb-1">⚠ {errors.aadhaar}</p>}
                        <input className={`form-input max-w-sm ${errors.aadhaar ? 'error' : ''}`} maxLength={14} placeholder="0000 0000 0000" value={d.aadhaar} onChange={e => up('aadhaar', e.target.value)} />
                    </div>
                </>}

                {step === 2 && <>
                    <h2 className="text-[1.5rem] font-bold mb-6">Skills &amp; Trade</h2>
                    <div className="mb-5">
                        <label className="form-label">Primary Trade</label>
                        {errors.trade && <p className="text-error font-bold text-sm mb-1">⚠ {errors.trade}</p>}
                        <select className="form-select max-w-sm" value={d.trade} onChange={e => up('trade', e.target.value)}>
                            <option value="">Select trade</option>
                            {TRADES.map(t => <option key={t}>{t}</option>)}
                        </select>
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Secondary Skills</label>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                            {TRADES.map(s => (
                                <label key={s} className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" checked={d.skills.includes(s)} onChange={() => up('skills', d.skills.includes(s) ? d.skills.filter(x => x !== s) : [...d.skills, s])} className="w-5 h-5 accent-primary" />
                                    <span className="text-base">{s}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Years of Experience</label>
                        <input type="number" className="form-input max-w-[150px]" min={0} max={50} value={d.experience} onChange={e => up('experience', e.target.value)} />
                    </div>
                </>}

                {step === 3 && <>
                    <h2 className="text-[1.5rem] font-bold mb-6">Location &amp; Availability</h2>
                    <div className="mb-5">
                        <label className="form-label">Current District</label>
                        {errors.district && <p className="text-error font-bold text-sm mb-1">⚠ {errors.district}</p>}
                        <input className={`form-input max-w-sm ${errors.district ? 'error' : ''}`} value={d.district} onChange={e => up('district', e.target.value)} />
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Pincode</label>
                        {errors.pincode && <p className="text-error font-bold text-sm mb-1">⚠ {errors.pincode}</p>}
                        <input className={`form-input max-w-[200px] ${errors.pincode ? 'error' : ''}`} maxLength={6} value={d.pincode} onChange={e => up('pincode', e.target.value)} />
                    </div>
                    <div className="mb-5">
                        <button type="button" className="btn-outline" onClick={detectGPS}>📍 Detect My Location</button>
                        {d.lat && <p className="text-sm text-text-secondary mt-2">GPS: {d.lat.toFixed(4)}, {d.lng?.toFixed(4)}</p>}
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Availability</label>
                        <div className="flex gap-2 mt-2">
                            {['Daily', 'Weekly', 'On-Call'].map(a => (
                                <button key={a} type="button" onClick={() => up('availability', a)}
                                    className={`px-4 py-2 text-base font-bold cursor-pointer border-2 ${d.availability === a ? 'bg-primary text-white border-primary' : 'bg-white text-text-primary border-border-dark'}`}
                                >{a}</button>
                            ))}
                        </div>
                    </div>
                </>}

                {step === 4 && <>
                    <h2 className="text-[1.5rem] font-bold mb-6">Income &amp; Household</h2>
                    <div className="mb-5">
                        <label className="form-label">Monthly Household Income (₹)</label>
                        {errors.monthly_income && <p className="text-error font-bold text-sm mb-1">⚠ {errors.monthly_income}</p>}
                        <input type="number" className={`form-input max-w-[250px] ${errors.monthly_income ? 'error' : ''}`} min={0} value={d.monthly_income} onChange={e => up('monthly_income', e.target.value)} />
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Family Size</label>
                        {errors.family_size && <p className="text-error font-bold text-sm mb-1">⚠ {errors.family_size}</p>}
                        <input type="number" className={`form-input max-w-[150px] ${errors.family_size ? 'error' : ''}`} min={1} max={20} value={d.family_size} onChange={e => up('family_size', e.target.value)} />
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Housing Type</label>
                        {['Owned', 'Rented', 'Homeless'].map(h => (
                            <label key={h} className="flex items-center gap-3 cursor-pointer mt-2">
                                <input type="radio" name="housing" value={h} checked={d.housing_type === h} onChange={e => up('housing_type', e.target.value)} className="w-5 h-5 accent-primary" />
                                <span className="text-[1.1875rem]">{h}</span>
                            </label>
                        ))}
                    </div>
                    <div className="mb-5">
                        <label className="form-label">Do you own land?</label>
                        {['Yes', 'No'].map(v => (
                            <label key={v} className="flex items-center gap-3 cursor-pointer mt-2">
                                <input type="radio" name="land" value={v} checked={(v === 'Yes') === d.land_ownership} onChange={() => up('land_ownership', v === 'Yes')} className="w-5 h-5 accent-primary" />
                                <span className="text-[1.1875rem]">{v}</span>
                            </label>
                        ))}
                    </div>
                </>}

                <div className="flex gap-4 mt-8">
                    {step > 1 && <button type="button" className="btn-outline" onClick={() => setStep(step - 1)}>← Back</button>}
                    <button type="button" className="btn-primary" onClick={handleNext} disabled={saving}>
                        {saving ? 'Saving...' : step < 4 ? 'Next →' : 'Complete Registration →'}
                    </button>
                </div>
            </div>
        </div>
    )
}
