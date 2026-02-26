import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'

function Navbar() {
    const { currentUser, role, logout } = useAuth()
    const navigate = useNavigate()
    const [menuOpen, setMenuOpen] = useState(false)

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    const navLinks = currentUser ? (
        role === 'worker' ? [
            { to: '/worker/dashboard', label: 'Dashboard' },
            { to: '/jobs', label: 'Find Work' },
            { to: '/schemes', label: 'Welfare Schemes' },
        ] : role === 'employer' ? [
            { to: '/employer/dashboard', label: 'Dashboard' },
        ] : [
            { to: '/admin/dashboard', label: 'Dashboard' },
        ]
    ) : [
        { to: '/jobs', label: 'Find Work' },
        { to: '/schemes', label: 'Welfare Schemes' },
        { to: '/login', label: 'Login' },
    ]

    return (
        <header className="bg-primary-dark sticky top-0 z-50" style={{ height: 60 }}>
            <div className="max-w-[1100px] mx-auto px-4 flex items-center justify-between h-full">
                <Link to="/" className="text-white font-bold text-2xl no-underline hover:underline visited:text-white">
                    DailyWork
                </Link>
                <button
                    className="md:hidden text-white text-base underline bg-transparent border-none cursor-pointer font-[inherit]"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? 'Close' : 'Menu'}
                </button>
                <nav className={`${menuOpen ? 'flex' : 'hidden'} md:flex flex-col md:flex-row absolute md:static top-[60px] left-0 right-0 bg-primary-dark md:bg-transparent p-4 md:p-0 gap-3 md:gap-5 items-start md:items-center z-50`}>
                    {navLinks.map(l => (
                        <Link key={l.to} to={l.to}
                            className="text-white text-[1.1875rem] no-underline hover:underline visited:text-white"
                            onClick={() => setMenuOpen(false)}
                        >
                            {l.label}
                        </Link>
                    ))}
                    {currentUser && (
                        <button onClick={handleLogout}
                            className="text-white text-[1.1875rem] underline bg-transparent border-none cursor-pointer font-[inherit]"
                        >
                            Sign out
                        </button>
                    )}
                </nav>
            </div>
        </header>
    )
}

function Footer() {
    return (
        <footer className="bg-primary-dark pt-10 pb-6">
            <div className="max-w-[1100px] mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-white">
                    <div>
                        <h4 className="font-bold text-base mb-3 text-white">Platform</h4>
                        <ul className="list-none p-0 space-y-2">
                            <li><Link to="/jobs" className="text-white no-underline hover:underline visited:text-white">Find Work</Link></li>
                            <li><Link to="/schemes" className="text-white no-underline hover:underline visited:text-white">Welfare Schemes</Link></li>
                            <li><Link to="/about" className="text-white no-underline hover:underline visited:text-white">About</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-base mb-3 text-white">Legal</h4>
                        <ul className="list-none p-0 space-y-2">
                            <li><a href="#" className="text-white no-underline hover:underline visited:text-white">Privacy</a></li>
                            <li><a href="#" className="text-white no-underline hover:underline visited:text-white">Accessibility</a></li>
                            <li><a href="#" className="text-white no-underline hover:underline visited:text-white">Terms</a></li>
                        </ul>
                    </div>
                </div>
                <div className="mt-8 pt-4 border-t border-white/20 text-sm text-white/70">
                    Government of India Initiative · © 2026 DailyWork. All rights reserved.
                </div>
            </div>
        </footer>
    )
}

export default function Layout({ children }) {
    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
        </div>
    )
}
