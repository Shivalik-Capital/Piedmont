export function getApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL || '';
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const isLocalBrowser = host === 'localhost' || host === '127.0.0.1';
    if (!isLocalBrowser) {
      // On deployed Vercel domains, always route /api/* to the same-origin serverless handler
      // so stale localhost or dead external backend env vars never cause CORS errors or hangs.
      return '';
    }
  }
  return configured;
}
