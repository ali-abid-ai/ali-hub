import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages hosts this project under /ali-hub/; Vercel hosts it at /.
const base = process.env.GITHUB_ACTIONS === 'true' ? '/ali-hub/' : '/';

export default defineConfig({
  base,
  plugins: [react()]
});
