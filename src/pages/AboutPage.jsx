import { useState } from 'react'

const FAQ = [
    { q: 'What is DailyWork?', a: 'DailyWork is a government-backed digital platform that connects daily wage workers with local job opportunities while ensuring every household can access the welfare schemes they deserve.' },
    { q: 'How do I register as a worker?', a: 'Click "Register" on the home page or sign-in page. You\'ll complete a simple 4-step form with your personal details, trade/skills, location, and household information. All you need is a mobile number and Aadhaar.' },
    { q: 'Is DailyWork free to use?', a: 'Yes, DailyWork is completely free for workers. Employers may be subject to nominal listing fees in the future, but the platform is currently free for all users.' },
    { q: 'How does the poverty score work?', a: 'Your poverty vulnerability score (0-100) is calculated based on your household income, family size, housing type, and land ownership. This helps the government identify households that need support and match you with eligible welfare schemes.' },
    { q: 'How do I apply for government schemes?', a: 'Navigate to the "Schemes" section and complete the 5-question eligibility questionnaire. DailyWork will automatically match you with schemes you may be eligible for, with direct links to apply.' },
    { q: 'How do employers post jobs?', a: 'Employers can sign in with their email, then click "Post a New Job" from the dashboard. Fill in the job details including trade, location, pay rate, and duration. The minimum daily pay is ₹400 as per state regulations.' },
    { q: 'Is my data safe?', a: 'Yes. DailyWork follows Government of India data protection guidelines. Your Aadhaar and personal information are encrypted and only shared with authorized government agencies for scheme verification.' },
]

export default function AboutPage() {
    const [openFaq, setOpenFaq] = useState(null)

    return (
        <div className="max-w-[960px] mx-auto px-4 py-10">
            <div className="max-w-[632px]">
                <h1 className="text-4xl font-bold mb-6">About DailyWork</h1>

                <p className="text-lg mb-4">DailyWork is a digital platform designed to bridge the gap between daily wage workers and employment opportunities across India. Built as a government initiative, it simultaneously helps identify and support poor households through real data and welfare scheme access.</p>

                <p className="text-lg mb-4">Our mission is to ensure that every worker finds regular employment, earns a fair wage, and has access to the social protection schemes they deserve. By digitising the daily wage labour market, we create transparency for workers, efficiency for employers, and actionable data for government agencies.</p>

                <p className="text-lg mb-8">Since launch, DailyWork has registered over 1.2 lakh workers, facilitated 38,000+ job completions, and helped 15,000+ workers access government welfare schemes.</p>

                <hr className="border-border my-8" />

                <h2 className="text-3xl font-bold mb-6" id="faq">Frequently Asked Questions</h2>

                <div className="border-t border-border">
                    {FAQ.map((item, i) => (
                        <div key={i} className="border-b border-border">
                            <button
                                className="w-full flex items-center justify-between py-4 text-left bg-transparent border-none cursor-pointer font-[inherit]"
                                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                aria-expanded={openFaq === i}
                            >
                                <span className="text-xl font-bold text-text-primary pr-4">{item.q}</span>
                                <span className="text-2xl font-bold flex-shrink-0 w-6 text-center transition-transform duration-200" style={{ transform: openFaq === i ? 'rotate(45deg)' : 'none' }}>+</span>
                            </button>
                            {openFaq === i && (
                                <div className="pb-4 text-lg text-text-secondary">
                                    {item.a}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <hr className="border-border my-8" />

                <h2 className="text-3xl font-bold mb-6" id="contact">Contact Support</h2>

                <div className="bg-surface p-6">
                    <dl className="space-y-4 text-lg">
                        <div>
                            <dt className="font-bold">Helpline</dt>
                            <dd className="text-text-secondary">1800-XXX-XXXX (Toll-free, 8am–8pm)</dd>
                        </div>
                        <div>
                            <dt className="font-bold">Email</dt>
                            <dd><a href="mailto:support@dailywork.gov.in">support@dailywork.gov.in</a></dd>
                        </div>
                        <div>
                            <dt className="font-bold">Office</dt>
                            <dd className="text-text-secondary">Ministry of Labour & Employment, Shram Shakti Bhawan, Rafi Marg, New Delhi – 110001</dd>
                        </div>
                    </dl>
                </div>
            </div>
        </div>
    )
}
