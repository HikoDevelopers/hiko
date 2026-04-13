export default function Login() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white rounded-xl shadow-sm border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Accedi a Hiko</h1>
        <p className="text-gray-500 mb-6">Inserisci le tue credenziali per continuare</p>
        <p className="text-sm text-gray-400 text-center">
          Pagina auth — in attesa dell'integrazione Supabase Auth
        </p>
      </div>
    </div>
  )
}