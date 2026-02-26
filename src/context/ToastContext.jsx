import { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([])

    const addToast = useCallback((message, type = 'success') => {
        const id = Date.now()
        setToasts(t => [...t, { id, message, type }])
        setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000)
    }, [])

    const success = useCallback((msg) => addToast(msg, 'success'), [addToast])
    const error = useCallback((msg) => addToast(msg, 'error'), [addToast])
    const warning = useCallback((msg) => addToast(msg, 'warning'), [addToast])

    return (
        <ToastContext.Provider value={{ success, error, warning }}>
            {children}
            <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm">
                {toasts.map(t => (
                    <div
                        key={t.id}
                        className={`p-4 border-l-4 text-base font-bold animate-slide-in ${t.type === 'success' ? 'bg-[#cce2d8] border-[#00703c] text-[#005a30]' :
                                t.type === 'error' ? 'bg-[#f6d7d2] border-[#d4351c] text-[#942514]' :
                                    'bg-[#fff7bf] border-[#fd0] text-[#594d00]'
                            }`}
                    >
                        {t.message}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    )
}

export function useToast() {
    const ctx = useContext(ToastContext)
    if (!ctx) throw new Error('useToast must be used within ToastProvider')
    return ctx
}
