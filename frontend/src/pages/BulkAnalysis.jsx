
import { useState, useRef } from 'react'
import { useReport } from '../context/ReportContext'

import {
  UploadCloud,
  FileSpreadsheet,
  Sparkles,
  LoaderCircle,
  AlertTriangle,
  MessageSquare,
  BrainCircuit,
  ShieldAlert,
  Download,
  Search,
  X,
  Eye,
  CheckCircle
} from 'lucide-react'

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts'

import DashboardLayout from '../layouts/DashboardLayout'
import StatCard from '../components/StatCard'
import { analyzeBulkReviews } from '../services/api'


const panel =
  'rounded-2xl border border-white/10 bg-[#111624] p-6'


function riskColor(level) {
  switch (level) {
    case 'Critical':
      return 'text-red-400 bg-red-500/10'
    case 'High':
      return 'text-orange-400 bg-orange-500/10'
    case 'Moderate':
      return 'text-amber-400 bg-amber-500/10'
    case 'Low':
      return 'text-emerald-400 bg-emerald-500/10'
    default:
      return 'text-slate-400 bg-white/5'
  }
}


function sentimentColor(sentiment) {
  if (sentiment === 'Positive') return 'text-emerald-400'
  if (sentiment === 'Negative') return 'text-rose-400'
  return 'text-slate-400'
}


function downloadFile(content, filename) {
  const blob = new Blob([content], {
    type: 'text/csv;charset=utf-8;'
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}


function csvCell(value) {
  let text = String(value ?? '')

  // Prevent spreadsheet formula injection
  if (/^[\s]*[=+\-@]/.test(text)) {
    text = "'" + text
  }

  return '"' + text.replace(/"/g, '""') + '"'
}


export default function BulkAnalysis() {
  const { saveReport } = useReport()
  const fileInput = useRef(null)

  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [report, setReport] = useState(null)

  const [search, setSearch] = useState('')
  const [sentimentFilter, setSentimentFilter] = useState('All')
  const [riskFilter, setRiskFilter] = useState('All')
  const [sortBy, setSortBy] = useState('risk')
  const [selectedReview, setSelectedReview] = useState(null)


  // FILE VALIDATION

  const selectFile = selectedFile => {

    if (!selectedFile || loading) return

    setError('')

    if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
      setError('Please upload a valid CSV file.')
      return
    }

    if (selectedFile.size === 0) {
      setError('The selected file is empty.')
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('Maximum file size is 5 MB.')
      return
    }

    setFile(selectedFile)
    setReport(null)
    setSelectedReview(null)
  }


  const handleDrop = event => {

    event.preventDefault()
    setDragging(false)

    selectFile(event.dataTransfer.files[0])
  }


  // BACKEND API CALL

  const handleAnalyze = async () => {
    if (loading) return
    if (!file) {
      setError('Please select a CSV file first.')
      return
    }

    setLoading(true)
    try {
      setError('')
      setReport(null)
      setSelectedReview(null)

      const response = await analyzeBulkReviews(file)
      const data = Array.isArray(response?.reviews)
        ? response
        : response?.data

      if (data?.error) throw new Error(data.error)
      if (!Array.isArray(data?.reviews)) {
        throw new Error('Unexpected backend response format.')
      }

      setReport(data)
      await saveReport(data, file.name)
      setSearch('')
      setSentimentFilter('All')
      setRiskFilter('All')
    } catch (err) {
      console.error('Analysis error:', err)
      const detail = err?.response?.data?.detail
      setError(typeof detail === 'string'
        ? detail
        : err?.message || 'Dataset analysis failed.')
    } finally {
      setLoading(false)
    }
  }


  // ANALYTICS

  const reviews = report?.reviews ?? []

  const total = reviews.length

  const generated = reviews.filter(
    item => item.review_type === 'Generated-like'
  ).length

  const negative = reviews.filter(
    item => item.sentiment === 'Negative'
  ).length

  const hasRisk = reviews.some(
    item => item.risk_level != null
  )

  const highPriority = reviews.filter(
    item => ['High', 'Critical'].includes(item.risk_level)
  ).length


  const sentimentData = [
    {
      name: 'Positive',
      value: reviews.filter(
        item => item.sentiment === 'Positive'
      ).length,
      color: '#34d399'
    },
    {
      name: 'Negative',
      value: negative,
      color: '#fb7185'
    },
    {
      name: 'Neutral',
      value: reviews.filter(
        item => item.sentiment === 'Neutral'
      ).length,
      color: '#a78bfa'
    }
  ]


  // SEARCH, FILTER AND SORT

  const filteredReviews = reviews

    .filter(item => {

      const matchesSearch = String(item.review ?? '')
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesSentiment =
        sentimentFilter === 'All' ||
        item.sentiment === sentimentFilter

      const matchesRisk =
        riskFilter === 'All' ||
        item.risk_level === riskFilter

      return matchesSearch &&
        matchesSentiment &&
        matchesRisk
    })

    .sort((a, b) => {

      if (sortBy === 'risk') {
        return (b.risk_score ?? -1) -
          (a.risk_score ?? -1)
      }

      if (sortBy === 'generated') {
        return (b.generated_score ?? -1) -
          (a.generated_score ?? -1)
      }

      return 0
    })


  // DOWNLOAD SAMPLE CSV

  const downloadSample = () => {

    const sample = [
      ['review', 'rating'],
      ['The headphones sound excellent and the battery lasts two days.', 5],
      ['The product stopped working after a week.', 1],
      ['Absolutely phenomenal product. Exceptional quality and outstanding performance.', 5],
      ['The packaging was damaged and delivery was horrible.', 5],
      ['The package contains a charging cable and user manual.', 3],
      ['The camera is excellent but the battery is terrible.', 3],
      ['The headphones sound excellent and the battery lasts two days.', 5],
      ['The product is overpriced and customer support was useless.', 2]
    ]

    downloadFile(
      sample.map(row => row.map(csvCell).join(',')).join('\n'),
      'sample_reviews.csv'
    )
  }


  // EXPORT ANALYZED RESULTS

  const exportResults = () => {

    const headers = [
      'review',
      'rating',
      'classification',
      'original_score',
      'generated_score',
      'sentiment',
      'risk_score',
      'risk_level',
      'rating_mismatch',
      'pain_points'
    ]

    const rows = filteredReviews.map(item => [

      item.review,
      item.rating,
      item.review_type,
      item.original_score,
      item.generated_score,
      item.sentiment,
      item.risk_score,
      item.risk_level,
      item.rating_analysis?.status,
      (item.pain_points ?? [])
        .map(point => point.aspect)
        .join('; ')

    ])

    const csv = [headers, ...rows]
      .map(row => row.map(csvCell).join(','))
      .join('\n')

    downloadFile(csv, 'reviewshield_analysis.csv')
  }


  return (

    <DashboardLayout>

      {/* HEADER */}

      <header className="mb-8">

        <p className="mb-2 text-xs font-semibold tracking-widest text-violet-400">
          DATASET INTELLIGENCE
        </p>

        <div className="flex items-center gap-3">

          <UploadCloud
            size={34}
            className="text-violet-400"
          />

          <h1 className="text-3xl font-bold md:text-4xl">
            Bulk Review Intelligence
          </h1>

        </div>

        <p className="mt-3 text-sm text-slate-400">
          Analyze multiple customer reviews and discover
          sentiment, risk patterns and product complaints.
        </p>

      </header>


      {/* FILE UPLOAD */}

      <section className={panel}>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

          <h2 className="text-lg font-semibold">
            Upload Review Dataset
          </h2>

          <button
            onClick={downloadSample}
            className="flex items-center gap-2 rounded-lg border border-violet-500/20 px-4 py-2 text-sm text-violet-300 hover:bg-violet-500/10"
          >
            <Download size={16} />
            Sample CSV
          </button>

        </div>


        <input
          ref={fileInput}
          type="file"
          accept=".csv,text/csv"
          disabled={loading}
          className="hidden"
          onChange={event => {
            selectFile(event.target.files[0])
            event.target.value = ''
          }}
        />


        <div

          onDragOver={event => {
            event.preventDefault()
            if (!loading) setDragging(true)
          }}

          onDragLeave={() => setDragging(false)}

          onDrop={handleDrop}

          className={`rounded-2xl border-2 border-dashed p-10 text-center transition ${
            dragging
              ? 'border-violet-400 bg-violet-500/10'
              : 'border-slate-700 bg-[#080b14]'
          }`}

        >

          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-violet-500/10">

            <UploadCloud
              size={38}
              className="text-violet-400"
            />

          </div>

          <h3 className="text-lg font-semibold">
            Drag and drop your CSV file
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            CSV format · Maximum 5 MB
          </p>

          <button

            disabled={loading}

            onClick={() => fileInput.current.click()}

            className="mt-6 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold hover:bg-violet-500 disabled:opacity-50"

          >
            Browse Files
          </button>

        </div>


        {/* FILE FORMAT INSTRUCTIONS */}

        <div className="mt-5 rounded-xl border border-white/5 bg-white/5 p-4">

          <p className="text-sm font-medium">
            Required CSV format
          </p>

          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Include a review column containing review text.
            A rating column containing values from 1 to 5
            is optional. Use the sample CSV to get started.
          </p>

          <pre className="mt-3 overflow-x-auto rounded-lg bg-[#080b14] p-3 text-xs text-violet-300">
{`review,rating
"Excellent product",5
"Battery is terrible",1`}
          </pre>

        </div>


        {/* SELECTED FILE */}

        {file && (

          <div className="mt-5 flex items-center gap-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">

            <FileSpreadsheet
              size={30}
              className="shrink-0 text-emerald-400"
            />

            <div className="min-w-0 flex-1">

              <p className="truncate text-sm font-medium">
                {file.name}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {(file.size / 1024).toFixed(2)} KB
              </p>

            </div>

            <button

              disabled={loading}

              aria-label="Remove selected file"

              onClick={() => {
                setFile(null)
                setReport(null)
                setError('')
                setSelectedReview(null)
              }}

              className="text-slate-400 hover:text-white"

            >
              <X size={20} />
            </button>

          </div>

        )}


        <button

          disabled={!file || loading}

          onClick={handleAnalyze}

          className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-violet-600 px-6 py-4 font-semibold hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"

        >

          {loading
            ? <LoaderCircle className="animate-spin" size={21} />
            : <Sparkles size={21} />
          }

          {loading ? 'Analyzing Dataset...' : 'Analyze Dataset'}

        </button>


        {loading && (

          <div className="mt-5 text-center">

            <div className="h-2 overflow-hidden rounded-full bg-white/5">

              <div className="h-full w-1/3 animate-pulse rounded-full bg-violet-500" />

            </div>

            <p className="mt-3 text-xs text-slate-400">
              Running ML classification, sentiment analysis
              and review intelligence. Please wait.
            </p>

          </div>

        )}


        {error && (

          <div className="mt-5 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">

            <AlertTriangle size={20} />

            {error}

          </div>

        )}

      </section>


      {/* ANALYSIS RESULTS */}

      {report && !loading && (

        <div className="mt-8 space-y-6">

          <div className="flex items-center gap-3">

            <CheckCircle
              size={25}
              className="text-emerald-400"
            />

            <h2 className="text-2xl font-bold">
              Dataset Analysis Results
            </h2>

          </div>


          {/* KPI CARDS */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Reviews"
              value={total}
              description="Successfully analyzed reviews"
              icon={MessageSquare}
              color="#a78bfa"
            />

            <StatCard
              title="Generated-like"
              value={generated}
              description={`${total ? (generated / total * 100).toFixed(1) : 0}% of analyzed reviews`}
              icon={BrainCircuit}
              color="#fbbf24"
            />

            <StatCard
              title="High Priority"
              value={hasRisk ? highPriority : 'N/A'}
              description="High and critical investigation priority"
              icon={ShieldAlert}
              color="#fb7185"
            />

            <StatCard
              title="Negative Reviews"
              value={negative}
              description="Negative customer sentiment"
              icon={MessageSquare}
              color="#38bdf8"
            />

          </div>


          {/* SENTIMENT CHART */}

          <section className={panel}>

            <h2 className="text-lg font-semibold">
              Sentiment Distribution
            </h2>

            {total > 0 ? (

              <div className="mt-5 h-[300px]">

                <ResponsiveContainer width="100%" height="100%">

                  <PieChart>

                    <Pie
                      data={sentimentData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={100}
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
                      contentStyle={{
                        backgroundColor: '#151b2b',
                        border: '1px solid #334155',
                        borderRadius: '12px'
                      }}
                      itemStyle={{ color: '#ffffff' }}
                    />

                    <Legend />

                  </PieChart>

                </ResponsiveContainer>

              </div>

            ) : (

              <p className="py-8 text-center text-slate-400">
                No valid reviews returned.
              </p>

            )}

          </section>


          {/* REVIEW TABLE */}

          <section className={panel}>

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

              <div>

                <h2 className="text-lg font-semibold">
                  Review Investigation
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Search, filter and inspect analyzed reviews
                </p>

              </div>

              <button

                onClick={exportResults}

                disabled={!filteredReviews.length}

                className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-medium hover:bg-violet-500 disabled:opacity-50"

              >
                <Download size={17} />
                Export CSV
              </button>

            </div>


            {/* FILTERS */}

            <div className="mb-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">

              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#080b14] px-3">

                <Search
                  size={18}
                  className="text-slate-500"
                />

                <input
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search reviews..."
                  className="w-full bg-transparent py-3 text-sm outline-none"
                />

              </div>


              <select

                aria-label="Filter by sentiment"

                value={sentimentFilter}

                onChange={event =>
                  setSentimentFilter(event.target.value)
                }

                className="rounded-xl border border-white/10 bg-[#080b14] p-3 text-sm"

              >

                <option value="All">All Sentiments</option>
                <option value="Positive">Positive</option>
                <option value="Negative">Negative</option>
                <option value="Neutral">Neutral</option>

              </select>


              <select

                aria-label="Filter by risk"

                value={riskFilter}

                onChange={event =>
                  setRiskFilter(event.target.value)
                }

                className="rounded-xl border border-white/10 bg-[#080b14] p-3 text-sm"

              >

                <option value="All">All Risk Levels</option>
                <option value="Low">Low</option>
                <option value="Moderate">Moderate</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>

              </select>


              <select

                aria-label="Sort reviews"

                value={sortBy}

                onChange={event => setSortBy(event.target.value)}

                className="rounded-xl border border-white/10 bg-[#080b14] p-3 text-sm"

              >

                <option value="risk">Highest Risk</option>
                <option value="generated">Generated-like Score</option>
                <option value="original">Original Order</option>

              </select>

            </div>


            <p className="mb-4 text-xs text-slate-500">

              Showing {filteredReviews.length} of {total} reviews

            </p>


            <div className="max-h-[600px] overflow-auto">

              <table className="w-full text-left text-sm">

                <thead className="sticky top-0 bg-[#111624] text-slate-500">

                  <tr className="border-b border-white/10">

                    <th className="p-3">Review</th>
                    <th className="p-3">Rating</th>
                    <th className="p-3">Classification</th>
                    <th className="p-3">Sentiment</th>
                    <th className="p-3">Risk Score</th>
                    <th className="p-3">Priority</th>
                    <th className="p-3">Details</th>

                  </tr>

                </thead>


                <tbody>

                  {filteredReviews.map((item, index) => (

                    <tr

                      key={item.review_id ?? index}

                      className="border-b border-white/5 hover:bg-white/5"

                    >

                      <td className="min-w-[200px] max-w-xs p-3 text-slate-300">

                        {String(item.review ?? '').slice(0, 100)}

                        {String(item.review ?? '').length > 100 ? '...' : ''}

                      </td>

                      <td className="p-3 text-amber-400">

                        {item.rating ?? 'N/A'}

                      </td>

                      <td className={`whitespace-nowrap p-3 ${
                        item.review_type === 'Generated-like'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}>

                        {item.review_type ?? 'N/A'}

                      </td>

                      <td className={`p-3 ${sentimentColor(item.sentiment)}`}>

                        {item.sentiment}

                      </td>

                      <td className="p-3 font-semibold">

                        {item.risk_score ?? 'N/A'}

                      </td>

                      <td className="p-3">

                        <span className={`whitespace-nowrap rounded-lg px-3 py-1 text-xs ${riskColor(item.risk_level)}`}>

                          {item.risk_level ?? 'N/A'}

                        </span>

                      </td>

                      <td className="p-3">

                        <button

                          aria-label="Inspect review"

                          onClick={() => setSelectedReview(item)}

                          className="rounded-lg bg-violet-500/10 p-2 text-violet-400 hover:bg-violet-500/20"

                        >

                          <Eye size={18} />

                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>


              {!filteredReviews.length && (

                <p className="py-10 text-center text-sm text-slate-500">

                  No reviews match your filters.

                </p>

              )}

            </div>

          </section>


          {/* INDIVIDUAL REVIEW INSPECTION */}

          {selectedReview && (

            <section className={panel}>

              <div className="mb-5 flex items-center justify-between">

                <h2 className="text-xl font-semibold">
                  Review Details
                </h2>

                <button
                  aria-label="Close review details"
                  onClick={() => setSelectedReview(null)}
                >
                  <X size={23} />
                </button>

              </div>

              <p className="rounded-xl bg-[#080b14] p-5 text-sm leading-relaxed text-slate-300">

                {selectedReview.review}

              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">

                {[
                  ['Classification', selectedReview.review_type],
                  ['Original-like score', selectedReview.original_score],
                  ['Generated-like score', selectedReview.generated_score],
                  ['Sentiment', selectedReview.sentiment],
                  ['Risk Score', selectedReview.risk_score],
                  ['Risk Level', selectedReview.risk_level],
                  ['Rating', selectedReview.rating],
                  ['Rating Analysis', selectedReview.rating_analysis?.status]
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

                Detected Pain Points

              </h3>

              {(selectedReview.pain_points ?? []).length ? (

                selectedReview.pain_points.map((item, index) => (

                  <div
                    key={index}
                    className="mb-3 rounded-xl bg-rose-500/5 p-4"
                  >

                    <p className="text-sm font-semibold text-rose-400">

                      {item.aspect}

                    </p>

                    <p className="mt-2 text-xs text-slate-400">

                      {item.evidence}

                    </p>

                  </div>

                ))

              ) : (

                <p className="text-sm text-slate-500">

                  No negative aspects detected.

                </p>

              )}

            </section>

          )}


          <footer className="py-5 text-center text-xs text-slate-500">

            Risk indicators support manual investigation.
            They do not establish review fraud.

          </footer>

        </div>

      )}

    </DashboardLayout>

  )
}
