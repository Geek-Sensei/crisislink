export default function LoadingSpinner({ dark = false }) {
  return <span className={`inline-block h-4 w-4 animate-spin rounded-full border-2 ${dark ? 'border-text-primary border-t-transparent' : 'border-white border-t-transparent'}`} />
}
