import test from 'node:test'
import assert from 'node:assert/strict'
import { csvText, downloadCsv } from '../src/services/csv.js'

test('CSV includes headers, escapes quotes and handles null', () => {
  const result = { columns: ['name', 'value'], data: [{ name: 'A "shirt"', value: null }] }
  assert.equal(csvText(result), '"name","value"\r\n"A ""shirt""",""')
})

test('download creates a CSV file and clicks the download link', async () => {
  let blob
  let clicked = false
  let revoked
  const link = { click() { clicked = true } }
  const originalDocument = globalThis.document
  const originalCreate = URL.createObjectURL
  const originalRevoke = URL.revokeObjectURL
  try {
    globalThis.document = { createElement: () => link }
    URL.createObjectURL = value => { blob = value; return 'blob:example' }
    URL.revokeObjectURL = value => { revoked = value }
    downloadCsv({ columns: ['total'], data: [{ total: 4 }] })
    assert.equal(await blob.text(), '"total"\r\n"4"')
    assert.equal(link.download, 'query-results.csv')
    assert.equal(link.href, 'blob:example')
    assert.equal(revoked, 'blob:example')
    assert.ok(clicked)
  } finally {
    globalThis.document = originalDocument
    URL.createObjectURL = originalCreate
    URL.revokeObjectURL = originalRevoke
  }
})
