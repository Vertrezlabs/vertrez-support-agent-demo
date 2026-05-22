/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Transformers.js runs natively in Node; keep it out of the webpack bundle.
  serverExternalPackages: ['@huggingface/transformers'],
};

export default nextConfig;
