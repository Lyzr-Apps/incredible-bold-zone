'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Copy, Download, Loader } from 'lucide-react'
import parseLLMJson from '@/utils/jsonParser'

interface PoemResponse {
  result: {
    poem: string
    style: string
    topic: string
    line_count: number
    metadata: {
      generation_time: string
      style_description: string
    }
  }
  confidence: number
  metadata: {
    processing_time: string
    sources_used: string[]
  }
}

const STYLES = ['Classic', 'Modern', 'Romantic', 'Haiku', 'Free Verse', 'Sonnet']

export default function HomePage() {
  const [topic, setTopic] = useState('')
  const [style, setStyle] = useState('Modern')
  const [poem, setPoem] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [generatedData, setGeneratedData] = useState<PoemResponse | null>(null)
  const [copied, setCopied] = useState(false)

  async function handleGeneratePoem(e: React.FormEvent) {
    e.preventDefault()

    if (!topic.trim()) {
      setError('Please enter a poem topic')
      return
    }

    setLoading(true)
    setError('')
    setPoem('')
    setGeneratedData(null)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Generate a ${style} poem about "${topic}". The poem should have proper line breaks and be creative and engaging.`,
          agent_id: '68fbe014be2defc486f4524b'
        })
      })

      if (!response.ok) {
        throw new Error('Failed to generate poem')
      }

      const result = await response.json()

      if (result.success && result.response) {
        const parsed = parseLLMJson(result.response, null) as PoemResponse

        if (parsed && parsed.result && parsed.result.poem) {
          setPoem(parsed.result.poem)
          setGeneratedData(parsed)
        } else {
          setError('Invalid response format from agent')
        }
      } else {
        setError(result.error || 'Failed to generate poem')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  function handleCopyPoem() {
    navigator.clipboard.writeText(poem)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleDownloadPoem() {
    const element = document.createElement('a')
    const file = new Blob([poem], { type: 'text/plain' })
    element.href = URL.createObjectURL(file)
    element.download = `poem-${Date.now()}.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-slate-900 mb-2">Poem Generator</h1>
          <p className="text-slate-600">Create beautiful poems on any topic</p>
        </div>

        {/* Input Section */}
        <Card className="p-8 mb-6 shadow-lg">
          <form onSubmit={handleGeneratePoem} className="space-y-6">
            {/* Topic Input */}
            <div>
              <Input
                type="text"
                placeholder="Enter your poem topic…"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="text-lg h-12 placeholder:text-slate-400"
                disabled={loading}
              />
            </div>

            {/* Style Selector */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Poetry Style
              </label>
              <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
                {STYLES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStyle(s)}
                    disabled={loading}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      style === s
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    } ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <Button
              type="submit"
              disabled={loading || !topic.trim()}
              className="w-full h-12 text-base font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader className="w-5 h-5 animate-spin" />
                  Generating...
                </span>
              ) : (
                'Generate Poem'
              )}
            </Button>
          </form>
        </Card>

        {/* Error Message */}
        {error && (
          <Card className="p-4 mb-6 bg-red-50 border-red-200">
            <p className="text-red-700 text-sm">{error}</p>
          </Card>
        )}

        {/* Poem Output */}
        {poem && (
          <Card className="p-8 shadow-lg bg-white">
            <div className="prose prose-sm max-w-none mb-6">
              <div className="whitespace-pre-wrap text-slate-800 leading-relaxed font-serif text-lg">
                {poem}
              </div>
            </div>

            {/* Metadata */}
            {generatedData && (
              <div className="border-t border-slate-200 pt-4 mb-6 text-xs text-slate-500 space-y-1">
                <p>Style: <span className="font-medium text-slate-700">{generatedData.result.style}</span></p>
                <p>Lines: <span className="font-medium text-slate-700">{generatedData.result.line_count}</span></p>
                <p>Generation Time: <span className="font-medium text-slate-700">{generatedData.result.metadata.generation_time}</span></p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={handleCopyPoem}
                variant="outline"
                className="flex-1 flex items-center justify-center gap-2 h-10"
              >
                <Copy className="w-4 h-4" />
                {copied ? 'Copied!' : 'Copy Poem'}
              </Button>
              <Button
                onClick={handleDownloadPoem}
                variant="outline"
                className="flex-1 flex items-center justify-center gap-2 h-10"
              >
                <Download className="w-4 h-4" />
                Download
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
