import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  timeout: 120000,
})

export const getHealth = () => api.get('/api/health').then(r => r.data)
export const getStatus = () => api.get('/api/database/status').then(r => r.data)
export const getTables = () => api.get('/api/database/tables').then(r => r.data.tables)
export const getSchema = () => api.get('/api/database/schema').then(r => r.data.schema)
export const askQuestion = (question, maxRows) =>
  api.post('/api/query/ask', { question, max_rows: maxRows }).then(r => r.data)
export const executeQuery = (sql, maxRows) =>
  api.post('/api/query/execute', { sql, max_rows: maxRows }).then(r => r.data)

export function errorMessage(error) {
  return error.response?.data?.error || error.message || 'Something went wrong.'
}

