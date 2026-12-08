
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  FileText,
  ShieldAlert,
  ChartNoAxesCombined,
  Database,
  Download,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle,
  AlertTriangle
} from 'lucide-react'

import DashboardLayout from '../layouts/DashboardLayout'
import { useReport } from '../context/ReportContext'
import {
  generatePDF,
  exportJSON
} from '../utils/reportGenerator'

const reports = [
  {
    id: 'executive',
    title: 'Executive Intelligence Report',
    description:
      'Comprehensive dataset overview, sentiment, risk investigation, duplicate evidence and business recommendations.',
    icon: FileText,
    color: '#a78bfa',
    format: 'PDF'
  },
  {
    id: 'risk',
    title: 'Risk Investigation Report',
    description:
      'Risk distribution, priority reviews, rating mismatches and duplicate review evidence.',
    icon: ShieldAlert,
    color: '#fb923c',
    format: 'PDF'
  },
  {
    id: 'product',
    title: 'Product Intelligence Report',
    description:
      'Customer pain points, rating impact and product improvement recommendations.',
    icon: ChartNoAxesCombined,
    color: '#38bdf8',
    format: 'PDF'
  },
  {
    id: 'json',
    title: 'Complete Dataset Export',
    description:
      'Full structured backend analysis for developers, researchers and further processing.',
    icon: Database,
    color: '#34d399',
    format: 'JSON'
  }
]

export default function Reports() {

  const { activeReport, datasetName } = useReport()

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function handleDownload(type) {
    setMessage('')
    setError('')

    try {
      if (type === 'json') {
        exportJSON(activeReport, datasetName)
      } else {
        generatePDF(activeReport, datasetName, type)
      }

      setMessage('Report generated. Check your downloads.')

    } catch (err) {
      setError(err.message || 'Report generation failed.')
    }
  }

  return (
    <DashboardLayout>

      <header className="mb-8">

        <p className="mb-2 text-xs font-semibold tracking-widest text-violet-400">
          REPORTING CENTER
        </p>

        <div className="flex items-center gap-3">

          <FileText
            size={34}
            className="text-violet-400"
          />

          <h1 className="text-3xl font-bold md:text-4xl">
            Intelligence Reports
          </h1>

        </div>

        <p className="mt-3 text-sm text-slate-400">
          Generate professional reports from analyzed
          customer review datasets.
        </p>

      </header>

      {!activeReport ? (

        <section className="rounded-2xl border border-white/10 bg-[#111624] p-16 text-center">

          <UploadCloud
            size={55}
            className="mx-auto mb-5 text-violet-400"
          />

          <h2 className="text-xl font-bold">
            No Active Dataset
          </h2>

          <p className="mt-3 text-sm text-slate-400">
            Analyze a CSV dataset before generating reports.
          </p>

          <Link
            to="/bulk"
            className="mt-6 inline-flex rounded-xl bg-violet-600 px-6 py-3 font-medium"
          >
            Go to Bulk Analysis
          </Link>

        </section>

      ) : (

        <div className="space-y-6">

          <section className="flex items-center gap-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">

            <FileSpreadsheet
              size={34}
              className="shrink-0 text-emerald-400"
            />

            <div className="min-w-0 flex-1">

              <p className="text-xs text-emerald-400">
                ACTIVE DATASET
              </p>

              <p className="mt-1 break-all font-semibold">
                {datasetName}
              </p>

              <p className="mt-1 text-sm text-slate-400">
                {activeReport.reviews?.length ?? 0}
                {' '}reviews analyzed
              </p>

            </div>

            <CheckCircle className="text-emerald-400" />

          </section>

          <div className="grid gap-5 lg:grid-cols-2">

            {reports.map(report => {

              const Icon = report.icon

              return (

                <section
                  key={report.id}
                  className="flex flex-col rounded-2xl border border-white/10 bg-[#111624] p-6"
                >

                  <div className="mb-5 flex items-start justify-between">

                    <div
                      className="rounded-xl p-4"
                      style={{
                        backgroundColor: `${report.color}15`
                      }}
                    >
                      <Icon
                        size={30}
                        color={report.color}
                      />
                    </div>

                    <span className="rounded-lg bg-white/5 px-3 py-1 text-xs text-slate-400">
                      {report.format}
                    </span>

                  </div>

                  <h2 className="text-xl font-semibold">
                    {report.title}
                  </h2>

                  <p className="mb-6 mt-3 flex-1 text-sm leading-relaxed text-slate-400">
                    {report.description}
                  </p>

                  <button

                    onClick={() =>
                      handleDownload(report.id)
                    }

                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-violet-600 px-5 py-3 font-medium transition hover:bg-violet-500"

                  >

                    <Download size={19} />

                    Download {report.format}

                  </button>

                </section>

              )
            })}

          </div>

          {message && (

            <div
              role="status"
              className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-400"
            >

              <CheckCircle size={20} />

              {message}

            </div>

          )}

          {error && (

            <div
              role="alert"
              className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400"
            >

              <AlertTriangle size={20} />

              {error}

            </div>

          )}

          <section className="rounded-2xl border border-white/10 bg-[#111624] p-6">

            <h2 className="font-semibold">
              Report Methodology
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Reports are generated dynamically from the
              active analyzed dataset. Model classifications,
              similarity scores and risk indicators support
              human investigation and do not establish fraud.
            </p>

            <p className="mt-3 text-sm text-slate-500">
              PDF reports contain summarized findings.
              JSON export contains the complete available
              backend analysis.
            </p>

          </section>

        </div>

      )}

    </DashboardLayout>
  )
}
