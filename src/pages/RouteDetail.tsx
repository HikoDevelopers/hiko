import { useParams } from 'react-router-dom'

export default function RouteDetail() {
  const { id } = useParams<{ id: string }>()

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Dettaglio percorso</h1>
      <p className="text-gray-500">ID: {id}</p>
    </div>
  )
}