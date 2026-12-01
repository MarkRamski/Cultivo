/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    CULTIVO_API_URL: process.env.CULTIVO_API_URL || "http://localhost:3001",
  },
};
module.exports = nextConfig;
