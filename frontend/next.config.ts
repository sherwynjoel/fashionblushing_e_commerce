import type { NextConfig } from 'next'

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'
const apiHost = new URL(apiUrl).hostname

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: apiHost, pathname: '/uploads/**' },
      { protocol: 'https', hostname: apiHost, pathname: '/uploads/**' },
      { protocol: 'https', hostname: 'api.fashionblushing.in', pathname: '/uploads/**' },
    ],
  },
}

export default nextConfig
