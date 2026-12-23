import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));

function copyDir(src, dest) {
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
        const from = path.join(src, entry.name);
        const to = path.join(dest, entry.name);
        if (entry.isDirectory()) copyDir(from, to);
        else fs.copyFileSync(from, to);
    }
}

// Copy runtime data (content.json + assets) into dist so the static build
// works on static hosts (Cloudflare Pages) without the Node CMS server.
function copyContentAndAssets() {
    return {
        name: 'copy-content-and-assets',
        apply: 'build',
        closeBundle() {
            const dist = path.resolve(root, 'dist');
            fs.mkdirSync(dist, { recursive: true });
            const content = path.join(root, 'data', 'content.json');
            if (fs.existsSync(content)) fs.copyFileSync(content, path.join(dist, 'content.json'));
            copyDir(path.join(root, 'assets'), path.join(dist, 'assets'));
        }
    };
}

export default defineConfig({
    plugins: [react(), tailwindcss(), copyContentAndAssets()],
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
