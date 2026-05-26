/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    POLYMIND_APP_NAME: 'PolyMind',
    POLYMIND_DESC: 'Multi-Model AI Playground',
  },
}

module.exports = nextConfig