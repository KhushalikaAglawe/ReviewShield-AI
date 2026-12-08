import { createContext, useContext, useState } from 'react'

const ReportContext = createContext(null)
const STORAGE_KEY = 'reviewshield.activeReport.v1'
const emptyReport = { activeReport: null, datasetName: '' }

function restoreReport() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null')
    if (Array.isArray(saved?.activeReport?.reviews)) return saved
  } catch (err) {
    console.warn('Unable to restore report:', err)
  }
  return emptyReport
}

export function ReportProvider({ children }) {
  const [state, setState] = useState(restoreReport)

  function saveReport(report, name) {
    const next = { activeReport: report, datasetName: name }
    setState(next)
    try {
      sessionStorage.removeItem(STORAGE_KEY)
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch (err) {
      console.warn('Report available in memory only:', err)
    }
  }

  function clearReport() {
    setState(emptyReport)
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch (err) {
      console.warn('Unable to clear stored report:', err)
    }
  }

  return (
    <ReportContext.Provider value={{ ...state, saveReport, clearReport }}>
      {children}
    </ReportContext.Provider>
  )
}

export function useReport() {
  const context = useContext(ReportContext)
  if (!context) throw new Error('ReportProvider is missing')
  return context
}
