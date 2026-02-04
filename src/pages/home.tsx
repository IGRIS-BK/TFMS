export default function Home() {
  return (
    <div className="p-6 bg-gray-50 min-h-screen">

      <h1 className="text-2xl font-semibold mb-6">
        Tricycle Registration Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded shadow">
          <p className="text-gray-500">Active Franchises</p>
          <h2 className="text-3xl font-bold text-green-600">245</h2>
        </div>
      </div>

    </div>
  )
}
