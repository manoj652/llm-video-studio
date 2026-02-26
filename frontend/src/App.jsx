import React, { useState } from 'react'
import { Video, Loader2 } from 'lucide-react'
import axios from 'axios'

function App() {
  const [prompt, setPrompt] = useState('')
  const [duration, setDuration] = useState(15)
  const [resolution, setResolution] = useState('720p')
  const [loading, setLoading] = useState(false)
  const [videoUrl, setVideoUrl] = useState('')
  const [script, setScript] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setVideoUrl('')
    setScript('')

    try {
      const response = await axios.post('/generate-video', {
        prompt,
        duration_seconds: duration,
        resolution
      })

      setVideoUrl(response.data.video_url)
      setScript(response.data.script)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate video')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <div className="flex justify-center items-center gap-3 mb-4">
            <Video className="w-12 h-12 text-white" />
            <h1 className="text-5xl font-bold text-white">LLM Video Studio</h1>
          </div>
          <p className="text-xl text-purple-200">
            Transform your ideas into cinematic videos with AI
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-white text-sm font-semibold mb-2">
                  Describe your video
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="A majestic sunrise over a futuristic city with flying cars..."
                  className="w-full h-32 px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Duration: {duration} seconds
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    value={duration}
                    onChange={(e) => setDuration(parseInt(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-purple-200 mt-1">
                    <span>5s</span>
                    <span>30s</span>
                  </div>
                </div>

                <div>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Resolution
                  </label>
                  <select
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="720p">720p HD</option>
                    <option value="1080p">1080p Full HD</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !prompt}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-4 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-3 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Generating your video...</span>
                  </>
                ) : (
                  <>
                    <Video className="w-5 h-5" />
                    <span>Generate Video</span>
                  </>
                )}
              </button>
            </form>

            {error && (
              <div className="mt-6 p-4 bg-red-500/20 border border-red-500 rounded-lg">
                <p className="text-red-200">{error}</p>
              </div>
            )}

            {script && (
              <div className="mt-6 p-6 bg-white/10 rounded-lg border border-white/20">
                <h3 className="text-white text-lg font-semibold mb-3">Generated Script</h3>
                <p className="text-purple-100 leading-relaxed">{script}</p>
              </div>
            )}

            {videoUrl && (
              <div className="mt-6">
                <h3 className="text-white text-lg font-semibold mb-3">Your Video</h3>
                <div className="bg-black rounded-lg overflow-hidden">
                  <video
                    src={videoUrl}
                    controls
                    className="w-full"
                    autoPlay
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App