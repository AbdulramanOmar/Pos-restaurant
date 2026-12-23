import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    // Target modern browsers for smaller output
    target: 'es2020',
    // Vendor chunks may exceed 500KB but that's OK since they're cached independently
    chunkSizeWarningLimit: 500,
    // Enable CSS code splitting (each lazy chunk gets its own CSS)
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        // Manual chunk splitting — Rolldown requires a function
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // React core — cached long-term, rarely changes
            if (id.includes('react-dom') || id.includes('/react/')) {
              return 'vendor-react'
            }
            // Router
            if (id.includes('react-router')) {
              return 'vendor-router'
            }
            // Data layer
            if (id.includes('@tanstack/react-query')) {
              return 'vendor-query'
            }
            // Charts — heaviest dependency (~400KB), only loaded by Dashboard & Reports
            if (id.includes('recharts') || id.includes('d3-') || id.includes('victory')) {
              return 'vendor-recharts'
            }
            // Icons
            if (id.includes('lucide-react')) {
              return 'vendor-icons'
            }
            // Forms
            if (id.includes('react-hook-form') || id.includes('@hookform') || id.includes('/zod/')) {
              return 'vendor-forms'
            }
          }
        },
      },
    },
  },
  // Vite 8 uses oxc — define console methods as no-ops in production
  oxc: {
    transform: {
      define: {
        'console.log': '(() => {})',
        'console.info': '(() => {})',
        'console.debug': '(() => {})',
        'console.warn': '(() => {})',
      },
    },
  },
})

