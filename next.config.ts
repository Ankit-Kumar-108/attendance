import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ["http://localhost:3000", "http://10.15.76.163"],
  serverExternalPackages: ["@prisma/client", "@prisma/adapter-libsql", "@libsql/client"]
};

export default nextConfig;
