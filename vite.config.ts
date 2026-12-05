import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the site under /<repository name>/, so follow the repo name
// (works even if the fork is renamed, e.g. NoctaviaMeshGenerator).
const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'EffectMeshGenerator'

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? `/${repositoryName}/` : '/',
  plugins: [react()],
  server: {
    port: 3000,
  },
})
