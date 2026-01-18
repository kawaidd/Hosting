'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, useAxios } from '@/hooks/useAuth'
import axios from 'axios'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)

function CheckoutForm({ plan, onSuccess }) {
  const stripe = useStripe()
  const elements = useElements()
  const axios = useAxios()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!stripe || !elements) return

    setLoading(true)
    setError('')

    try {
      const cardElement = elements.getElement(CardElement)
      const { paymentMethod, error: pmError } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      })

      if (pmError) {
        setError(pmError.message)
        setLoading(false)
        return
      }

      await axios.post('/billing/subscribe', {
        planId: plan.id,
        paymentMethodId: paymentMethod.id
      })

      onSuccess()
    } catch (err) {
      setError(err.response?.data?.error || 'Payment failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      
      <div className="p-4 border rounded">
        <CardElement
          options={{
            style: {
              base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                  color: '#aab7c4',
                },
              },
            },
          }}
        />
      </div>

      <button
        type="submit"
        disabled={!stripe || loading}
        className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 disabled:bg-gray-400"
      >
        {loading ? 'Processing...' : `Subscribe for $${plan.price}/month`}
      </button>
    </form>
  )
}

export default function PricingPage() {
  const router = useRouter()
  const { user, token } = useAuth()
  const [plans, setPlans] = useState([])
  const [selectedPlan, setSelectedPlan] = useState(null)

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

  const handleSelectPlan = (plan) => {
    if (!token) {
      router.push('/login')
      return
    }
    setSelectedPlan(plan)
  }

  const handleSuccess = () => {
    setSelectedPlan(null)
    router.push('/dashboard')
  }

  if (selectedPlan) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-md">
        <button
          onClick={() => setSelectedPlan(null)}
          className="mb-4 text-blue-600 hover:underline"
        >
          ← Back to plans
        </button>

        <h1 className="text-3xl font-bold mb-8">Subscribe to {selectedPlan.name}</h1>

        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <h2 className="text-2xl font-bold mb-4">{selectedPlan.name}</h2>
          <p className="text-gray-600 mb-4">{selectedPlan.description}</p>
          <p className="text-3xl font-bold mb-4">
            ${selectedPlan.price}<span className="text-sm text-gray-500">/month</span>
          </p>
          <ul className="space-y-2">
            <li>✓ {selectedPlan.memory_mb}MB RAM</li>
            <li>✓ {selectedPlan.disk_gb}GB SSD</li>
            <li>✓ {selectedPlan.cpu_cores} CPU Cores</li>
          </ul>
        </div>

        <Elements stripe={stripePromise}>
          <CheckoutForm plan={selectedPlan} onSuccess={handleSuccess} />
        </Elements>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-center mb-12">Choose Your Plan</h1>

      <div className="grid md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <div key={plan.id} className="border rounded-lg p-6 hover:shadow-xl transition">
            <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
            <p className="text-gray-600 mb-4">{plan.description}</p>
            <div className="text-4xl font-bold mb-6">
              ${plan.price}<span className="text-sm text-gray-500">/month</span>
            </div>
            <ul className="mb-8 space-y-3">
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                {plan.memory_mb}MB RAM
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                {plan.disk_gb}GB SSD Storage
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                {plan.cpu_cores} CPU Cores
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                DDoS Protection
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                24/7 Support
              </li>
              <li className="flex items-center">
                <span className="text-green-500 mr-2">✓</span>
                Instant Setup
              </li>
            </ul>
            <button
              onClick={() => handleSelectPlan(plan)}
              className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 font-semibold"
            >
              Get Started
            </button>
          </div>
        ))}
      </div>

      <div className="mt-16 bg-gray-50 rounded-lg p-8">
        <h2 className="text-2xl font-bold mb-6 text-center">All plans include:</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="flex items-start">
            <span className="text-green-500 text-2xl mr-3">✓</span>
            <div>
              <h3 className="font-bold">Instant Deployment</h3>
              <p className="text-gray-600">Your server is ready in seconds</p>
            </div>
          </div>
          <div className="flex items-start">
            <span className="text-green-500 text-2xl mr-3">✓</span>
            <div>
              <h3 className="font-bold">Full Control Panel</h3>
              <p className="text-gray-600">Manage everything through our dashboard</p>
            </div>
          </div>
          <div className="flex items-start">
            <span className="text-green-500 text-2xl mr-3">✓</span>
            <div>
              <h3 className="font-bold">Automatic Backups</h3>
              <p className="text-gray-600">Your data is always safe</p>
            </div>
          </div>
          <div className="flex items-start">
            <span className="text-green-500 text-2xl mr-3">✓</span>
            <div>
              <h3 className="font-bold">24/7 Support</h3>
              <p className="text-gray-600">Expert help whenever you need it</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
