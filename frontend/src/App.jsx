import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { ReportProvider } from './context/ReportContext'

const Landing = lazy(() => import('./pages/Landing'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const ReviewAnalyzer = lazy(() => import('./pages/ReviewAnalyzer'))
const BulkAnalysis = lazy(() => import('./pages/BulkAnalysis'))
const RiskIntelligence = lazy(() => import('./pages/RiskIntelligence'))
const ProductInsights = lazy(() => import('./pages/ProductInsights'))
const Reports = lazy(() => import('./pages/Reports'))

function LoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#080b14]">
      <LoaderCircle
        size={42}
        className="animate-spin text-violet-400"
      />

      <p className="mt-4 text-sm text-slate-400">
        Loading ReviewShield AI...
      </p>
    </div>
  )
}

function App() {
  return (
    <ReportProvider>
      <BrowserRouter>
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/analyze" element={<ReviewAnalyzer />} />
            <Route path="/bulk" element={<BulkAnalysis />} />
            <Route path="/risk" element={<RiskIntelligence />} />
            <Route path="/insights" element={<ProductInsights />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ReportProvider>
  )
}

export default App