import { useState, useContext } from 'react'
import axios from 'axios'
import ReviewForm from './components/ReviewForm'
import ReviewResults from './components/ReviewResults'
import AuthForms from './components/AuthForms'
import Dashboard from './components/Dashboard'
import LiveEditor from './components/LiveEditor'
import { AuthProvider, AuthContext } from './context/AuthContext'

function MainContent() {
  const { user, token, logout } = useContext(AuthContext)
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [view, setView] = useState('new') // 'new' or 'history'
  const [leftTab, setLeftTab] = useState('upload') // 'upload' or 'editor'

  if (!user) {
    return <AuthForms />
  }

  const handleReview = async (file, jobDescription) => {
    setLoading(true)
    setError(null)
    setResults(null)

    const formData = new FormData()
    formData.append('resume', file)
    formData.append('job_description', jobDescription)

    try {
      const response = await axios.post('http://localhost:8000/api/review', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      })
      setResults(response.data)
      setLeftTab('editor')
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.detail || 'An error occurred during the review.')
    } finally {
      setLoading(false)
    }
  }

  const handleRescore = (newResults) => {
    setResults(newResults)
    setLoading(false)
  }

  return (
    <div className="min-h-screen p-8 max-w-6xl mx-auto">
      <header className="mb-10 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-gray-800">AI Resume Reviewer</h1>
          <p className="text-gray-600 mt-2">Upload your resume and a job description to get instant feedback.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => { setView('new'); setResults(null); setLeftTab('upload'); }}
            className={`px-4 py-2 rounded font-medium ${view === 'new' ? 'bg-gray-200 text-gray-800' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            New Review
          </button>
          <button 
            onClick={() => setView('history')}
            className={`px-4 py-2 rounded font-medium ${view === 'history' ? 'bg-gray-200 text-gray-800' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            History
          </button>
          <button 
            onClick={logout}
            className="px-4 py-2 rounded font-medium text-red-600 hover:bg-red-50 border border-red-200"
          >
            Logout
          </button>
        </div>
      </header>

      {view === 'history' ? (
        <Dashboard />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Side: Upload or Editor */}
          <div className="flex flex-col h-full">
            {results && results.raw_resume_text && (
              <div className="flex mb-4 bg-gray-200 p-1 rounded-lg w-fit">
                <button 
                  onClick={() => setLeftTab('upload')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium ${leftTab === 'upload' ? 'bg-white text-gray-800 shadow' : 'text-gray-600 hover:text-gray-800'}`}
                >
                  Upload New
                </button>
                <button 
                  onClick={() => setLeftTab('editor')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium ${leftTab === 'editor' ? 'bg-white text-gray-800 shadow' : 'text-gray-600 hover:text-gray-800'}`}
                >
                  Live Editor
                </button>
              </div>
            )}

            {leftTab === 'upload' || !results ? (
              <>
                <ReviewForm onSubmit={handleReview} isLoading={loading} />
                {error && (
                  <div className="mt-4 p-4 bg-red-100 text-red-700 rounded-lg shadow">
                    {error}
                  </div>
                )}
              </>
            ) : (
              <LiveEditor 
                resumeText={results.raw_resume_text} 
                jdText={results.raw_jd_text} 
                onRescore={handleRescore}
                isRescoring={loading}
              />
            )}
          </div>
          
          {/* Right Side: Results */}
          <div>
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full bg-white rounded-xl shadow-md p-8 border border-gray-100 min-h-[400px]">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary"></div>
                <p className="mt-6 text-gray-500 font-medium animate-pulse">Analyzing resume against job description...</p>
              </div>
            ) : results ? (
              <ReviewResults results={results} />
            ) : (
              <div className="flex flex-col items-center justify-center h-full bg-white rounded-xl shadow-md p-8 border border-gray-100 min-h-[400px]">
                <div className="text-gray-300 mb-4">
                  <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                </div>
                <p className="text-gray-500 text-center">Results will appear here after the review is complete.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  )
}

export default App
