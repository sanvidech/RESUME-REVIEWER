import { CheckCircle2, AlertCircle, TrendingUp, FileText } from 'lucide-react'
import { useState, useContext } from 'react'
import axios from 'axios'
import { AuthContext } from '../context/AuthContext'

export default function ReviewResults({ results }) {
  const { token } = useContext(AuthContext)
  const [coverLetter, setCoverLetter] = useState('')
  const [loadingLetter, setLoadingLetter] = useState(false)

  if (!results) return null

  const { id, overall_score, keyword_score, semantic_score, llm_score, llm_details } = results
  const { skills_fit, experience_fit, domain_fit, missing_skills, strengths, suggestions } = llm_details

  const generateLetter = async () => {
    if (!id || !token) return
    setLoadingLetter(true)
    try {
      const res = await axios.post(`http://localhost:8000/api/cover-letter/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setCoverLetter(res.data.cover_letter)
    } catch (err) {
      console.error("Error generating cover letter", err)
      setCoverLetter("Error generating cover letter. Please try again.")
    } finally {
      setLoadingLetter(false)
    }
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'bg-green-500'
    if (score >= 60) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  const ProgressBar = ({ label, score }) => (
    <div className="mb-4">
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm font-medium text-gray-700">{score}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div className={`h-2.5 rounded-full ${getScoreColor(score)}`} style={{ width: `${score}%` }}></div>
      </div>
    </div>
  )

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex flex-col gap-8 h-full">
      
      {/* Overview Section */}
      <div className="text-center pb-6 border-b border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-2">Overall Match</h2>
        <div className="relative inline-flex items-center justify-center w-24 h-24">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              className="text-gray-200 stroke-current"
              strokeWidth="8"
              cx="50"
              cy="50"
              r="40"
              fill="transparent"
            ></circle>
            <circle
              className={`${overall_score >= 80 ? 'text-green-500' : overall_score >= 60 ? 'text-yellow-500' : 'text-red-500'} stroke-current`}
              strokeWidth="8"
              strokeLinecap="round"
              cx="50"
              cy="50"
              r="40"
              fill="transparent"
              strokeDasharray="251.2"
              strokeDashoffset={251.2 - (251.2 * overall_score) / 100}
            ></circle>
          </svg>
          <span className="absolute text-2xl font-bold text-gray-800">{overall_score}%</span>
        </div>
        <p className="text-sm text-gray-500 mt-2">Powered by Keyword, Semantic & LLM matching</p>
      </div>

      {/* Engine Scoring Breakdown */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-gray-500" /> Engine Scoring
        </h3>
        <ProgressBar label="Keyword Match (30%)" score={keyword_score} />
        <ProgressBar label="Semantic Match (30%)" score={semantic_score} />
        <ProgressBar label="LLM Judgment (40%)" score={llm_score} />
      </div>

      {/* LLM Fit Breakdown */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-gray-500" /> Qualitative Fit (LLM)
        </h3>
        <ProgressBar label="Skills Fit" score={skills_fit} />
        <ProgressBar label="Experience Fit" score={experience_fit} />
        <ProgressBar label="Domain Fit" score={domain_fit} />
      </div>

      {/* Missing Skills */}
      {missing_skills?.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" /> Missing Required Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {missing_skills.map((skill, i) => (
              <span key={i} className="px-3 py-1 bg-red-100 text-red-700 text-sm font-medium rounded-full border border-red-200">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ATS Warnings */}
      {llm_details.ats_warnings?.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-500" /> ATS Compatibility Warnings
          </h3>
          <ul className="space-y-2">
            {llm_details.ats_warnings.map((warning, i) => (
              <li key={i} className="flex gap-2 text-sm text-orange-800 bg-orange-50 p-3 rounded border border-orange-200">
                <span className="mt-0.5">⚠️</span>
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Rewrite Suggestions */}
      {llm_details.rewrite_suggestions?.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-500" /> Resume Rewrite Suggestions
          </h3>
          <div className="space-y-4">
            {llm_details.rewrite_suggestions.map((rewrite, i) => (
              <div key={i} className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                <div className="mb-2">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Original:</span>
                  <p className="text-sm text-gray-700 line-through mt-1">{rewrite.original}</p>
                </div>
                <div className="mb-2">
                  <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">Suggested Rewrite:</span>
                  <p className="text-sm font-medium text-purple-900 mt-1">{rewrite.suggested}</p>
                </div>
                <div>
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Why:</span>
                  <p className="text-sm text-gray-600 italic mt-1">{rewrite.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strengths */}
      {strengths?.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" /> Key Strengths
          </h3>
          <ul className="space-y-2">
            {strengths.map((str, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-700">
                <span className="text-green-500 mt-0.5">•</span>
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Suggestions */}
      {suggestions?.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-blue-500" /> Actionable Suggestions
          </h3>
          <ul className="space-y-2">
            {suggestions.map((sug, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-700">
                <span className="text-blue-500 mt-0.5">→</span>
                <span>{sug}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {/* Cover Letter Generator */}
      {id && (
        <div className="mt-4 border-t border-gray-100 pt-6">
          <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-500" /> AI Cover Letter Generator
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Generate a custom cover letter based on your resume, the job description, and the gaps identified above.
          </p>
          
          {!coverLetter ? (
            <button 
              onClick={generateLetter}
              disabled={loadingLetter}
              className="px-4 py-2 bg-indigo-50 text-indigo-700 font-medium rounded hover:bg-indigo-100 border border-indigo-200 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {loadingLetter ? (
                <>
                  <div className="animate-spin h-4 w-4 border-b-2 border-indigo-700 rounded-full"></div>
                  Drafting Letter...
                </>
              ) : (
                'Draft Cover Letter'
              )}
            </button>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <textarea 
                className="w-full h-64 p-3 bg-white border border-gray-300 rounded text-sm text-gray-800 focus:ring-indigo-500 focus:border-indigo-500"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
              />
              <div className="mt-2 text-right">
                <button 
                  onClick={() => navigator.clipboard.writeText(coverLetter)}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
                >
                  Copy to Clipboard
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
