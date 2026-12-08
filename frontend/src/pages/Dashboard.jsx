
import { useEffect, useState } from 'react'
import { useReport } from '../context/ReportContext'

import {
  MessageSquare,
  BrainCircuit,
  ShieldAlert,
  Star,
  RefreshCw,
  Activity,
  AlertCircle,
  LoaderCircle
} from 'lucide-react'

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'

import DashboardLayout from '../layouts/DashboardLayout'
import StatCard from '../components/StatCard'

import { getSampleData } from '../services/api'


const COLORS = {

  positive: '#34d399',
  negative: '#fb7185',
  neutral: '#a78bfa',

  low: '#34d399',
  moderate: '#fbbf24',
  high: '#fb923c',
  critical: '#ef4444'

}


const tooltipStyle = {

  backgroundColor: '#151b2b',
  border: '1px solid #334155',
  borderRadius: '12px',
  color: '#ffffff'

}


export default function Dashboard() {

  const { activeReport, datasetName, clearReport } = useReport()
  const [sampleReport, setSampleReport] = useState(null)
  const [loading, setLoading] = useState(!activeReport)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const report = activeReport ?? sampleReport
  const isLoading = !activeReport && loading
  const visibleError = activeReport ? '' : error

  const loadDashboard = () => setRefreshKey(key => key + 1)

  useEffect(() => {
    if (activeReport) return
    let cancelled = false
    setLoading(true)
    setError('')
    async function fetchSample() {
      try {
        const response = await getSampleData()
        const data = response?.data ?? response
        if (!Array.isArray(data?.reviews)) {
          throw new Error('Invalid backend response: reviews array missing')
        }
        if (!cancelled) setSampleReport(data)
      } catch (err) {
        const detail = err.response?.data?.detail
        if (!cancelled) setError(typeof detail === 'string' ? detail : err.message || 'Unable to connect to backend')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchSample()
    return () => { cancelled = true }
  }, [activeReport, refreshKey])

  const reviews = report?.reviews ?? []
  const rating = report?.rating_analysis ?? report?.rating_analytics ?? {}
  const totalReviews = reviews.length
  const highPriorityCount = reviews.filter(item => ['High', 'Critical'].includes(item.risk_level)).length
  const hasRisk = reviews.some(item => item.risk_level != null)
  const highPriorityPercentage = totalReviews ? (highPriorityCount / totalReviews * 100).toFixed(1) : '0.0'

  // CLASSIFICATION STATISTICS

  const generatedCount = reviews.filter(
    item => item.review_type === 'Generated-like'
  ).length

  const generatedPercentage = totalReviews
    ? ((generatedCount / totalReviews) * 100).toFixed(1)
    : '0.0'


  // SENTIMENT DISTRIBUTION

  const sentimentData = [

    {
      name: 'Positive',
      value: reviews.filter(
        item => item.sentiment === 'Positive'
      ).length,
      color: COLORS.positive
    },

    {
      name: 'Negative',
      value: reviews.filter(
        item => item.sentiment === 'Negative'
      ).length,
      color: COLORS.negative
    },

    {
      name: 'Neutral',
      value: reviews.filter(
        item => item.sentiment === 'Neutral'
      ).length,
      color: COLORS.neutral
    }

  ]


  // RISK DISTRIBUTION

  const riskData = [

    {
      name: 'Low',
      value: reviews.filter(item => item.risk_level === 'Low').length,
      color: COLORS.low
    },

    {
      name: 'Moderate',
      value: reviews.filter(item => item.risk_level === 'Moderate').length,
      color: COLORS.moderate
    },

    {
      name: 'High',
      value: reviews.filter(item => item.risk_level === 'High').length,
      color: COLORS.high
    },

    {
      name: 'Critical',
      value: reviews.filter(item => item.risk_level === 'Critical').length,
      color: COLORS.critical
    }

  ]


  // PRODUCT PAIN POINTS

  const complaintCounts = {}

  reviews.forEach(review => {

    const uniqueAspects = new Set(

      (review.pain_points || []).map(
        item => item.aspect
      )

    )

    uniqueAspects.forEach(aspect => {

      complaintCounts[aspect] =
        (complaintCounts[aspect] || 0) + 1

    })

  })


  const painPointData = Object.entries(
    complaintCounts
  )

    .map(([aspect, count]) => ({
      aspect,
      count
    }))

    .sort((a, b) => b.count - a.count)

    .slice(0, 6)


  // RATING DISTRIBUTION

  const ratingData = [1, 2, 3, 4, 5].map(star => ({

    name: `${star} Star`,

    original:
      rating.original_rating_distribution?.[star] || 0,

    adjusted:
      rating.weighted_rating_distribution?.[star] || 0

  }))


  // PRIORITY REVIEWS

  const priorityReviews = [
    ...reviews
  ]

    .filter(item =>
      ['High', 'Critical'].includes(item.risk_level)
    )

    .sort((a, b) =>
      b.risk_score - a.risk_score
    )

    .slice(0, 5)


  return (

    <DashboardLayout>

      {/* HEADER */}

      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">

        <div>

          <p className="mb-2 text-xs font-semibold tracking-widest text-violet-400">

            INTELLIGENCE WORKSPACE

          </p>

          <h1 className="text-3xl font-bold md:text-4xl">

            Intelligence Overview

          </h1>

          <p className="mt-2 text-sm text-slate-400">

            Monitor review patterns and discover product insights.

          </p>

        </div>

        <button

          onClick={activeReport ? clearReport : loadDashboard}

          disabled={isLoading}

          className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111624] px-4 py-3 text-sm transition hover:bg-white/10 disabled:opacity-50"

        >

          <RefreshCw
            size={17}
            className={isLoading ? 'animate-spin' : ''}
          />

          {activeReport ? 'Reset to Sample' : 'Refresh Data'}

        </button>

      </header>


      {/* LOADING STATE */}

      {isLoading && (

        <div className="flex min-h-[400px] flex-col items-center justify-center">

          <LoaderCircle
            size={45}
            className="animate-spin text-violet-400"
          />

          <p className="mt-5 text-slate-400">

            Processing review intelligence...

          </p>

        </div>

      )}


      {/* ERROR STATE */}

      {!isLoading && visibleError && (

        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8">

          <AlertCircle
            size={35}
            className="mb-4 text-red-400"
          />

          <h2 className="text-xl font-semibold">

            Unable to load dashboard

          </h2>

          <p className="mt-3 text-sm text-slate-400">

            {visibleError}

          </p>

          <p className="mt-2 text-sm text-slate-500">

            Make sure the FastAPI backend is running
            on port 8000.

          </p>

          <button
            onClick={loadDashboard}
            className="mt-6 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold"
          >

            Try Again

          </button>

        </div>

      )}


      {!isLoading && !visibleError && report && (

        <>

          {/* SYSTEM STATUS */}

          <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-emerald-500/15 bg-emerald-500/5 px-4 py-3">

            <Activity
              size={18}
              className="text-emerald-400"
            />

            <span className="text-sm text-emerald-400">

              {activeReport ? 'Uploaded analysis available' : 'Sample analysis loaded'}

            </span>

            <span className="ml-auto text-xs text-slate-400">

              Source: {activeReport ? datasetName || 'Uploaded dataset' : 'Sample dataset'}

            </span>

          </div>


          {/* KPI CARDS */}

          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard

              title="Total Reviews"

              value={totalReviews}

              description="Successfully analyzed reviews"

              icon={MessageSquare}

              color="#a78bfa"

            />

            <StatCard

              title="Generated-like"

              value={`${generatedPercentage}%`}

              description={`${generatedCount} reviews classified as generated-like`}

              icon={BrainCircuit}

              color="#fbbf24"

            />

            <StatCard

              title="High Priority"

              value={hasRisk ? `${highPriorityPercentage}%` : 'N/A'}

              description="High and critical risk reviews"

              icon={ShieldAlert}

              color="#fb7185"

            />

            <StatCard

              title="Adjusted Rating"

              value={
                rating.adjusted_rating == null
                  ? 'N/A'
                  : `${Number(rating.adjusted_rating).toFixed(2)} / 5`
              }

              description="Risk-weighted rating estimate"

              icon={Star}

              color="#34d399"

            />

          </div>


          {/* SENTIMENT AND RISK CHARTS */}

          <div className="mb-6 grid gap-5 xl:grid-cols-2">

            <section className="rounded-2xl border border-white/10 bg-[#111624] p-6">

              <h2 className="text-lg font-semibold">

                Sentiment Distribution

              </h2>

              <p className="mt-1 text-xs text-slate-500">

                Customer opinion across analyzed reviews

              </p>

              <div className="mt-5 h-[280px]">

                <ResponsiveContainer width="100%" height="100%">

                  <PieChart>

                    <Pie

                      data={sentimentData}

                      dataKey="value"

                      nameKey="name"

                      innerRadius={65}

                      outerRadius={95}

                      paddingAngle={4}

                      stroke="none"

                    >

                      {sentimentData.map(item => (

                        <Cell
                          key={item.name}
                          fill={item.color}
                        />

                      ))}

                    </Pie>

                    <Tooltip
                      contentStyle={tooltipStyle}
                      itemStyle={{ color: '#ffffff' }}
                    />

                    <Legend />

                  </PieChart>

                </ResponsiveContainer>

              </div>

            </section>


            <section className="rounded-2xl border border-white/10 bg-[#111624] p-6">

              <h2 className="text-lg font-semibold">

                Review Risk Distribution

              </h2>

              <p className="mt-1 text-xs text-slate-500">

                Multi-signal investigation priority

              </p>

              <div className="mt-5 h-[280px]">

                <ResponsiveContainer width="100%" height="100%">

                  <BarChart data={riskData}>

                    <CartesianGrid
                      stroke="#293141"
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="name"
                      stroke="#94a3b8"
                      fontSize={12}
                    />

                    <YAxis
                      stroke="#94a3b8"
                      allowDecimals={false}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      itemStyle={{ color: '#ffffff' }}
                      cursor={{ fill: '#ffffff08' }}
                    />

                    <Bar
                      dataKey="value"
                      name="Reviews"
                      radius={[6, 6, 0, 0]}
                    >

                      {riskData.map(item => (

                        <Cell
                          key={item.name}
                          fill={item.color}
                        />

                      ))}

                    </Bar>

                  </BarChart>

                </ResponsiveContainer>

              </div>

            </section>

          </div>


          {/* PRODUCT PAIN POINTS */}

          <section className="mb-6 rounded-2xl border border-white/10 bg-[#111624] p-6">

            <h2 className="text-lg font-semibold">

              Top Customer Pain Points

            </h2>

            <p className="mt-1 text-xs text-slate-500">

              Most frequently detected negative product aspects

            </p>

            {painPointData.length ? (

              <div className="mt-6 space-y-5">

                {painPointData.map(item => (

                  <div key={item.aspect}>

                    <div className="mb-2 flex justify-between text-sm">

                      <span className="text-slate-300">

                        {item.aspect}

                      </span>

                      <span className="text-violet-300">

                        {item.count} reviews

                      </span>

                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-white/5">

                      <div

                        className="h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-400"

                        style={{
                          width: `${item.count / totalReviews * 100}%`
                        }}

                      />

                    </div>

                  </div>

                ))}

              </div>

            ) : (

              <p className="py-10 text-center text-sm text-slate-500">

                No negative product aspects detected.

              </p>

            )}

          </section>


          {/* RATING IMPACT */}

          <section className="mb-6 rounded-2xl border border-white/10 bg-[#111624] p-6">

            <h2 className="text-lg font-semibold">

              Authenticity-Aware Rating Analysis

            </h2>

            <p className="mt-1 text-xs text-slate-500">

              Explore the impact of risk-based review weighting

            </p>

            <div className="my-6 grid gap-4 sm:grid-cols-3">

              <div className="rounded-xl bg-white/5 p-5">

                <p className="text-sm text-slate-400">

                  Original Rating

                </p>

                <h3 className="mt-3 text-3xl font-bold text-amber-400">

                  {rating.original_rating ?? 'N/A'}

                </h3>

              </div>

              <div className="rounded-xl bg-white/5 p-5">

                <p className="text-sm text-slate-400">

                  Adjusted Rating

                </p>

                <h3 className="mt-3 text-3xl font-bold text-violet-400">

                  {rating.adjusted_rating ?? 'N/A'}

                </h3>

              </div>

              <div className="rounded-xl bg-white/5 p-5">

                <p className="text-sm text-slate-400">

                  Rating Difference

                </p>

                <h3 className="mt-3 text-3xl font-bold">

                  {rating.rating_difference ?? 'N/A'}

                </h3>

              </div>

            </div>

            <div className="h-[280px]">

              <ResponsiveContainer width="100%" height="100%">

                <BarChart data={ratingData}>

                  <CartesianGrid
                    stroke="#293141"
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="name"
                    stroke="#94a3b8"
                    fontSize={12}
                  />

                  <YAxis stroke="#94a3b8" />

                  <Tooltip contentStyle={tooltipStyle} />

                  <Legend />

                  <Bar
                    dataKey="original"
                    name="Original review count"
                    fill="#fbbf24"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="adjusted"
                    name="Weighted review count"
                    fill="#8b5cf6"
                    radius={[5, 5, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

            <p className="mt-4 text-xs text-slate-500">

              The adjusted rating is an exploratory estimate,
              not a verified true product rating.

            </p>

          </section>


          {/* PRIORITY INVESTIGATION TABLE */}

          <section className="rounded-2xl border border-white/10 bg-[#111624] p-6">

            <h2 className="text-lg font-semibold">

              Priority Investigation

            </h2>

            <p className="mt-1 text-xs text-slate-500">

              Highest-priority reviews for manual inspection

            </p>

            <div className="mt-6 overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="border-b border-white/10 text-slate-500">

                  <tr>

                    <th className="p-3">Review</th>
                    <th className="p-3">Sentiment</th>
                    <th className="p-3">Risk Score</th>
                    <th className="p-3">Priority</th>

                  </tr>

                </thead>

                <tbody>

                  {priorityReviews.map((item, index) => (

                    <tr

                      key={item.review_id ?? index}

                      className="border-b border-white/5 hover:bg-white/5"

                    >

                      <td className="max-w-xs p-3 text-slate-300">

                        {item.review.length > 100
                          ? `${item.review.slice(0, 100)}...`
                          : item.review}

                      </td>

                      <td className="p-3">

                        {item.sentiment}

                      </td>

                      <td className="p-3 font-semibold">

                        {item.risk_score}/100

                      </td>

                      <td className="p-3">

                        <span className={
                          item.risk_level === 'Critical'
                            ? 'rounded-lg bg-red-500/10 px-3 py-1 text-red-400'
                            : 'rounded-lg bg-orange-500/10 px-3 py-1 text-orange-400'
                        }>

                          {item.risk_level}

                        </span>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

              {!priorityReviews.length && (

                <p className="py-8 text-center text-sm text-slate-500">

                  No high-priority reviews detected.

                </p>

              )}

            </div>

          </section>


          <footer className="py-8 text-center text-xs text-slate-500">

            ReviewShield AI — Risk indicators support
            investigation and do not establish review fraud.

          </footer>

        </>

      )}

    </DashboardLayout>

  )

}
