import { useEffect, useState } from 'react'
import { Database, LayoutDashboard, TableProperties, AlertCircle, Sparkles } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import QueryInput from '../components/QueryInput'
import SQLEditor from '../components/SQLEditor'
import ResultSummary from '../components/ResultSummary'
import ResultsTable from '../components/ResultsTable'
import Loading from '../components/Loading'
import { getStatus, getTables, askQuestion, executeQuery, errorMessage } from '../services/api'

export default function Home() {
  const [connected, setConnected] = useState(false)
  const [tables, setTables] = useState([])
  const [maxRows, setMaxRows] = useState(100)
  const [question, setQuestion] = useState('')
  const [sql, setSql] = useState('')
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadDatabase() {
      try {
        const status = await getStatus()
        const list = await getTables()
        if (active) { setConnected(status.connected); setTables(list) }
      } catch (err) {
        if (active) setError('Database connection failed. ' + errorMessage(err))
      }
    }
    loadDatabase()
    return () => { active = false }
  }, [])

  async function ask() {
    if (!question.trim() || busy) return
    setBusy('Generating SQL and analyzing results...')
    setError('')
    try {
      const response = await askQuestion(question.trim(), maxRows)
      setSql(response.sql)
      setResult(response)
    } catch (err) { setError(errorMessage(err)) }
    finally { setBusy('') }
  }

  async function execute() {
    if (!sql.trim() || busy) return
    setBusy('Executing query...')
    setError('')
    try { setResult(await executeQuery(sql.trim(), maxRows)) }
    catch (err) { setError(errorMessage(err)) }
    finally { setBusy('') }
  }

  return (
    <div className="app-shell">
      <Sidebar connected={connected} tables={tables} maxRows={maxRows} setMaxRows={setMaxRows} />
      <main className="main">
        <header className="topbar">
          <div className="breadcrumb"><LayoutDashboard size={17} /><span>Workspace</span><span className="crumb-divider">/</span><strong>Query studio</strong></div>
          <div className={'status-pill ' + (connected ? '' : 'disconnected')}><span className={'dot ' + (connected ? 'online' : 'offline')} />{connected ? 'Database connected' : 'Database offline'}</div>
        </header>
        <div className="content">
          <div className="intro">
            <div className="eyebrow"><span /> AI SQL ASSISTANT</div>
            <h1>Ask your database</h1>
            <p>Turn questions into SQL and explore your data in one workspace.</p>
          </div>
          {error && <div className="error-box" role="alert"><AlertCircle size={18} />{error}</div>}
          <QueryInput question={question} setQuestion={setQuestion} onAsk={ask} busy={!!busy} connected={connected} />
          {busy && <Loading message={busy} />}
          <SQLEditor sql={sql} setSql={setSql} onExecute={execute} busy={!!busy} connected={connected} />
          <section className="panel results-panel">
            <div className="panel-heading"><div className="section-icon teal"><TableProperties size={19} /></div><div><h2>Query results</h2><p>Explore the answer and returned data.</p></div></div>
            {result ? <><ResultSummary result={result} /><ResultsTable key={result.sql} result={result} /></> :
              <div className="results-empty"><Database size={22} /><div><strong>No results yet</strong><p>Generate a query to see your results here.</p></div><Sparkles size={17} className="empty-sparkle" /></div>}
          </section>
        </div>
      </main>
    </div>
  )
}

