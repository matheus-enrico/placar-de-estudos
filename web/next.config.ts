import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Outro site não pode pôr o placar dentro de uma página dele e enganar o clique da pessoa.
  headers: async () => [
    { source: "/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'none'" }, { key: "X-Frame-Options", value: "DENY" }] },
  ],
};

export default nextConfig;
