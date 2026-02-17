import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'

export function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        <h1 className="mb-4 text-9xl font-bold text-primary-500">404</h1>
        <h2 className="mb-4 text-gray-900">Page Not Found</h2>
        <p className="mb-8 text-gray-600">Sorry, the page you're looking for doesn't exist.</p>
        <Link to="/" className="btn-primary inline-flex items-center px-8 py-3">
          <Home className="mr-2 h-5 w-5" />
          Back to Home
        </Link>
      </div>
    </div>
  )
}

export default NotFound
