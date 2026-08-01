function validateEnv() {
  const missing = [];
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 16) {
    missing.push("SESSION_SECRET (must be at least 16 characters)");
  }
  if (!process.env.ADMIN_PASSWORD_HASH_B64) {
    missing.push("ADMIN_PASSWORD_HASH_B64");
  }
  if (missing.length > 0) {
    console.error(
      `\nMissing/invalid required environment variables:\n${missing
        .map((m) => `  - ${m}`)
        .join("\n")}\n\nCopy .env.example to .env and fill these in.\n`
    );
    process.exit(1);
  }
}

validateEnv();

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
