import './globals.css'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

export const metadata = {
  title: {
    template: '%s | ADHD Rapid Care',
    default: 'ADHD Rapid Care | Australia\'s ADHD Telehealth Clinic'
  },
  description: 'Australia\'s first specialist ADHD care clinic. Weekly check-ins, monthly nurse sessions, and affordable online support.',
  keywords: 'ADHD, telehealth, Australia, care plan, monitoring, nurse support, mental health',
  openGraph: {
    title: 'ADHD Rapid Care | Australia\'s ADHD Telehealth Clinic',
    description: 'Australia\'s first specialist ADHD care clinic. Weekly check-ins, monthly nurse sessions, and affordable online support.',
    type: 'website',
    locale: 'en_AU',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ADHD Rapid Care | Australia\'s ADHD Telehealth Clinic',
    description: 'Australia\'s first specialist ADHD care clinic. Weekly check-ins, monthly nurse sessions, and affordable online support.',
  },
  robots: {
    index: true,
    follow: true,
  },
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans">
        {children}
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </body>
    </html>
  )
}
