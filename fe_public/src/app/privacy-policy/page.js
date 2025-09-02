'use client'

import Header from '../../components/Header'
import Footer from '../../components/Footer'

export default function PrivacyPolicyPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
              Privacy Policy
            </h1>
            <p className="text-xl text-gray-600 mb-12 text-center">
              Learn how ADHD Rapid Care protects your data. We ensure patient confidentiality and compliance with Australian privacy law.
            </p>

            <div className="prose prose-lg max-w-none">
              <h2 className="text-2xl font-semibold mb-4">Data Protection</h2>
              <p className="text-gray-600 mb-6">
                We are committed to protecting your privacy and personal information. All data is handled in accordance with Australian privacy laws and healthcare regulations.
              </p>

              <h2 className="text-2xl font-semibold mb-4">Information We Collect</h2>
              <p className="text-gray-600 mb-6">
                We collect only the information necessary to provide you with quality healthcare services, including medical history, contact information, and treatment records.
              </p>

              <h2 className="text-2xl font-semibold mb-4">How We Use Your Information</h2>
              <p className="text-gray-600 mb-6">
                Your information is used solely for providing healthcare services, treatment planning, and communication regarding your care.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
