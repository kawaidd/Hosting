'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import axios from 'axios'

export default function Home() {
  const [plans, setPlans] = useState([])

  useEffect(() => {
    fetchPlans()
  }, [])

  const fetchPlans = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/billing/plans`)
      setPlans(response.data)
    } catch (error) {
      console.error('Failed to fetch plans:', error)
    }
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <section className="text-center mb-16">
        <h1 className="text-5xl font-bold mb-4">Professional Game Server Hosting</h1>
        <p className="text-xl text-gray-600 mb-8">
          High-performance servers for Minecraft, CS:GO, and VDS hosting
        </p>
        <Link 
          href="/register"
          className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700"
        >
          Get Started
        </Link>
      </section>

      <section>
        <h2 className="text-3xl font-bold text-center mb-12">Our Plans</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div key={plan.id} className="border rounded-lg p-6 hover:shadow-lg transition">
              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              <p className="text-gray-600 mb-4">{plan.description}</p>
              <div className="text-3xl font-bold mb-4">
                ${plan.price}<span className="text-sm text-gray-500">/month</span>
              </div>
              <ul className="mb-6 space-y-2">
                <li>✓ {plan.memory_mb}MB RAM</li>
                <li>✓ {plan.disk_gb}GB SSD Storage</li>
                <li>✓ {plan.cpu_cores} CPU Cores</li>
                <li>✓ DDoS Protection</li>
                <li>✓ 24/7 Support</li>
              </ul>
              <Link
                href="/register"
                className="block w-full bg-blue-600 text-white text-center py-2 rounded hover:bg-blue-700"
              >
                Order Now
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16 text-center">
        <h2 className="text-3xl font-bold mb-8">Why Choose Us?</h2>
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="font-bold mb-2">Instant Setup</h3>
            <p className="text-gray-600">Server deployed in seconds</p>
          </div>
          <div>
            <div className="text-4xl mb-4">🛡️</div>
            <h3 className="font-bold mb-2">DDoS Protection</h3>
            <p className="text-gray-600">Enterprise-grade security</p>
          </div>
          <div>
            <div className="text-4xl mb-4">💬</div>
            <h3 className="font-bold mb-2">24/7 Support</h3>
            <p className="text-gray-600">Always here to help</p>
          </div>
          <div>
            <div className="text-4xl mb-4">📊</div>
            <h3 className="font-bold mb-2">Easy Management</h3>
            <p className="text-gray-600">Intuitive control panel</p>
          </div>
        </div>
      </section>
    </div>
  )
}
