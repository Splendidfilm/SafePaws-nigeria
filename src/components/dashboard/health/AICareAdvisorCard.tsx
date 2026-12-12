'use client'

import { useState, useEffect } from 'react'
import {
  Sparkles,
  AlertTriangle,
  Sun,
  CloudRain,
  Wind,
  ShieldCheck,
  Utensils,
  Loader2,
  RefreshCw,
  ChevronRight,
} from 'lucide-react'

interface AICareAdvisorCardProps {
  animalId: string
  animalName: string
  species: string
  breed?: string | null
}

interface AdviceData {
  headline: string
  currentSeason: string
  seasonalAlerts: string[]
  nutritionTips: string[]
  preventativeCare: string[]
  warningSigns: string[]
}

export default function AICareAdvisorCard({
  animalId,
  animalName,
  species,
  breed,
}: AICareAdvisorCardProps) {
  const [advice, setAdvice] = useState<AdviceData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState(false)

  // Load cached advice from localStorage if available
  useEffect(() => {
    if (!animalId) return
    const cacheKey = `safepaws_ai_advice_${animalId}`
    const cached = localStorage.getItem(cacheKey)
    if (cached) {
      try {
        const parsed = JSON.parse(cached)
        // If cached within the last 7 days, reuse it
        if (Date.now() - parsed.timestamp < 7 * 24 * 60 * 60 * 1000) {
          setAdvice(parsed.data)
          return
        }
      } catch (e) {
        // Ignore parse error
      }
    }
  }, [animalId])

  async function fetchAdvice() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/ai/care-insights?animalId=${encodeURIComponent(animalId)}`)
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || 'Failed to generate care insights.')
      }

      if (data.advice) {
        setAdvice(data.advice)
        setExpanded(true)
        // Cache locally for 7 days to conserve free API quota
        const cacheKey = `safepaws_ai_advice_${animalId}`
        localStorage.setItem(
          cacheKey,
          JSON.stringify({
            timestamp: Date.now(),
            data: data.advice,
          })
        )
      }
    } catch (err: any) {
      console.error('Care insight error:', err)
      setError(err.message || 'Could not load advice.')
    } finally {
      setLoading(false)
    }
  }

  // Choose seasonal icon
  const seasonText = advice?.currentSeason || 'Nigeria Climate'
  const isRainy = seasonText.toLowerCase().includes('rain')
  const isHarmattan = seasonText.toLowerCase().includes('harmattan')

  return (
    <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-surface to-surface p-5 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Sparkles size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-text">
                Seasonal Care Advisor for {animalName}
              </h3>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                Gemini AI
              </span>
            </div>
            <p className="text-xs text-text-sub">
              Tailored veterinary insights for Nigerian weather and seasonal disease cycles.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchAdvice}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-surface px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/5 transition disabled:opacity-50"
        >
          {loading ? (
            <Loader2 size={13} className="animate-spin" />
          ) : advice ? (
            <RefreshCw size={13} />
          ) : (
            <Sparkles size={13} />
          )}
          {loading ? 'Generating...' : advice ? 'Update Advice' : 'Get AI Advice'}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          {error}
        </div>
      )}

      {/* When no advice has been generated yet */}
      {!advice && !loading && (
        <div className="flex flex-col items-center justify-center p-6 text-center space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            {isHarmattan ? <Wind size={20} /> : isRainy ? <CloudRain size={20} /> : <Sun size={20} />}
          </div>
          <p className="text-xs font-semibold text-text">
            Get personalized nutrition, vaccine, and seasonal care tips for {animalName}.
          </p>
          <button
            onClick={fetchAdvice}
            className="rounded-xl bg-primary px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-primary-hover transition"
          >
            Generate Care Advice
          </button>
        </div>
      )}

      {/* Active Advice Display */}
      {advice && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Season & Headline Banner */}
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5 flex items-start gap-3">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
              {isHarmattan ? <Wind size={15} /> : isRainy ? <CloudRain size={15} /> : <Sun size={15} />}
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary block">
                {advice.currentSeason}
              </span>
              <p className="text-xs font-bold text-text mt-0.5">{advice.headline}</p>
            </div>
          </div>

          {/* Grid of Advice Categories */}
          <div className="grid gap-3 sm:grid-cols-2">
            {/* Seasonal Hazards */}
            <div className="rounded-xl border border-border bg-surface p-3.5 space-y-2">
              <h4 className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
                <AlertTriangle size={14} className="text-amber-500" />
                Seasonal Watch-Outs
              </h4>
              <ul className="space-y-1.5 text-[11px] text-text-sub">
                {advice.seasonalAlerts.map((alert, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-amber-500 font-bold">•</span>
                    <span>{alert}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Nutrition & Feeding */}
            <div className="rounded-xl border border-border bg-surface p-3.5 space-y-2">
              <h4 className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                <Utensils size={14} className="text-emerald-500" />
                Nutrition & Hydration
              </h4>
              <ul className="space-y-1.5 text-[11px] text-text-sub">
                {advice.nutritionTips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Preventative Routine */}
            <div className="rounded-xl border border-border bg-surface p-3.5 space-y-2">
              <h4 className="text-xs font-bold text-blue-700 flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-blue-500" />
                Preventative Routine
              </h4>
              <ul className="space-y-1.5 text-[11px] text-text-sub">
                {advice.preventativeCare.map((care, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-blue-500 font-bold">•</span>
                    <span>{care}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Warning Signs */}
            <div className="rounded-xl border border-border bg-surface p-3.5 space-y-2">
              <h4 className="text-xs font-bold text-rose-700 flex items-center gap-1.5">
                <AlertTriangle size={14} className="text-rose-500" />
                When to Call the Vet
              </h4>
              <ul className="space-y-1.5 text-[11px] text-text-sub">
                {advice.warningSigns.map((sign, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-rose-500 font-bold">•</span>
                    <span>{sign}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
