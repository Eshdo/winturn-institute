import type { NextConfig } from "next";
import dns from "dns";

try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch {
  // Ignore in environments where setServers is restricted
}

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
