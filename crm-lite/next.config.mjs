/** @type {import('next').NextConfig} */
const nextConfig = {
  // Vercel deployment optimizations
  output: 'standalone',

  // Image optimization — allow external images if needed
  images: {
    unoptimized: false,
  },

  // Disable x-powered-by header
  poweredByHeader: false,
}

export default nextConfig
