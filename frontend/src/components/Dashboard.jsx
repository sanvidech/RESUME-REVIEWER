import { useState, useEffect, useContext } from 'react'
import axios from 'axios'
import { AuthContext } from '../context/AuthContext'
import ReviewResults from './ReviewResults'

export default function Dashboard() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedScore, setSelectedScore] = useState(null)
  const { token } = useContext(AuthContext)

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/history', {
          headers: { Authorization: `Bearer ${token}` }
        })
        setHistory(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    if (token) fetchHistory()
  }, [token])

  if (loading) return <div className="text-center mt-10">Loading history...</div>

  if (selectedScore) {
    return (
      <div>
        <button onClick={() => setSelectedScore(null)} className="mb-4 text-primary hover:underline">
          &larr; Back to History
        </button>
        <ReviewResults results={{
          id: selectedScore.id,
          overall_score: selectedScore.overall_score,
          keyword_score: selectedScore.keyword_score,
          semantic_score: selectedScore.semantic_score,
          llm_score: selectedScore.llm_score,
          llm_details: selectedScore.feedback
        }} />
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
      <h2 className="text-xl font-bold text-gray-800 mb-6">Your Past Reviews</h2>
      {history.length === 0 ? (
        <p className="text-gray-500">No reviews yet. Submit a resume to get started!</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-3 px-4 font-semibold text-gray-700">Date</th>
                <th className="py-3 px-4 font-semibold text-gray-700">Resume</th>
                <th className="py-3 px-4 font-semibold text-gray-700">Overall Score</th>
                <th className="py-3 px-4 font-semibold text-gray-700">Action</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {new Date(item.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-800 font-medium">
                    {item.filename}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-sm font-bold text-white ${item.overall_score >= 80 ? 'bg-green-500' : item.overall_score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}>
                      {item.overall_score}%
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button 
                      onClick={() => setSelectedScore(item)}
                      className="text-primary hover:text-primary-dark text-sm font-medium"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
