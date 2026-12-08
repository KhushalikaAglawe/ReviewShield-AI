
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  ShieldAlert,
  AlertTriangle,
  Copy,
  Star,
  Search,
  UploadCloud,
  Eye,
  X
} from 'lucide-react'

import DashboardLayout from '../layouts/DashboardLayout'
import StatCard from '../components/StatCard'
import { useReport } from '../context/ReportContext'

const panel =
  'rounded-2xl border border-white/10 bg-[#111624] p-6'

const riskColors = {
  Low: '#34d399',
  Moderate: '#fbbf24',
  High: '#fb923c',
  Critical: '#fb7185'
}

export default function RiskIntelligence() {

  const { activeReport, datasetName } = useReport()

  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  const reviews = activeReport?.reviews ?? []

const duplicateData =
  activeReport?.batch_summary?.duplicate_details ??
  activeReport?.summary?.duplicate_details ??
  activeReport?.duplicate_details ??
  activeReport?.duplicate_analysis?.pairs ??
  activeReport?.duplicate_analysis?.duplicate_pairs ??
  activeReport?.duplicates ??
  activeReport?.duplicate_pairs
  
  const duplicates = Array.isArray(duplicateData)
    ? duplicateData
    : null

  const hasRisk = reviews.some(
    item => item.risk_level != null
  )

  const high = reviews.filter(
    item => item.risk_level === 'High'
  ).length

  const critical = reviews.filter(
    item => item.risk_level === 'Critical'
  ).length

  const mismatches = reviews.filter(
    item => item.rating_analysis?.mismatch === true
  ).length

  const distribution = [
    'Low', 'Moderate', 'High', 'Critical'
  ].map(level => ({
    level,
    count: reviews.filter(
      item => item.risk_level === level
    ).length,
    color: riskColors[level]
  }))

  const assessedCount = distribution.reduce(
    (sum, item) => sum + item.count, 0
  )

  const filteredReviews = reviews
    .filter(item => {
      const matchesLevel =
        filter === 'All' || item.risk_level === filter

      const matchesSearch = String(item.review ?? '')
        .toLowerCase()
        .includes(search.toLowerCase())

      return matchesLevel && matchesSearch
    })
    .sort(
      (a, b) =>
        (b.risk_score ?? -1) - (a.risk_score ?? -1)
    )

  return (
    <DashboardLayout>

      {/* PAGE HEADER */}

      <header className="mb-8">

        <p className="mb-2 text-xs font-semibold tracking-widest text-violet-400">
          INVESTIGATION CENTER
        </p>

        <div className="flex items-center gap-3">
          <ShieldAlert
            size={34}
            className="text-violet-400"
          />

          <h1 className="text-3xl font-bold md:text-4xl">
            Risk Intelligence
          </h1>
        </div>

        <p className="mt-3 text-sm text-slate-400">
          Investigate review risk, duplicate patterns
          and rating inconsistencies.
        </p>

      </header>

      {/* EMPTY STATE */}

      {!activeReport ? (

        <section className={`${panel} py-16 text-center`}>

          <UploadCloud
            size={55}
            className="mx-auto mb-5 text-violet-400"
          />

          <h2 className="text-xl font-bold">
            No Active Dataset
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm text-slate-400">
            Upload and analyze a CSV dataset first.
            Investigation results will appear here.
          </p>

          <Link
            to="/bulk"
            className="mt-6 inline-flex rounded-xl bg-violet-600 px-6 py-3 font-medium hover:bg-violet-500"
          >
            Go to Bulk Analysis
          </Link>

        </section>

      ) : (

        <div className="space-y-6">

          {/* ACTIVE DATASET */}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">

            <div>
              <p className="text-xs text-emerald-400">
                ACTIVE DATASET
              </p>

              <p className="mt-1 break-all font-medium">
                {datasetName}
              </p>
            </div>

            <span className="text-sm text-slate-400">
              {reviews.length} analyzed reviews
            </span>

          </div>

          {/* KPI CARDS */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="High Priority"
              value={hasRisk ? high : 'N/A'}
              description="High investigation priority"
              icon={ShieldAlert}
              color="#fb923c"
            />

            <StatCard
              title="Critical Priority"
              value={hasRisk ? critical : 'N/A'}
              description="Critical investigation priority"
              icon={AlertTriangle}
              color="#fb7185"
            />

            <StatCard
              title="Duplicate Pairs"
              value={duplicates?.length ?? 'N/A'}
              description="Matched review pairs"
              icon={Copy}
              color="#a78bfa"
            />

            <StatCard
              title="Rating Mismatches"
              value={mismatches}
              description="Rating and sentiment conflicts"
              icon={Star}
              color="#fbbf24"
            />

          </div>

          {/* RISK DISTRIBUTION */}

          <section className={panel}>

            <h2 className="mb-6 text-lg font-semibold">
              Risk Distribution
            </h2>

            {assessedCount > 0 ? (

              <div className="space-y-5">

                {distribution.map(item => (

                  <div key={item.level}>

                    <div className="mb-2 flex justify-between text-sm">

                      <span style={{ color: item.color }}>
                        {item.level}
                      </span>

                      <span className="text-slate-400">
                        {item.count} reviews
                      </span>

                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-white/5">

                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          backgroundColor: item.color,
                          width: `${item.count / assessedCount * 100}%`
                        }}
                      />

                    </div>

                  </div>

                ))}

                <p className="text-xs text-slate-500">
                  Based on {assessedCount} risk-assessed reviews.
                </p>

              </div>

            ) : (

              <p className="text-sm text-slate-400">
                Risk distribution is unavailable in this report.
              </p>

            )}

          </section>

          {/* DUPLICATE INVESTIGATION */}

          <section className={panel}>

            <div className="mb-5 flex items-center gap-3">

              <Copy className="text-violet-400" />

              <h2 className="text-lg font-semibold">
                Duplicate Review Intelligence
              </h2>

            </div>

            <p className="mb-5 text-sm text-slate-400">
              Compare exact and near-duplicate review pairs
              identified by the backend.
            </p>

            {duplicates === null ? (

              <p className="text-sm text-amber-400">
                Duplicate pair data is unavailable in the
                current API response.
              </p>

            ) : duplicates.length === 0 ? (

              <p className="text-sm text-emerald-400">
                No duplicate pairs detected.
              </p>

            ) : (

              <div className="max-h-[700px] space-y-4 overflow-auto">

                {duplicates.map((pair, index) => (

                  <div
                    key={index}
                    className="rounded-xl border border-white/10 bg-[#080b14] p-5"
                  >

                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                      <span className="text-sm font-semibold">
                        {pair.type ?? 'Matched Pair'}
                      </span>

                      <span className="rounded-lg bg-amber-500/10 px-3 py-1 text-sm font-semibold text-amber-400">

                        {pair.similarity != null
                          ? `${pair.similarity}% similarity`
                          : 'Similarity unavailable'}

                      </span>

                    </div>

                    <div className="grid gap-3 md:grid-cols-2">

                      <div className="rounded-lg bg-white/5 p-4">

                        <p className="mb-2 text-xs text-violet-400">
                          REVIEW A
                        </p>

                        <p className="text-sm leading-relaxed text-slate-300">
                          {pair.review_1 ?? 'Text unavailable'}
                        </p>

                      </div>

                      <div className="rounded-lg bg-white/5 p-4">

                        <p className="mb-2 text-xs text-violet-400">
                          REVIEW B
                        </p>

                        <p className="text-sm leading-relaxed text-slate-300">
                          {pair.review_2 ?? 'Text unavailable'}
                        </p>

                      </div>

                    </div>

                    <p className="mt-4 text-xs text-slate-500">
                      Similar text is a review signal,
                      not proof of coordinated fraud.
                    </p>

                  </div>

                ))}

              </div>

            )}

          </section>

          {/* INVESTIGATION QUEUE */}

          <section className={panel}>

            <h2 className="mb-2 text-lg font-semibold">
              Investigation Queue
            </h2>

            <p className="mb-6 text-sm text-slate-400">
              Reviews sorted by investigation priority.
            </p>

            <div className="mb-5 grid gap-3 md:grid-cols-2">

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#080b14] px-4">

                <Search
                  size={18}
                  className="text-slate-500"
                />

                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search review text..."
                  className="w-full bg-transparent py-3 text-sm outline-none"
                />

              </div>

              <select
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#080b14] p-3 text-sm"
              >

                {['All', 'Low', 'Moderate', 'High', 'Critical']
                  .map(level => (
                    <option key={level} value={level}>
                      {level === 'All'
                        ? 'All Risk Levels'
                        : level}
                    </option>
                  ))}

              </select>

            </div>

            <div className="max-h-[600px] overflow-auto">

              <table className="w-full text-left text-sm">

                <thead className="sticky top-0 bg-[#111624] text-slate-500">

                  <tr className="border-b border-white/10">
                    <th className="p-3">Review</th>
                    <th className="p-3">Risk Score</th>
                    <th className="p-3">Priority</th>
                    <th className="p-3">Inspect</th>
                  </tr>

                </thead>

                <tbody>

                  {filteredReviews.map((item, index) => (

                    <tr
                      key={index}
                      className="border-b border-white/5 hover:bg-white/5"
                    >

                      <td className="min-w-[180px] p-3 text-slate-300">

                        {String(item.review ?? '').slice(0, 100)}

                        {String(item.review ?? '').length > 100
                          ? '...'
                          : ''}

                      </td>

                      <td className="p-3 font-semibold">
                        {item.risk_score ?? 'N/A'}
                      </td>

                      <td
                        className="p-3"
                        style={{
                          color: riskColors[item.risk_level]
                            ?? '#94a3b8'
                        }}
                      >
                        {item.risk_level ?? 'N/A'}
                      </td>

                      <td className="p-3">

                        <button
                          aria-label="Inspect review"
                          onClick={() => setSelected(item)}
                          className="rounded-lg bg-violet-500/10 p-2 text-violet-400"
                        >
                          <Eye size={18} />
                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

              {!filteredReviews.length && (
                <p className="py-8 text-center text-sm text-slate-500">
                  No matching reviews.
                </p>
              )}

            </div>

          </section>

          {/* REVIEW DETAILS */}

          {selected && (

            <section className={panel}>

              <div className="mb-5 flex items-center justify-between">

                <h2 className="text-xl font-semibold">
                  Investigation Details
                </h2>

                <button
                  aria-label="Close details"
                  onClick={() => setSelected(null)}
                >
                  <X size={22} />
                </button>

              </div>

              <p className="rounded-xl bg-[#080b14] p-4 text-sm leading-relaxed">
                {selected.review}
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">

                {[
                  ['Classification', selected.review_type],
                  ['Generated-like Score', selected.generated_score],
                  ['Risk Score', selected.risk_score],
                  ['Risk Priority', selected.risk_level],
                  ['Sentiment', selected.sentiment],
                  ['Rating', selected.rating],
                  ['Rating Analysis', selected.rating_analysis?.status]
                ].map(([label, value]) => (

                  <div
                    key={label}
                    className="rounded-xl bg-white/5 p-4"
                  >

                    <p className="text-xs text-slate-500">
                      {label}
                    </p>

                    <p className="mt-2 font-semibold">
                      {value ?? 'N/A'}
                    </p>

                  </div>

                ))}

              </div>

              <h3 className="mb-3 mt-6 font-semibold">
                Risk Signals
              </h3>

              {Array.isArray(selected.risk_factors) &&
                selected.risk_factors.length > 0 ? (

                selected.risk_factors.map((factor, index) => (

                  <div
                    key={index}
                    className="mb-2 rounded-lg bg-amber-500/5 p-3 text-sm text-amber-300"
                  >
                    {typeof factor === 'string'
                      ? factor
                      : JSON.stringify(factor)}
                  </div>

                ))

              ) : (

                <p className="text-sm text-slate-400">
                  No detailed risk factors supplied by the API.
                </p>

              )}

            </section>

          )}

          <footer className="py-5 text-center text-xs text-slate-500">
            ReviewShield AI — Risk scores are heuristic
            investigation indicators, not verified fraud probabilities.
          </footer>

        </div>

      )}

    </DashboardLayout>
  )
}
