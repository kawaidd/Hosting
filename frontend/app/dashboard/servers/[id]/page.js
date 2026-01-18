'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth, useAxios } from '@/hooks/useAuth'

export default function ServerDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const { token } = useAuth()
  const axios = useAxios()
  
  const [server, setServer] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) {
      router.push('/login')
      return
    }
    fetchServer()
  }, [token])

  const fetchServer = async () => {
    try {
      const response = await axios.get(`/servers/${params.id}`)
      setServer(response.data)
    } catch (error) {
      console.error('Failed to fetch server:', error)
    } finally {
      setLoading(false)
    }
  }

  const sendPowerAction = async (action) => {
    try {
      await axios.post(`/servers/${params.id}/power`, { action })
      alert(`Server ${action} command sent`)
      fetchServer()
    } catch (error) {
      console.error('Power action failed:', error)
      alert('Failed to send command')
    }
  }

  const deleteServer = async () => {
    if (!confirm('Are you sure you want to delete this server?')) return

    try {
      await axios.delete(`/servers/${params.id}`)
      router.push('/dashboard')
    } catch (error) {
      console.error('Failed to delete server:', error)
      alert('Failed to delete server')
    }
  }

  if (loading) {
    return <div className="container mx-auto px-4 py-12 text-center">Loading...</div>
  }

  if (!server) {
    return <div className="container mx-auto px-4 py-12 text-center">Server not found</div>
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">{server.name}</h1>

      <div className="bg-white p-6 rounded-lg shadow mb-8">
        <h2 className="text-xl font-bold mb-4">Server Information</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-gray-600">Status</p>
            <p className="font-semibold">{server.status}</p>
          </div>
          <div>
            <p className="text-gray-600">Pterodactyl ID</p>
            <p className="font-semibold">{server.pterodactyl_id}</p>
          </div>
          <div>
            <p className="text-gray-600">Created</p>
            <p className="font-semibold">{new Date(server.created_at).toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow mb-8">
        <h2 className="text-xl font-bold mb-4">Power Management</h2>
        <div className="flex gap-4">
          <button
            onClick={() => sendPowerAction('start')}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Start
          </button>
          <button
            onClick={() => sendPowerAction('stop')}
            className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700"
          >
            Stop
          </button>
          <button
            onClick={() => sendPowerAction('restart')}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Restart
          </button>
          <button
            onClick={() => sendPowerAction('kill')}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Force Stop
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4 text-red-600">Danger Zone</h2>
        <button
          onClick={deleteServer}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          Delete Server
        </button>
      </div>
    </div>
  )
}
