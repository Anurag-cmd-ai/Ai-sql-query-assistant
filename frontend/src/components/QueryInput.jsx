import { ArrowUpRight, Sparkles, WandSparkles } from 'lucide-react'

const examples = [
  'How many t-shirts are in stock in total?',
  'What is the average price of each brand?',
  'Which t-shirts have a discount above 20%?',
  'Show the 5 most expensive t-shirts.',
]

export default function QueryInput({ question, setQuestion, onAsk, busy, connected }) {
  return (
    <section className="panel query-panel">
      <div className="panel-heading">
        <div className="section-icon purple"><Sparkles size={19} /></div>
        <div><h2>Natural language query</h2><p>Describe the data you want to explore.</p></div>
      </div>
      <form onSubmit={e => { e.preventDefault(); onAsk() }}>
        <label className="field-label" htmlFor="question">Your question</label>
        <textarea id="question" value={question} onChange={e => setQuestion(e.target.value)} placeholder="e.g. What is the average price of each brand?" rows={3} />
        <div className="query-actions">
          <span className="hint">Ask a question in plain English</span>
          <button className="primary" type="submit" disabled={busy || !connected || !question.trim()}><WandSparkles size={17} /> Generate SQL</button>
        </div>
      </form>
      <div className="examples">
        <div className="field-label">Try an example</div>
        <div className="example-list">{examples.map(example => (
          <button type="button" key={example} onClick={() => setQuestion(example)} disabled={busy}>{example}<ArrowUpRight size={13} /></button>
        ))}</div>
      </div>
    </section>
  )
}

