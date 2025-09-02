'use client'

import { useRouter } from 'next/navigation'
import Header from '../../components/Header'
import Footer from '../../components/Footer'

export default function MedicationsPage() {
  const router = useRouter()

  return (
    <>
      <Header />
      <main className="min-h-screen py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
              ADHD Medications
            </h1>
            <p className="text-xl text-gray-600 mb-12 text-center">
              Understand common ADHD medications and the importance of regular monitoring.
            </p>

            <div className="bg-blue-50 p-8 rounded-lg mb-8">
              <h2 className="text-2xl font-semibold mb-4">Important Notice</h2>
              <p className="text-gray-600">
                All medications should be prescribed and monitored by qualified healthcare professionals. 
                Our care plan provides ongoing support for safe medication use.
              </p>
            </div>

            <div className="text-center">
              <button
                onClick={() => router.push('/care-plan')}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Get Professional Support
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
