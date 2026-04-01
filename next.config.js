/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['82.193.98.232'],
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:5555/api/:path*',
      },
      {
        source: '/auth/:path*',
        destination: 'http://localhost:5555/auth/:path*',
      },
      {
        source: '/calc/:path*',
        destination: 'http://localhost:5555/calc/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
