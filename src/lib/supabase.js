import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  url &&
  key &&
  !url.includes('YOUR_PROJECT_ID') &&
  !key.includes('YOUR_SUPABASE')
);

async function timedFetch(input, init = {}, timeoutMs = 20000) {
  const controller = new AbortController();
  const originalSignal = init.signal;
  const abortFromOriginal = () => controller.abort(originalSignal?.reason);

  if (originalSignal?.aborted) {
    abortFromOriginal();
  } else {
    originalSignal?.addEventListener('abort', abortFromOriginal, { once: true });
  }

  const timeout = setTimeout(() => {
    controller.abort(new Error('Supabase request timed out after 20 seconds. Check your connection and try again.'));
  }, timeoutMs);

  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
    originalSignal?.removeEventListener('abort', abortFromOriginal);
  }
}

export const supabase = isSupabaseConfigured
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      global: {
        fetch: timedFetch,
      },
    })
  : null;

export async function diagnoseSupabaseConnection() {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase URL or anon key is missing from this production build.' };
  }
  let parsed;
  try { parsed = new URL(url); }
  catch { return { ok: false, message: 'VITE_SUPABASE_URL is not a valid URL. Copy the Project URL exactly from Supabase project settings.' }; }
  if (parsed.protocol !== 'https:') {
    return { ok: false, message: `The configured Supabase URL must use HTTPS (current host: ${parsed.host}).` };
  }
  const baseUrl = url.endsWith('/') ? url.slice(0, -1) : url;
  const endpoint = `${baseUrl}/auth/v1/health`;
  try {
    const response = await timedFetch(endpoint, {
      method: 'GET',
      headers: { apikey: key },
      cache: 'no-store'
    }, 6000);
    const detail = (await response.text()).slice(0, 300);
    if (!response.ok) {
      return { ok: false, message: `Supabase host ${parsed.host} responded with HTTP ${response.status}${detail ? `: ${detail}` : ''}. Check that this is the correct active project URL and that the anon key belongs to it.` };
    }
    return { ok: true, host: parsed.host, status: response.status };
  } catch (error) {
    const detail = error?.message || String(error);
    return { ok: false, message: `The browser could not reach ${parsed.host} (${detail}). Check the exact Project URL, project availability, DNS/network access and browser request blocking. The anon key is not displayed.` };
  }
}
