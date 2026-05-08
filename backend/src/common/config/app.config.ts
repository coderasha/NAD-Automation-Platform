export default () => ({
  app: {
    name: 'NAD Automation Platform',
    env: process.env.NODE_ENV ?? 'development',
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessTtl: process.env.JWT_ACCESS_TTL ?? '15m',
    refreshTtl: process.env.JWT_REFRESH_TTL ?? '7d',
  },
  redis: {
    url: process.env.REDIS_URL,
  },
  storage: {
    endpoint: process.env.MINIO_ENDPOINT,
    port: Number(process.env.MINIO_PORT ?? 9000),
    useSSL: process.env.MINIO_USE_SSL === 'true',
    accessKey: process.env.MINIO_ACCESS_KEY,
    secretKey: process.env.MINIO_SECRET_KEY,
    buckets: {
      uploads: process.env.MINIO_BUCKET_UPLOADS,
      generated: process.env.MINIO_BUCKET_GENERATED,
      reports: process.env.MINIO_BUCKET_REPORTS,
      logs: process.env.MINIO_BUCKET_LOGS,
      screenshots: process.env.MINIO_BUCKET_SCREENSHOTS,
    },
  },
  nad: {
    apiBaseUrl: process.env.NAD_API_BASE_URL,
    apiClientId: process.env.NAD_API_CLIENT_ID,
    apiClientSecret: process.env.NAD_API_CLIENT_SECRET,
    portalUrl: process.env.NAD_PORTAL_URL,
    portalUsername: process.env.NAD_PORTAL_USERNAME,
    portalPassword: process.env.NAD_PORTAL_PASSWORD,
    playwrightHeadless: process.env.PLAYWRIGHT_HEADLESS !== 'false',
  },
});
