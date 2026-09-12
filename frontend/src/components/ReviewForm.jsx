import { useState } from 'react'
import { UploadCloud } from 'lucide-react'

export default function ReviewForm({ onSubmit, isLoading }) {
  const [file, setFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (file && jobDescription) {
      onSubmit(file, jobDescription)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6 border border-gray-100 flex flex-col gap-6">
      
      {/* File Upload Section */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Resume (PDF only)</label>
        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-primary transition-colors bg-gray-50 relative">
          <div className="space-y-2 text-center flex flex-col items-center">
            <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
            <div className="flex text-sm text-gray-600">
              <label
                htmlFor="file-upload"
                className="relative cursor-pointer bg-white rounded-md font-medium text-primary hover:text-primary-dark focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary px-2"
              >
                <span>Upload a file</span>
                <input id="file-upload" name="file-upload" type="file" accept=".pdf" className="sr-only" onChange={handleFileChange} required />
              </label>
            </div>
            <p className="text-xs text-gray-500">PDF up to 10MB</p>
            {file && (
              <div className="mt-4 p-2 bg-blue-50 text-blue-800 text-sm rounded border border-blue-200">
                Selected: <span className="font-semibold">{file.name}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* JD Textarea Section */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2" htmlFor="job-description">
          Job Description
        </label>
        <textarea
          id="job-description"
          rows={8}
          className="shadow-sm p-3 block w-full focus:ring-primary focus:border-primary sm:text-sm border-gray-300 rounded-md border"
          placeholder="Paste the full job description here..."
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          required
        />
      </div>

      <button
        type="submit"
        disabled={isLoading || !file || !jobDescription}
        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? 'Analyzing...' : 'Review Resume'}
      </button>
    </form>
  )
}
