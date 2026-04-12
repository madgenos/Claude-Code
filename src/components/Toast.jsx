import { useEffect } from 'react'
import { CheckCircle, XCircle, X } from 'lucide-react'

export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(onDismiss, 5000)
    return () => clearTimeout(t)
  }, [toast, onDismiss])

  if (!toast) return null

  const isSuccess = toast.type === 'success'

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-[100] animate-slide-up sm:max-w-sm sm:w-full">
      <div className={`flex items-start gap-3 p-4 rounded-2xl shadow-2xl border ${
        isSuccess
          ? 'bg-emerald-900/90 border-emerald-700 text-emerald-100'
          : 'bg-red-900/90 border-red-700 text-red-100'
      } backdrop-blur-md`}>
        {isSuccess
          ? <CheckCircle size={20} className="text-emerald-400 flex-shrink-0 mt-0.5" />
          : <XCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
        }
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm">{toast.title}</p>
          {toast.message && (
            <p className="text-xs mt-0.5 opacity-80 whitespace-pre-line">{toast.message}</p>
          )}
        </div>
        <button
          onClick={onDismiss}
          className="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity p-0.5"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
