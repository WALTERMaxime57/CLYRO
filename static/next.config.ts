/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["@prisma/client", "prisma"],
  },
  // output: "standalone", // optionnel si tu dockerises le front
};

export default nextConfig;