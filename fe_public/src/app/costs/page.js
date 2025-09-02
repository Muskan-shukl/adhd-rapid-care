'use client'

import { useRouter } from 'next/navigation'
import Header from '../../components/Header'
import Footer from '../../components/Footer'

export default function CostsPage() {
  const router = useRouter()

  return (
    <>
      <Header />
      <main className="min-h-screen py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
              ADHD Care Plan Pricing
            </h1>
            <p className="text-xl text-gray-600 mb-12 text-center">
              Simple, transparent pricing for ADHD support. Only $79 per month or $20 per week.
            </p>

            <div className="bg-green-50 p-8 rounded-lg text-center mb-8">
              <div className="text-4xl font-bold text-green-600 mb-2">$79/month</div>
              <div className="text-xl text-gray-600 mb-4">or $20 per week</div>
              <p className="text-gray-600">Weekly monitoring and nurse sessions included</p>
            </div>

            <div className="text-center">
              <button
                onClick={() => router.push('/care-plan')}
                className="bg-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                Start Your Care Plan
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
