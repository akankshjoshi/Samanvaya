/**
 * api.ts — where the Python AI server lives.
 *
 * Locally this is the camera_monitor.py process on port 8082. On a deployed
 * build (Vercel) there is no localhost, so the URL must come from the
 * VITE_AI_API environment variable — point it at a tunnel (ngrok/cloudflared)
 * or a hosted GPU box. If it is unset, the AI panels simply show "offline"
 * instead of hanging; the rest of the app works normally.
 */
export const API_BASE: string =
  (import.meta.env.VITE_AI_API as string | undefined) ?? 'http://localhost:8082';
