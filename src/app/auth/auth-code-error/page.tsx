export default function AuthCodeError() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-900">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-white mb-4">Authentication Error</h1>
        <p className="text-dark-300 mb-6">
          There was an error during authentication. Please try again.
        </p>
        <a
          href="/"
          className="px-6 py-3 bg-accent-purple hover:bg-accent-purple/80 text-white rounded-lg transition-colors"
        >
          Return Home
        </a>
      </div>
    </div>
  )
}
