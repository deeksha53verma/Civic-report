import DynamicChatbot from './components/DynamicChatbot';

export const metadata = {
  title: 'Civic Reporter - Jharkhand',
  description: 'AI-powered civic issue reporting portal for Jharkhand',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script src="https://cdn.tailwindcss.com"></script>
        {/* EXIF reader for extracting GPS from images */}
        <script src="https://unpkg.com/exifr/dist/lite.umd.js"></script>
        {/* Charts for analytics */}
        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      </head>
      <body style={{ fontFamily: 'Inter, ui-sans-serif, system-ui' }}>
        {children}
        <DynamicChatbot />
      </body>
    </html>
  )
}
