
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  ChartNoAxesCombined,
  Star,
  AlertTriangle,
  MessageSquare,
  Lightbulb,
  UploadCloud,
  TrendingUp,
  Target
} from 'lucide-react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

import DashboardLayout from '../layouts/DashboardLayout'
import StatCard from '../components/StatCard'
import { useReport } from '../context/ReportContext'

const panel =
  'rounded-2xl border border-white/10 bg-[#111624] p-6'

const recommendations = {
  Battery:
    'Investigate battery backup, charging speed and power consumption.',

  Performance:
    'Review product speed, responsiveness and performance issues.',

  Camera:
    'Investigate camera clarity and image quality complaints.',

  'Product Quality':
    'Review manufacturing defects and quality-control processes.',

  Delivery:
    'Investigate shipping delays and logistics performance.',

  Packaging:
    'Improve packaging protection and handling procedures.',

  Pricing:
    'Evaluate pricing and customer perceptions of value for money.',

  Durability:
    'Investigate early product failures and long-term reliability.',

  'Customer Support':
    'Review support response times, refunds and replacement processes.',

  Design:
    'Evaluate product design and customer usability feedback.',

  Comfort:
    'Investigate fit, sizing and comfort-related complaints.',

  Sound:
    'Review audio clarity, volume and speaker performance.'
}

function formatRating(value) {
  if (value == null || value === '') return 'N/A'

  const number = Number(value)

  return Number.isFinite(number)
    ? number.toFixed(2)
    : 'N/A'
}

export default function ProductInsights() {

  const { activeReport, datasetName } = useReport()

  const [selectedAspect, setSelectedAspect] = useState('All')

  const reviews = activeReport?.reviews ?? []

  const total = reviews.length

  // VALID CUSTOMER RATINGS

  const validRatings = reviews
    .map(item => item.rating)
    .filter(value => value != null && value !== '')
    .map(Number)
    .filter(value =>
      Number.isFinite(value) &&
      value >= 1 &&
      value <= 5
    )

  const averageRating = validRatings.length
    ? validRatings.reduce((a, b) => a + b, 0)
      / validRatings.length
    : null

  const ratingAnalytics =
    activeReport?.rating_analysis ??
    activeReport?.rating_analytics ??
    {}

  const adjustedRating =
    ratingAnalytics.adjusted_rating ?? null

  // ASPECT-WISE SENTIMENT AGGREGATION

  const aspectMap = {}

  const complaintEvidence = []

  let complaintReviews = 0

  reviews.forEach((review, reviewIndex) => {

    const aspects = Array.isArray(review.aspects)
      ? review.aspects
      : []

    const painPoints = Array.isArray(review.pain_points)
      ? review.pain_points
      : []

    const uniqueMentions = new Set()

    const uniqueComplaints = new Set()

    aspects.forEach(item => {

      if (!item.aspect) return

      const aspect = item.aspect

      if (!aspectMap[aspect]) {
        aspectMap[aspect] = {
          aspect,
          Positive: 0,
          Negative: 0,
          Neutral: 0,
          complaints: 0
        }
      }

      const sentiment = item.sentiment

      const key = `${aspect}:${sentiment}`

      if (
        ['Positive', 'Negative', 'Neutral'].includes(sentiment)
        && !uniqueMentions.has(key)
      ) {
        aspectMap[aspect][sentiment] += 1
        uniqueMentions.add(key)
      }

    })

    const negativeAspects = [
      ...painPoints,
      ...aspects.filter(item => item.sentiment === 'Negative')
    ]

    negativeAspects.forEach(item => {

      if (!item.aspect) return

      if (!aspectMap[item.aspect]) {
        aspectMap[item.aspect] = {
          aspect: item.aspect,
          Positive: 0,
          Negative: 0,
          Neutral: 0,
          complaints: 0
        }
      }

      if (!uniqueMentions.has(`${item.aspect}:Negative`)) {
        aspectMap[item.aspect].Negative += 1
        uniqueMentions.add(`${item.aspect}:Negative`)
      }

      if (!uniqueComplaints.has(item.aspect)) {

        aspectMap[item.aspect].complaints += 1

        uniqueComplaints.add(item.aspect)

        complaintEvidence.push({
          aspect: item.aspect,
          evidence: item.evidence ?? review.review,
          reviewIndex,
          rating: review.rating,
          reviewType: review.review_type
        })

      }

    })

    if (uniqueComplaints.size > 0) {
      complaintReviews += 1
    }

  })

  const aspectData = Object.values(aspectMap)

  const painPointData = aspectData
    .filter(item => item.complaints > 0)
    .sort((a, b) => b.complaints - a.complaints)

  const topPainPoint =
    painPointData[0]?.aspect ?? 'None detected'

  const complaintRate = total
    ? (complaintReviews / total * 100).toFixed(1)
    : '0.0'

  const filteredEvidence = complaintEvidence.filter(
    item =>
      selectedAspect === 'All' ||
      item.aspect === selectedAspect
  )

  const ratingDifference =
    averageRating !== null &&
    adjustedRating !== null &&
    Number.isFinite(Number(adjustedRating))
      ? Number(adjustedRating) - averageRating
      : null

  const tooltipStyle = {
    backgroundColor: '#151b2b',
    border: '1px solid #334155',
    borderRadius: '12px'
  }

  return (

    <DashboardLayout>

      {/* PAGE HEADER */}

      <header className="mb-8">

        <p className="mb-2 text-xs font-semibold tracking-widest text-violet-400">
          BUSINESS INTELLIGENCE
        </p>

        <div className="flex items-center gap-3">

          <ChartNoAxesCombined
            size={34}
            className="text-violet-400"
          />

          <h1 className="text-3xl font-bold md:text-4xl">
            Product Intelligence
          </h1>

        </div>

        <p className="mt-3 text-sm text-slate-400">
          Discover customer pain points, product sentiment
          and evidence-based improvement opportunities.
        </p>

      </header>

      {!activeReport ? (

        <section className={`${panel} py-16 text-center`}>

          <UploadCloud
            size={55}
            className="mx-auto mb-5 text-violet-400"
          />

          <h2 className="text-xl font-bold">
            No Active Dataset
          </h2>

          <p className="mt-3 text-sm text-slate-400">
            Analyze a CSV dataset to unlock product insights.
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
              {total} analyzed reviews
            </span>

          </div>

          {/* KPI CARDS */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Average Rating"
              value={formatRating(averageRating)}
              description={`${validRatings.length} valid ratings`}
              icon={Star}
              color="#fbbf24"
            />

            <StatCard
              title="Adjusted Rating"
              value={formatRating(adjustedRating)}
              description="Backend model-weighted estimate"
              icon={TrendingUp}
              color="#a78bfa"
            />

            <StatCard
              title="Complaint Rate"
              value={`${complaintRate}%`}
              description={`${complaintReviews} reviews with detected complaints`}
              icon={AlertTriangle}
              color="#fb7185"
            />

            <StatCard
              title="Top Pain Point"
              value={topPainPoint}
              description="Most reported negative aspect"
              icon={Target}
              color="#38bdf8"
            />

          </div>

          {/* PAIN POINT CHART */}

          <section className={panel}>

            <h2 className="text-lg font-semibold">
              Top Customer Pain Points
            </h2>

            <p className="mt-2 text-xs text-slate-500">
              Number of reviews reporting each negative aspect.
            </p>

            {painPointData.length ? (

              <div
                className="mt-6"
                style={{
                  height: Math.max(300, painPointData.length * 42)
                }}
              >

                <ResponsiveContainer width="100%" height="100%">

                  <BarChart
                    data={painPointData}
                    layout="vertical"
                    margin={{ left: 10, right: 20 }}
                  >

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#ffffff10"
                    />

                    <XAxis
                      type="number"
                      allowDecimals={false}
                      stroke="#64748b"
                    />

                    <YAxis
                      type="category"
                      dataKey="aspect"
                      width={125}
                      stroke="#94a3b8"
                      fontSize={12}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      itemStyle={{ color: '#ffffff' }}
                    />

                    <Bar
                      dataKey="complaints"
                      name="Complaint Reviews"
                      fill="#a78bfa"
                      radius={[0, 6, 6, 0]}
                    />

                  </BarChart>

                </ResponsiveContainer>

              </div>

            ) : (

              <p className="py-10 text-center text-sm text-slate-400">
                No negative product aspects detected.
              </p>

            )}

          </section>

          {/* ASPECT SENTIMENT CHART */}

          <section className={panel}>

            <h2 className="text-lg font-semibold">
              Aspect-wise Sentiment
            </h2>

            <p className="mt-2 text-xs text-slate-500">
              Positive, negative and neutral aspect mentions.
              A review can express multiple sentiments.
            </p>

            {aspectData.length ? (

              <div
                className="mt-6"
                style={{
                  height: Math.max(320, aspectData.length * 42)
                }}
              >

                <ResponsiveContainer width="100%" height="100%">

                  <BarChart
                    data={aspectData}
                    layout="vertical"
                    margin={{ left: 10, right: 20 }}
                  >

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#ffffff10"
                    />

                    <XAxis
                      type="number"
                      allowDecimals={false}
                      stroke="#64748b"
                    />

                    <YAxis
                      type="category"
                      dataKey="aspect"
                      width={125}
                      stroke="#94a3b8"
                      fontSize={12}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      itemStyle={{ color: '#ffffff' }}
                    />

                    <Legend />

                    <Bar
                      dataKey="Positive"
                      stackId="sentiment"
                      fill="#34d399"
                    />

                    <Bar
                      dataKey="Negative"
                      stackId="sentiment"
                      fill="#fb7185"
                    />

                    <Bar
                      dataKey="Neutral"
                      stackId="sentiment"
                      fill="#64748b"
                    />

                  </BarChart>

                </ResponsiveContainer>

              </div>

            ) : (

              <p className="py-10 text-center text-sm text-slate-400">
                Aspect sentiment data is unavailable.
              </p>

            )}

          </section>

          {/* RATING IMPACT */}

          <section className={panel}>

            <div className="mb-6 flex items-center gap-3">

              <Star className="text-amber-400" />

              <h2 className="text-lg font-semibold">
                Rating Impact Analysis
              </h2>

            </div>

            <div className="grid gap-4 md:grid-cols-3">

              <div className="rounded-xl bg-white/5 p-5">

                <p className="text-sm text-slate-400">
                  Observed Rating
                </p>

                <p className="mt-3 text-3xl font-bold text-amber-400">
                  {formatRating(averageRating)}
                </p>

              </div>

              <div className="rounded-xl bg-white/5 p-5">

                <p className="text-sm text-slate-400">
                  Adjusted Rating
                </p>

                <p className="mt-3 text-3xl font-bold text-violet-400">
                  {formatRating(adjustedRating)}
                </p>

              </div>

              <div className="rounded-xl bg-white/5 p-5">

                <p className="text-sm text-slate-400">
                  Rating Difference
                </p>

                <p className="mt-3 text-3xl font-bold text-sky-400">

                  {ratingDifference === null
                    ? 'N/A'
                    : `${ratingDifference > 0 ? '+' : ''}${ratingDifference.toFixed(2)}`}

                </p>

              </div>

            </div>

            <p className="mt-5 text-xs leading-relaxed text-slate-500">
              Adjusted ratings are model-weighted estimates.
              They do not establish the true product rating
              or prove that any review is fraudulent.
            </p>

          </section>

          {/* BUSINESS RECOMMENDATIONS */}

          <section className={panel}>

            <div className="mb-5 flex items-center gap-3">

              <Lightbulb className="text-amber-400" />

              <h2 className="text-lg font-semibold">
                Business Recommendations
              </h2>

            </div>

            <p className="mb-6 text-sm text-slate-400">
              Suggested investigation areas ranked by
              detected customer complaint frequency.
            </p>

            {painPointData.length ? (

              <div className="space-y-4">

                {painPointData.slice(0, 5).map((item, index) => (

                  <div
                    key={item.aspect}
                    className="rounded-xl border border-white/10 bg-[#080b14] p-5"
                  >

                    <div className="flex flex-wrap items-center justify-between gap-3">

                      <h3 className="font-semibold">
                        {index + 1}. {item.aspect}
                      </h3>

                      <span className="rounded-lg bg-rose-500/10 px-3 py-1 text-xs text-rose-400">
                        {item.complaints} complaint reviews
                      </span>

                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-400">

                      {recommendations[item.aspect] ??
                        `Investigate recurring customer complaints about ${item.aspect}.`}

                    </p>

                    <p className="mt-3 text-xs text-violet-400">

                      Reported in {
                        total
                          ? (item.complaints / total * 100).toFixed(1)
                          : 0
                      }% of analyzed reviews.

                    </p>

                  </div>

                ))}

              </div>

            ) : (

              <p className="text-sm text-slate-400">
                No complaint-based recommendations available.
              </p>

            )}

          </section>

          {/* CUSTOMER EVIDENCE */}

          <section className={panel}>

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

              <div className="flex items-center gap-3">

                <MessageSquare className="text-violet-400" />

                <h2 className="text-lg font-semibold">
                  Customer Evidence
                </h2>

              </div>

              <select

                value={selectedAspect}

                onChange={e => setSelectedAspect(e.target.value)}

                className="rounded-xl border border-white/10 bg-[#080b14] p-3 text-sm"

              >

                <option value="All">All Pain Points</option>

                {painPointData.map(item => (

                  <option
                    key={item.aspect}
                    value={item.aspect}
                  >
                    {item.aspect}
                  </option>

                ))}

              </select>

            </div>

            <p className="mb-4 text-xs text-slate-500">
              Showing {filteredEvidence.length} complaint records.
            </p>

            <div className="max-h-[600px] space-y-3 overflow-auto">

              {filteredEvidence.map((item, index) => (

                <div
                  key={index}
                  className="rounded-xl border border-white/5 bg-white/5 p-4"
                >

                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <span className="text-sm font-semibold text-rose-400">
                      {item.aspect}
                    </span>

                    <span className="text-xs text-amber-400">
                      Rating: {item.rating ?? 'N/A'}
                    </span>

                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    "{item.evidence}"
                  </p>

                  <p className="mt-3 text-xs text-slate-500">
                    Review #{item.reviewIndex + 1}
                    {' · '}
                    {item.reviewType ?? 'Unclassified'}
                  </p>

                </div>

              ))}

              {!filteredEvidence.length && (

                <p className="py-8 text-center text-sm text-slate-400">
                  No matching complaint evidence.
                </p>

              )}

            </div>

          </section>

          <footer className="py-5 text-center text-xs text-slate-500">

            ReviewShield AI — Business recommendations are
            rule-based suggestions derived from detected
            review patterns and require human verification.

          </footer>

        </div>

      )}

    </DashboardLayout>

  )
}
