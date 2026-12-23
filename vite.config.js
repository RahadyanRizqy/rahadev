import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [react(), tailwindcss()],
    server: {
        port: 5173,
        proxy: {
            '/content.json': 'http://127.0.0.1:3000',
            '/api': 'http://127.0.0.1:3000',
            '/assets': 'http://127.0.0.1:3000',
            '/admin': 'http://127.0.0.1:3000',
            '/login': 'http://127.0.0.1:3000'
        }
    },
    build: {
        outDir: 'dist',
        assetsDir: 'bundle'
    }
});
