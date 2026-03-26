import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import viteCommonjs from 'vite-plugin-commonjs'
import path from 'path'

const vectorIconsPlugin = () => ({
  name: 'vector-icons-mock',
  resolveId(source) {
    if (source.includes('react-native-vector-icons')) {
      return path.resolve(__dirname, 'src/mocks/vectorIcons.jsx');
    }
  }
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), viteCommonjs(), vectorIconsPlugin()],
  optimizeDeps: {
    include: ['@emotion/is-prop-valid'],
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
      },
    },
  },
  resolve: {
    alias: {
      'react-native/Libraries/Utilities/codegenNativeComponent': path.resolve(__dirname, 'src/mocks/codegenNativeComponent.js'),
      'react-native': 'react-native-web'
    },
    extensions: ['.web.js', '.js', '.jsx', '.json', '.ts', '.tsx']
  },
  build: {
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    // Enable code splitting
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'firebase-vendor': ['firebase/app', 'firebase/auth'],
          'ui-vendor': ['lucide-react'],
        },
      },
    },
    // Chunk size warnings
    chunkSizeWarningLimit: 500, // 500 KB
    // Minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.logs in production
        drop_debugger: true,
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
})
