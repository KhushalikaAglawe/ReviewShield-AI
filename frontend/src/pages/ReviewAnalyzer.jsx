
import { useState } from 'react'

import {
  ScanSearch,
  Sparkles,
  Star,
  BrainCircuit,
  MessageSquare,
  ShieldAlert,
  AlertTriangle,
  LoaderCircle,
  RotateCcw,
  CheckCircle,
  Activity
} from 'lucide-react'

import DashboardLayout from '../layouts/DashboardLayout'
import { analyzeReview } from '../services/api'


const examples = [
  {
    label: 'Mixed sentiment',
    review: 'The camera is amazing but the battery is terrible.',
    rating: 5
  },
  {
    label: 'Positive review',
    review: 'Excellent product. The quality is amazing and delivery was fast.',
    rating: 5
  },
  {
    label: 'Customer complaint',
    review: 'The product stopped working after two days. Customer support was horrible.',
    rating: 1
  }
]


const panel =
  'rounded-2xl border border-white/10 bg-[#111624] p-6'


function sentimentColor(sentiment) {

  if (sentiment === 'Positive') {
    return 'text-emerald-400'
  }

  if (sentiment === 'Negative') {
    return 'text-rose-400'
  }

  return 'text-slate-400'
}


function FeatureBars({ features, color }) {

  const max = Math.max(
    ...features.map(item => Math.abs(item.contribution)),
    0.0001
  )

  if (!features.length) {

    return (
      <p className="text-sm text-slate-500">
        No indicators detected.
      </p>
    )
  }

  return (

    <div className="space-y-4">

      {features.map(item => (

        <div key={item.feature}>

          <div className="mb-2 flex justify-between text-sm">

            <span>{item.feature}</span>

            <span className="text-slate-400">

              {item.contribution.toFixed(4)}

            </span>

          </div>

          <div className="h-2 overflow-hidden rounded-full bg-white/5">

            <div
              className="h-full rounded-full"
              style={{
                backgroundColor: color,
                width: `${Math.abs(item.contribution) / max * 100}%`
              }}
            />

          </div>

        </div>

      ))}

    </div>

  )
}


export default function ReviewAnalyzer() {

  const [review, setReview] = useState('')
  const [rating, setRating] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')


  const handleAnalyze = async () => {

    if (!review.trim()) {

      setError('Please enter a product review.')
      return

    }

    setLoading(true)
    setError('')
    setResult(null)

    try {

      const response = await analyzeReview(
        review.trim(),
        rating
      )

      const data = response.data ?? response

      if (data.error) {
        throw new Error(data.error)
      }

      if (!data.review_type) {
        throw new Error('Unexpected API response format.')
      }

      setResult(data)

    } catch (err) {

      const detail = err.response?.data?.detail

      setError(
        typeof detail === 'string'
          ? detail
          : err.message || 'Analysis failed.'
      )

    } finally {

      setLoading(false)

    }

  }


  const resetForm = () => {

    setReview('')
    setRating(null)
    setResult(null)
    setError('')

  }


  const selectExample = example => {

    setReview(example.review)
    setRating(example.rating)
    setResult(null)
    setError('')

  }


  return (

    <DashboardLayout>

      {/* PAGE HEADER */}

      <header className="mb-8">

        <p className="mb-2 text-xs font-semibold tracking-widest text-violet-400">

          REVIEW INTELLIGENCE

        </p>

        <div className="flex items-center gap-3">

          <ScanSearch
            size={34}
            className="text-violet-400"
          />

          <h1 className="text-3xl font-bold md:text-4xl">

            AI Review Analyzer

          </h1>

        </div>

        <p className="mt-3 text-sm text-slate-400">

          Analyze individual reviews using machine learning,
          sentiment analysis and explainable AI.

        </p>

      </header>


      {/* REVIEW INPUT */}

      <section className={panel}>

        <div className="mb-5 flex items-center justify-between">

          <h2 className="text-lg font-semibold">

            Enter Product Review

          </h2>

          <button
            onClick={resetForm}
            disabled={loading}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white"
          >

            <RotateCcw size={16} />
            Reset

          </button>

        </div>

        <textarea

          value={review}

          disabled={loading}

          onChange={event => {
            setReview(event.target.value)
            setResult(null)
            setError('')
          }}

          placeholder="Enter or paste a customer product review here..."

          rows={6}

          maxLength={5000}

          className="w-full resize-y rounded-xl border border-white/10 bg-[#080b14] p-4 text-sm leading-relaxed text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500"

        />

        <p className="mt-2 text-right text-xs text-slate-500">

          {review.length}/5000 characters

        </p>


        {/* EXAMPLE REVIEWS */}

        <div className="mt-5">

          <p className="mb-3 text-xs text-slate-500">

            TRY AN EXAMPLE

          </p>

          <div className="flex flex-wrap gap-2">

            {examples.map(example => (

              <button

                key={example.label}

                disabled={loading}

                onClick={() => selectExample(example)}

                className="rounded-lg border border-violet-500/20 bg-violet-500/5 px-3 py-2 text-xs text-violet-300 transition hover:bg-violet-500/15"

              >

                {example.label}

              </button>

            ))}

          </div>

        </div>


        {/* STAR RATING */}

        <div className="mt-7">

          <p className="mb-3 text-sm font-medium">

            Product Rating

            <span className="ml-2 text-xs text-slate-500">

              Optional

            </span>

          </p>

          <div className="flex flex-wrap items-center gap-3">

            {[1, 2, 3, 4, 5].map(value => (

              <button

                key={value}

                type="button"

                disabled={loading}

                aria-label={`Rate ${value} out of 5`}

                aria-pressed={rating === value}

                onClick={() => {
                  setRating(value)
                  setResult(null)
                }}

                className="transition hover:scale-110"

              >

                <Star

                  size={32}

                  fill={rating >= value ? '#fbbf24' : 'none'}

                  className={
                    rating >= value
                      ? 'text-amber-400'
                      : 'text-slate-600'
                  }

                />

              </button>

            ))}

            <span className="ml-2 text-sm text-slate-400">

              {rating ? `${rating}/5` : 'Not selected'}

            </span>

            <button

              disabled={loading}

              onClick={() => {
                setRating(null)
                setResult(null)
              }}

              className="text-xs text-slate-500 hover:text-white"

            >

              Clear

            </button>

          </div>

        </div>


        {/* ANALYZE BUTTON */}

        <button

          onClick={handleAnalyze}

          disabled={loading || !review.trim()}

          className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-violet-600 px-6 py-4 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"

        >

          {loading ? (

            <LoaderCircle
              size={21}
              className="animate-spin"
            />

          ) : (

            <Sparkles size={21} />

          )}

          {loading ? 'Analyzing Review...' : 'Analyze Review'}

        </button>


        {error && (

          <div className="mt-5 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">

            <AlertTriangle size={20} />

            {error}

          </div>

        )}

      </section>


      {/* ANALYSIS RESULTS */}

      {result && (

        <div className="mt-8 space-y-6">

          <div className="flex items-center gap-3">

            <CheckCircle
              size={24}
              className="text-emerald-400"
            />

            <h2 className="text-2xl font-bold">

              Analysis Results

            </h2>

          </div>


          {/* CLASSIFICATION AND SENTIMENT */}

          <div className="grid gap-5 xl:grid-cols-2">

            <section className={panel}>

              <div className="mb-5 flex items-center gap-3">

                <BrainCircuit className="text-violet-400" />

                <h3 className="font-semibold">

                  ML Classification

                </h3>

              </div>

              <p className={
                `text-2xl font-bold ${
                  result.review_type === 'Original-like'
                    ? 'text-emerald-400'
                    : 'text-amber-400'
                }`
              }>

                {result.review_type}

              </p>

              <div className="mt-6 flex justify-between text-sm">

                <span className="text-emerald-400">

                  Original-like

                </span>

                <span>{result.original_score}%</span>

              </div>

              <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/5">

                <div
                  className="h-full rounded-full bg-emerald-400"
                  style={{
                    width: `${result.original_score}%`
                  }}
                />

              </div>

              <div className="mt-5 flex justify-between text-sm">

                <span className="text-amber-400">

                  Generated-like

                </span>

                <span>{result.generated_score}%</span>

              </div>

              <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/5">

                <div
                  className="h-full rounded-full bg-amber-400"
                  style={{
                    width: `${result.generated_score}%`
                  }}
                />

              </div>

              <p className="mt-5 text-xs text-slate-500">

                Model scores describe learned text patterns,
                not verified review authenticity.

              </p>

            </section>


            <section className={panel}>

              <div className="mb-5 flex items-center gap-3">

                <MessageSquare className="text-violet-400" />

                <h3 className="font-semibold">

                  Sentiment Analysis

                </h3>

              </div>

              <h3 className={
                `text-2xl font-bold ${sentimentColor(result.sentiment)}`
              }>

                {result.sentiment}

              </h3>

              <p className="mt-3 text-sm text-slate-400">

                Compound score: {result.sentiment_score}

              </p>

              {[
                {
                  name: 'Positive',
                  value: result.positive_score,
                  color: '#34d399'
                },
                {
                  name: 'Negative',
                  value: result.negative_score,
                  color: '#fb7185'
                },
                {
                  name: 'Neutral',
                  value: result.neutral_score,
                  color: '#a78bfa'
                }
              ].map(item => (

                <div key={item.name} className="mt-4">

                  <div className="mb-2 flex justify-between text-sm">

                    <span>{item.name}</span>

                    <span>

                      {(Number(item.value ?? 0) * 100).toFixed(1)}%

                    </span>

                  </div>

                  <div className="h-2 rounded-full bg-white/5">

                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Number(item.value ?? 0) * 100}%`,
                        backgroundColor: item.color
                      }}
                    />

                  </div>

                </div>

              ))}

            </section>

          </div>


          {/* RATING MISMATCH */}

          <section className={panel}>

            <div className="mb-4 flex items-center gap-3">

              <Star className="text-amber-400" />

              <h3 className="font-semibold">

                Rating-Sentiment Analysis

              </h3>

            </div>

            <p className="text-sm text-slate-400">

              Submitted rating: {result.rating ?? 'Not provided'}

            </p>

            <p className={
              `mt-4 text-lg font-semibold ${
                result.rating_analysis?.mismatch === true
                  ? 'text-amber-400'
                  : result.rating_analysis?.mismatch === false
                    ? 'text-emerald-400'
                    : 'text-slate-400'
              }`
            }>

              {result.rating_analysis?.status ?? 'Not evaluated'}

            </p>

            <p className="mt-2 text-sm text-slate-400">

              {result.rating_analysis?.reason}

            </p>

          </section>


          {/* RISK SCORE - IF PROVIDED BY API */}

          {result.risk_score != null && (

            <section className={panel}>

              <div className="flex items-center gap-3">

                <ShieldAlert className="text-amber-400" />

                <h3 className="font-semibold">

                  Risk Intelligence

                </h3>

              </div>

              <h2 className="mt-5 text-4xl font-bold">

                {result.risk_score}

                <span className="text-lg text-slate-500">

                  /100

                </span>

              </h2>

              <p className="mt-3 text-amber-400">

                {result.risk_level ?? 'Risk indicator'}

              </p>

              <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/5">

                <div

                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500"

                  style={{
                    width: `${Math.max(0, Math.min(100, result.risk_score))}%`
                  }}

                />

              </div>

              <p className="mt-4 text-xs text-slate-500">

                Heuristic investigation priority,
                not a probability of fraud.

              </p>

            </section>

          )}


          {/* EXPLAINABLE AI */}

          <section className={panel}>

            <div className="flex items-center gap-3">

              <BrainCircuit className="text-violet-400" />

              <h3 className="font-semibold">

                Explainable AI

              </h3>

            </div>

            <p className="mt-2 text-xs text-slate-500">

              Text features influencing the model prediction.

            </p>

            <div className="mt-6 grid gap-8 md:grid-cols-2">

              <div>

                <h4 className="mb-5 text-sm font-semibold text-emerald-400">

                  Original-like Indicators

                </h4>

                <FeatureBars
                  features={result.explanation?.original_features ?? []}
                  color="#34d399"
                />

              </div>

              <div>

                <h4 className="mb-5 text-sm font-semibold text-amber-400">

                  Generated-like Indicators

                </h4>

                <FeatureBars
                  features={result.explanation?.generated_features ?? []}
                  color="#fbbf24"
                />

              </div>

            </div>

            <p className="mt-6 text-xs text-slate-500">

              Recognized features: {result.explanation?.recognized_features ?? 'N/A'}.
              Bar lengths are scaled within each group.
              Individual words are not proof of fraud.

            </p>

          </section>


          {/* PRODUCT ASPECTS */}

          <section className={panel}>

            <div className="mb-5 flex items-center gap-3">

              <Activity className="text-violet-400" />

              <h3 className="font-semibold">

                Product Aspect Intelligence

              </h3>

            </div>

            {(result.aspects ?? []).length ? (

              <div className="grid gap-3 sm:grid-cols-2">

                {result.aspects.map((item, index) => (

                  <div
                    key={index}
                    className="rounded-xl border border-white/5 bg-white/5 p-4"
                  >

                    <div className="flex justify-between gap-3">

                      <span className="font-medium">

                        {item.aspect}

                      </span>

                      <span className={
                        `text-sm ${sentimentColor(item.sentiment)}`
                      }>

                        {item.sentiment}

                      </span>

                    </div>

                    <p className="mt-3 text-xs text-slate-400">

                      {item.evidence}

                    </p>

                  </div>

                ))}

              </div>

            ) : (

              <p className="text-sm text-slate-500">

                No recognized product aspects found.

              </p>

            )}

          </section>


          {/* CUSTOMER PAIN POINTS */}

          <section className={panel}>

            <div className="mb-5 flex items-center gap-3">

              <AlertTriangle className="text-rose-400" />

              <h3 className="font-semibold">

                Customer Pain Points

              </h3>

            </div>

            {(result.pain_points ?? []).length ? (

              <div className="space-y-3">

                {result.pain_points.map((item, index) => (

                  <div
                    key={index}
                    className="rounded-xl border border-rose-500/15 bg-rose-500/5 p-4"
                  >

                    <p className="font-semibold text-rose-400">

                      {item.aspect}

                    </p>

                    <p className="mt-2 text-sm text-slate-300">

                      Evidence: "{item.evidence}"

                    </p>

                    <p className="mt-2 text-xs text-slate-500">

                      Sentiment score: {item.score}

                    </p>

                  </div>

                ))}

              </div>

            ) : (

              <p className="text-sm text-slate-400">

                No negative product aspects detected.

              </p>

            )}

          </section>


          <footer className="py-5 text-center text-xs text-slate-500">

            ReviewShield AI — Predictions and risk indicators
            support manual investigation and do not establish
            review fraud.

          </footer>

        </div>

      )}

    </DashboardLayout>

  )

}
