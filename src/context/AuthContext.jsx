import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth'
import { auth, supabase } from '../config/services'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null)
    const [role, setRole] = useState(null)
    const [uid, setUid] = useState(null)
    const [loading, setLoading] = useState(true)

    // Check for existing Supabase session on mount
    useEffect(() => {
        const init = async () => {
            // Check Supabase session first (employer/admin)
            const { data: { session } } = await supabase.auth.getSession()
            if (session?.user) {
                const savedRole = localStorage.getItem('dailywork_role')
                setCurrentUser(session.user)
                setUid(session.user.id)
                setRole(savedRole || 'employer')
                setLoading(false)
                return
            }

            // Check Firebase auth state (worker)
            const unsubscribe = onAuthStateChanged(auth, (user) => {
                if (user) {
                    setCurrentUser(user)
                    setUid(user.uid)
                    setRole('worker')
                    localStorage.setItem('dailywork_role', 'worker')
                }
                setLoading(false)
            })

            return () => unsubscribe()
        }

        init()

        // Listen for Supabase auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' && session?.user) {
                const savedRole = localStorage.getItem('dailywork_role')
                setCurrentUser(session.user)
                setUid(session.user.id)
                setRole(savedRole || 'employer')
            }
            if (event === 'SIGNED_OUT') {
                setCurrentUser(null)
                setUid(null)
                setRole(null)
                localStorage.removeItem('dailywork_role')
            }
        })

        return () => subscription?.unsubscribe()
    }, [])

    const loginWorker = useCallback((firebaseUser) => {
        setCurrentUser(firebaseUser)
        setUid(firebaseUser.uid)
        setRole('worker')
        localStorage.setItem('dailywork_role', 'worker')
    }, [])

    const loginEmployer = useCallback((supabaseUser) => {
        setCurrentUser(supabaseUser)
        setUid(supabaseUser.id)
        setRole('employer')
        localStorage.setItem('dailywork_role', 'employer')
    }, [])

    const loginAdmin = useCallback((supabaseUser) => {
        setCurrentUser(supabaseUser)
        setUid(supabaseUser.id)
        setRole('admin')
        localStorage.setItem('dailywork_role', 'admin')
    }, [])

    const logout = useCallback(async () => {
        try {
            if (role === 'worker') {
                await firebaseSignOut(auth)
            } else {
                await supabase.auth.signOut()
            }
        } catch (e) {
            console.error('Logout error:', e)
        }
        setCurrentUser(null)
        setUid(null)
        setRole(null)
        localStorage.removeItem('dailywork_role')
    }, [role])

    return (
        <AuthContext.Provider value={{ currentUser, role, uid, loading, loginWorker, loginEmployer, loginAdmin, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth must be used within AuthProvider')
    return ctx
}
