'use client'

import { useRouter } from 'next/navigation'
import Header from '../../components/Header'
import Footer from '../../components/Footer'

export default function NursesPage() {
  const router = useRouter()

  return (
    <>
      <Header />
      <main className="min-h-screen py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
              Our Nurses
            </h1>
            <p className="text-xl text-gray-600 mb-12 text-center">
              Meet our team of trained nurses who provide ongoing support and monitoring for your ADHD care plan.
            </p>

            <div className="bg-blue-50 p-8 rounded-lg text-center">
              <h2 className="text-2xl font-semibold mb-4">Qualified Healthcare Professionals</h2>
              <p className="text-gray-600 mb-6">
                Our team consists of licensed nurses and healthcare professionals with specialized training in ADHD care and support.
              </p>
              <button
                onClick={() => router.push('/care-plan')}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Meet Our Team
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
