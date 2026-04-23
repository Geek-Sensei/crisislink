import { AlertTriangle, RotateCcw } from 'lucide-react'
import { useNavigate, useRouteError } from 'react-router-dom'

export default function RouteError() {
  const error = useRouteError()
  const navigate = useNavigate()
  return (
    <main className="flex min-h-screen items-center justify-center bg-light1 px-6">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-critical-bg text-critical">
            <AlertTriangle size={24} />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Something broke</h1>
            <p className="text-sm text-text-secondary">We caught the error and kept the app on its feet.</p>
          </div>
        </div>
        <pre className="mt-5 whitespace-pre-wrap rounded-md bg-slate-50 p-4 text-sm text-text-secondary">{error instanceof Error ? error.message : 'Unknown route error'}</pre>
        <button onClick={() => navigate(0)} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-hotel font-semibold text-white">
          <RotateCcw size={16} /> Reload page
        </button>
      </div>
    </main>
  )
}
