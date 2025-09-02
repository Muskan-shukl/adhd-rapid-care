'use client'

import { useRouter } from 'next/navigation'
import Header from '../../components/Header'
import Footer from '../../components/Footer'

export default function DiagnosisPage() {
  const router = useRouter()

  return (
    <>
      <Header />
      <main className="min-h-screen py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
              ADHD Diagnosis
            </h1>
            <p className="text-xl text-gray-600 mb-12 text-center">
              Take our online ADHD assessment to understand your symptoms and get connected with appropriate care options.
            </p>

            <div className="bg-blue-50 p-8 rounded-lg text-center">
              <h2 className="text-2xl font-semibold mb-4">Professional Assessment</h2>
              <p className="text-gray-600 mb-6">
                Our qualified healthcare professionals provide comprehensive ADHD assessments to help you understand your symptoms and get the support you need.
              </p>
              <button
                onClick={() => router.push('/care-plan')}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Start Assessment
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
