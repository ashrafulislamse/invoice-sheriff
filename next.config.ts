import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev server: allow the hosts the local browser/tunnel might use, so
  // Next 16's dev-asset origin check does not block hydration scripts.
  allowedDevOrigins: ["127.0.0.1", "localhost", "172.20.10.3"],
};

export default nextConfig;
