/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['api.dicebear.com', 'localhost'],
  },
  experimental: {
    appDir: true,
  },
}

module.exports = nextConfig
