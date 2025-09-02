'use client'

import Header from '../../components/Header'
import Footer from '../../components/Footer'

export default function TermsOfServicePage() {
  return (
    <>
      <Header />
      <main className="min-h-screen py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
              Terms of Service
            </h1>
            <p className="text-xl text-gray-600 mb-12 text-center">
              Review the terms and conditions for using ADHD Rapid Care services, including subscriptions, payments, and cancellation policies.
            </p>

            <div className="prose prose-lg max-w-none">
              <h2 className="text-2xl font-semibold mb-4">Service Agreement</h2>
              <p className="text-gray-600 mb-6">
                By using our services, you agree to these terms and conditions. Please read them carefully before proceeding with any services.
              </p>

              <h2 className="text-2xl font-semibold mb-4">Subscription Terms</h2>
              <p className="text-gray-600 mb-6">
                Our care plan subscriptions are billed monthly and can be cancelled at any time. No long-term commitments required.
              </p>

              <h2 className="text-2xl font-semibold mb-4">Payment and Cancellation</h2>
              <p className="text-gray-600 mb-6">
                Payments are processed securely and you can cancel your subscription at any time through your account settings or by contacting our support team.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
