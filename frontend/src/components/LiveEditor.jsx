import { useState, useContext } from 'react'
import axios from 'axios'
import { AuthContext } from '../context/AuthContext'

export default function LiveEditor({ resumeText, jdText, onRescore, isRescoring }) {
  const { token } = useContext(AuthContext)
  const [text, setText] = useState(resumeText)

  const handleRescore = async () => {
    if (!text || !jdText || !token) return
    try {
      const res = await axios.post('http://localhost:8000/api/review-raw', {
        resume_text: text,
        job_description: jdText
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      onRescore(res.data)
    } catch (err) {
      console.error("Error during rescore:", err)
      alert("Failed to rescore. Please try again.")
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">Live Editor</h2>
        <button 
          onClick={handleRescore}
          disabled={isRescoring || text === resumeText}
          className="px-4 py-2 bg-primary text-white font-medium rounded hover:bg-primary-dark disabled:opacity-50 transition-colors"
        >
          {isRescoring ? 'Rescoring...' : 'Re-Score Resume'}
        </button>
      </div>
      <p className="text-sm text-gray-500 mb-4">
        Edit your resume text directly below based on the feedback, then re-score instantly.
      </p>
      <textarea
        className="flex-grow w-full p-4 border border-gray-300 rounded font-mono text-sm focus:ring-primary focus:border-primary resize-none min-h-[400px]"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
    </div>
  )
}
