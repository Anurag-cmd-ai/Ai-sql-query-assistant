import { LoaderCircle } from 'lucide-react'

export default function Loading({ message }) {
  return <div className="loading" role="status"><LoaderCircle size={18} className="spin" />{message}</div>
}

