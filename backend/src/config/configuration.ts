export default () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '6060', 10),
  database: {
    url:
      process.env.DATABASE_URL ??
      'postgresql://postgres:postgres@localhost:5438/sri_satya_db?schema=public',
  },
  jwt: {
    secret: process.env.JWT_SECRET ?? 'sri-satya-dev-jwt-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  },
  admin: {
    email: process.env.ADMIN_EMAIL ?? 'admin@srisatya.org',
    password: process.env.ADMIN_PASSWORD ?? 'Admin@123',
    fullName: process.env.ADMIN_FULL_NAME ?? 'Sri Satya Admin',
  },
  r2: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? '',
    bucketName: process.env.R2_BUCKET_NAME ?? '',
    endpoint: process.env.R2_ENDPOINT ?? '',
    publicUrl: process.env.R2_PUBLIC_URL ?? '',
    region: process.env.R2_REGION ?? 'auto',
  },
  resend: {
    apiKey: process.env.RESEND_API_KEY ?? '',
    from: process.env.RESEND_FROM ?? '',
    to: process.env.CONTACT_NOTIFICATION_EMAIL ?? '',
    jobTo: process.env.JOB_NOTIFICATION_EMAIL ?? '',
  },
});
