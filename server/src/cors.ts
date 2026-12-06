export function allowClientOrigin(
  origin: string | undefined,
  callback: (err: Error | null, allow?: boolean) => void
) {
  const allowed = process.env.CLIENT_BASE_URL;
  if (allowed && (!origin || origin === allowed)) {
    callback(null, true);
    return;
  }
  callback(new Error('Not allowed by CORS'), false);
}
