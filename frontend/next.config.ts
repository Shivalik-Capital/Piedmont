import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  rewrites: async () => {
    if (process.env.NODE_ENV === "development") {
      return [
        {
          source: "/api/:path*",
          destination: "http://127.0.0.1:8000/api/:path*",
        },
      ];
    }
    return [];
  },
  redirects: async () => {
    return [
      { source: "/dashboard", destination: "/replay", permanent: false },
      { source: "/intelligence", destination: "/replay", permanent: false },
      { source: "/portfolio", destination: "/", permanent: false },
      { source: "/screener", destination: "/", permanent: false },
      { source: "/watchlist", destination: "/", permanent: false },
      { source: "/equities", destination: "/", permanent: false },
      { source: "/equities/:path*", destination: "/", permanent: false },
      { source: "/calendar", destination: "/", permanent: false },
      { source: "/macro", destination: "/", permanent: false },
      { source: "/commodities", destination: "/", permanent: false },
      { source: "/learn", destination: "/", permanent: false },
      { source: "/learn/:path*", destination: "/", permanent: false },
      { source: "/copilot", destination: "/", permanent: false },
      { source: "/legal", destination: "/", permanent: false },
      { source: "/legal/:path*", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
