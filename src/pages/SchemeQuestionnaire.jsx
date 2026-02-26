import { useState } from 'react'
import { supabase } from '../config/services'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const TRADES = ['Mason', 'Carpenter', 'Electrician', 'Plumber', 'Driver', 'Farm Labour', 'Domestic Help', 'Factory Worker', 'Painter', 'Welder', 'Tailor', 'Other']
const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman & Nicobar', 'Chandigarh', 'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry']

const SCHEMES = [
    { name: 'PM Awas Yojana', ministry: 'Ministry of Housing', benefit: 'Financial assistance for house construction', amount: 120000, applyUrl: 'https://pmaymis.gov.in', eligibility: { maxIncome: 10000, housingTypes: ['Renting', 'No permanent home'] } },
    { name: 'Ayushman Bharat', ministry: 'Ministry of Health', benefit: 'Health insurance cover up to ₹5 lakh per year', amount: 500000, applyUrl: 'https://pmjay.gov.in', eligibility: { maxIncome: 10000 } },
    { name: 'PM Jan Dhan Yojana', ministry: 'Ministry of Finance', benefit: 'Zero balance bank account with RuPay debit card', amount: 0, applyUrl: 'https://pmjdy.gov.in', eligibility: { maxIncome: 15000 } },
    { name: 'E-Shram Card', ministry: 'Ministry of Labour', benefit: '₹2 lakh accident insurance + scheme access', amount: 200000, applyUrl: 'https://eshram.gov.in', eligibility: { maxIncome: 15000, trades: ['all'] } },
    { name: 'PM Ujjwala Yojana', ministry: 'Ministry of Petroleum', benefit: 'Free LPG connection for cooking', amount: 1600, applyUrl: 'https://pmuy.gov.in', eligibility: { maxIncome: 10000 } },
    { name: 'MGNREGA', ministry: 'Ministry of Rural Development', benefit: 'Guaranteed 100 days of wage employment per year', amount: 40000, applyUrl: 'https://nrega.nic.in', eligibility: { maxIncome: 10000 } },
    { name: 'PM Shram Yogi Maan-dhan', ministry: 'Ministry of Labour', benefit: 'Pension of ₹3,000/month after age 60', amount: 3000, applyUrl: 'https://maandhan.in', eligibility: { maxIncome: 15000, trades: ['all'] } },
    { name: 'National Social Assistance Programme', ministry: 'Ministry of Rural Development', benefit: 'Monthly pension for elderly, widows, disabled', amount: 2000, applyUrl: 'https://nsap.nic.in', eligibility: { maxIncome: 5000 } },
    { name: 'Skill India — PMKVY', ministry: 'Ministry of Skill Development', benefit: 'Free skill training and certification', amount: 0, applyUrl: 'https://pmkvyofficial.org', eligibility: { maxIncome: 15000 } },
    { name: 'PM Kisan Samman Nidhi', ministry: 'Ministry of Agriculture', benefit: '₹6,000 per year direct cash transfer', amount: 6000, applyUrl: 'https://pmkisan.gov.in', eligibility: { maxIncome: 10000, trades: ['Farm Labour'] } },
]

const INCOME_OPTIONS = [{ label: 'Under ₹5,000', value: 4000 }, { label: '₹5,000 – ₹10,000', value: 7500 }, { label: 'Above ₹10,000', value: 12000 }]
const FAMILY_OPTIONS = [{ label: '1–3 people', value: 2 }, { label: '4–6 people', value: 5 }, { label: '7 or more', value: 8 }]
const HOUSING_OPTIONS = ['Own home', 'Renting', 'No permanent home']

export default function SchemeQuestionnaire() {
    const [step, setStep] = useState(1)
    const [ans, setAns] = useState({ income: null, family: null, trade: '', housing: '', state: '' })
    const [results, setResults] = useState(null)
    const { uid } = useAuth()
    const toast = useToast()

    const canNext = () => {
        if (step === 1) return ans.income !== null
        if (step === 2) return ans.family !== null
        if (step === 3) return ans.trade !== ''
        if (step === 4) return ans.housing !== ''
        if (step === 5) return ans.state !== ''
        return false
    }

    const next = () => {
        if (step < 5) { setStep(step + 1); return }
        const matched = SCHEMES.filter(s => {
            const e = s.eligibility
            if (e.maxIncome && ans.income > e.maxIncome) return false
            if (e.housingTypes && !e.housingTypes.includes(ans.housing)) return false
            if (e.trades && !e.trades.includes('all') && !e.trades.includes(ans.trade)) return false
            return true
        })
        setResults(matched)
    }

    const saveScheme = async (scheme) => {
        if (!uid) { toast.warning('Sign in to save schemes'); return }
        const { error } = await supabase.from('worker_schemes').insert({
            worker_id: uid, scheme_name: scheme.name, ministry: scheme.ministry, benefit_amount: scheme.amount,
        })
        if (error) { toast.error(error.message); return }
        toast.success(`${scheme.name} saved to your profile!`)
    }

    if (results) {
        return (
            <div className="max-w-[1100px] mx-auto px-4 py-10">
                <h1 style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }} className="mb-2">You may be eligible for {results.length} scheme{results.length !== 1 ? 's' : ''}</h1>
                <p className="text-text-secondary text-[1.1875rem] mb-8">Based on your answers</p>

                {results.length === 0 ? (
                    <div className="bg-white border border-border p-8 text-center">
                        <p className="text-text-secondary text-lg">No matching schemes found.</p>
                        <button className="btn-outline mt-4" onClick={() => { setResults(null); setStep(1) }}>Start Over</button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {results.map((s, i) => (
                            <div key={i} className="card">
                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                    <div className="flex-1">
                                        <h3 className="text-[1.375rem] font-bold mb-1">{s.name}</h3>
                                        <span className="tag tag-blue mb-2 inline-block">{s.ministry}</span>
                                        <p className="text-[1.1875rem] mb-3">{s.benefit}</p>
                                        <div className="flex gap-3 text-sm text-accent font-bold">
                                            <span>✓ Income eligible</span>
                                            {s.eligibility.housingTypes && <span>✓ Housing eligible</span>}
                                            {s.eligibility.trades && <span>✓ Trade eligible</span>}
                                        </div>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        {s.amount > 0 && <div className="text-2xl font-bold text-accent mb-3">₹{s.amount.toLocaleString('en-IN')}</div>}
                                        <div className="flex flex-col gap-2">
                                            <a href={s.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary text-sm py-2 px-4 no-underline">Apply Online →</a>
                                            <button className="btn-outline text-sm py-2 px-4" onClick={() => saveScheme(s)}>Save to Profile</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                <button className="btn-outline mt-8" onClick={() => { setResults(null); setStep(1) }}>← Start Over</button>
            </div>
        )
    }

    return (
        <div className="max-w-[1100px] mx-auto px-4 py-12">
            <div className="max-w-[632px]">
                <p className="text-text-secondary text-base">Question {step} of 5</p>
                <h1 style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }} className="mb-2">Find Eligible Schemes</h1>
                <div className="flex gap-2 mb-8 mt-4">
                    {[1, 2, 3, 4, 5].map(s => <div key={s} className={`h-2 flex-1 ${s <= step ? 'bg-primary' : 'bg-border'} transition-colors`} />)}
                </div>

                {step === 1 && <>
                    <h2 className="text-[1.5rem] font-bold mb-6">What is your monthly household income?</h2>
                    {INCOME_OPTIONS.map(o => (
                        <label key={o.value} className={`flex items-center gap-3 p-4 cursor-pointer border-2 mb-2 ${ans.income === o.value ? 'border-primary bg-info-bg' : 'border-border hover:border-primary'}`} style={{ minHeight: 44 }}>
                            <input type="radio" checked={ans.income === o.value} onChange={() => setAns(a => ({ ...a, income: o.value }))} className="w-5 h-5 accent-primary" />
                            <span className="text-[1.1875rem]">{o.label}</span>
                        </label>
                    ))}
                </>}

                {step === 2 && <>
                    <h2 className="text-[1.5rem] font-bold mb-6">How many people live in your household?</h2>
                    {FAMILY_OPTIONS.map(o => (
                        <label key={o.value} className={`flex items-center gap-3 p-4 cursor-pointer border-2 mb-2 ${ans.family === o.value ? 'border-primary bg-info-bg' : 'border-border hover:border-primary'}`} style={{ minHeight: 44 }}>
                            <input type="radio" checked={ans.family === o.value} onChange={() => setAns(a => ({ ...a, family: o.value }))} className="w-5 h-5 accent-primary" />
                            <span className="text-[1.1875rem]">{o.label}</span>
                        </label>
                    ))}
                </>}

                {step === 3 && <>
                    <h2 className="text-[1.5rem] font-bold mb-6">What is your primary work?</h2>
                    <select className="form-select max-w-sm" value={ans.trade} onChange={e => setAns(a => ({ ...a, trade: e.target.value }))}>
                        <option value="">Select trade</option>
                        {TRADES.map(t => <option key={t}>{t}</option>)}
                    </select>
                </>}

                {step === 4 && <>
                    <h2 className="text-[1.5rem] font-bold mb-6">What is your housing situation?</h2>
                    {HOUSING_OPTIONS.map(h => (
                        <label key={h} className={`flex items-center gap-3 p-4 cursor-pointer border-2 mb-2 ${ans.housing === h ? 'border-primary bg-info-bg' : 'border-border hover:border-primary'}`} style={{ minHeight: 44 }}>
                            <input type="radio" checked={ans.housing === h} onChange={() => setAns(a => ({ ...a, housing: h }))} className="w-5 h-5 accent-primary" />
                            <span className="text-[1.1875rem]">{h}</span>
                        </label>
                    ))}
                </>}

                {step === 5 && <>
                    <h2 className="text-[1.5rem] font-bold mb-6">Which state do you live in?</h2>
                    <select className="form-select max-w-sm" value={ans.state} onChange={e => setAns(a => ({ ...a, state: e.target.value }))}>
                        <option value="">Select state</option>
                        {STATES.map(s => <option key={s}>{s}</option>)}
                    </select>
                </>}

                <div className="flex gap-4 mt-8">
                    {step > 1 && <button className="btn-outline" onClick={() => setStep(step - 1)}>← Back</button>}
                    <button className="btn-primary" onClick={next} disabled={!canNext()}>{step < 5 ? 'Next →' : 'Find Schemes →'}</button>
                </div>
            </div>
        </div>
    )
}
