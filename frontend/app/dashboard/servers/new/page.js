'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, useAxios } from '@/hooks/useAuth'

export default function NewServerPage() {
  const router = useRouter()
  const { token } = useAuth()
  const axios = useAxios()
  
  const [subscriptions, setSubscriptions] = useState([])
  const [formData, setFormData] = useState({
    subscriptionId: '',
    serverName: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!token) {
      router.push('/login')
      return
    }
    fetchSubscriptions()
  }, [token])

  const fetchSubscriptions = async () => {
    try {
      const response = await axios.get('/billing/subscriptions')
      const activeSubscriptions = response.data.filter(s => s.status === 'active')
      setSubscriptions(activeSubscriptions)
    } catch (error) {
      console.error('Failed to fetch subscriptions:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await axios.post('/servers/create', formData)
      router.push('/dashboard')
    } catch (error) {
      console.error('Failed to create server:', error)
      alert(error.response?.data?.error || 'Failed to create server')
    } finally {
      setLoading(false)
    }
  }

  if (subscriptions.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <h1 className="text-3xl font-bold mb-8">Create New Server</h1>
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
          <p className="font-bold">No active subscriptions found</p>
          <p>You need an active subscription to create a server.</p>
          <button
            onClick={() => router.push('/pricing')}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            View Plans
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Create New Server</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block mb-2 font-semibold">Server Name</label>
          <input
            type="text"
            value={formData.serverName}
            onChange={(e) => setFormData({ ...formData, serverName: e.target.value })}
            className="w-full px-4 py-2 border rounded"
            placeholder="My Awesome Server"
            required
          />
        </div>

        <div>
          <label className="block mb-2 font-semibold">Select Subscription</label>
          <select
            value={formData.subscriptionId}
            onChange={(e) => setFormData({ ...formData, subscriptionId: e.target.value })}
            className="w-full px-4 py-2 border rounded"
            required
          >
            <option value="">Choose a subscription...</option>
            {subscriptions.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.plan_name} - ${sub.price}/month
              </option>
            ))}
          </select>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded p-4">
          <h3 className="font-bold mb-2">Important:</h3>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Server will be deployed automatically to Pterodactyl</li>
            <li>You will receive login credentials via email</li>
            <li>Setup usually takes 30-60 seconds</li>
            <li>You can manage the server from your dashboard</li>
          </ul>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 text-white py-3 rounded hover:bg-green-700 disabled:bg-gray-400 font-semibold"
        >
          {loading ? 'Creating Server...' : 'Create Server'}
        </button>
      </form>
    </div>
  )
}
