import { Link } from 'react-router-dom'

export default function RoleSelector() {
    return (
        <div className="max-w-[1100px] mx-auto px-4 py-16">
            <h1 style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.1 }} className="mb-3 text-center">Welcome to DailyWork</h1>
            <p className="text-text-secondary text-[1.1875rem] text-center mb-12">Select your role to continue</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
                <Link to="/worker/login" className="card text-center py-10 px-6 no-underline hover:border-l-primary-dark transition-colors group">
                    <div className="text-5xl mb-4">👷</div>
                    <h2 className="text-[1.5rem] font-bold text-text-primary mb-2 group-hover:text-primary">I am a Worker</h2>
                    <p className="text-text-secondary text-base">Find daily jobs and access welfare schemes</p>
                </Link>
                <Link to="/employer/login" className="card text-center py-10 px-6 no-underline hover:border-l-primary-dark transition-colors group">
                    <div className="text-5xl mb-4">🏢</div>
                    <h2 className="text-[1.5rem] font-bold text-text-primary mb-2 group-hover:text-primary">I am an Employer</h2>
                    <p className="text-text-secondary text-base">Post jobs and hire workers</p>
                </Link>
                <Link to="/admin/login" className="card text-center py-10 px-6 no-underline hover:border-l-primary-dark transition-colors group">
                    <div className="text-5xl mb-4">🏛️</div>
                    <h2 className="text-[1.5rem] font-bold text-text-primary mb-2 group-hover:text-primary">Government Login</h2>
                    <p className="text-text-secondary text-base">Access admin dashboard and reports</p>
                </Link>
            </div>
        </div>
    )
}
