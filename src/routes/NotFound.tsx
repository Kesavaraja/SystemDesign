import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="text-6xl font-bold text-muted">404</h1>
      <p className="mt-4 text-muted">That page doesn't exist on the ladder.</p>
      <Link to="/" className="btn mt-6">
        Back home
      </Link>
    </div>
  )
}
