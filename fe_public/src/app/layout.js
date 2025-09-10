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
        
        {/* Google Tag Manager */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-P58LHSSB');
            `,
          }}
        />
        {/* End Google Tag Manager */}
      </head>
      <body className="font-sans">
        {/* Google Tag Manager (noscript) */}
        <noscript
          dangerouslySetInnerHTML={{
            __html: `<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-P58LHSSB" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
          }}
        />
        {/* End Google Tag Manager (noscript) */}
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
