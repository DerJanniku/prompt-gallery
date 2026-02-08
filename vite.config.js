import { defineConfig } from 'vite';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
    // Serve from project root
    root: '.',
    server: {
        // User requested a "totally different" port
        port: 8080,
        strictPort: true,
        proxy: {
            '/api': {
                target: 'http://localhost:3000',
                changeOrigin: true
            }
        }
    },
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                setup: resolve(__dirname, 'setup.html'),
                login: resolve(__dirname, 'login.html')
            }
        }
    },
    resolve: {
        alias: {
            '/js': resolve(__dirname, 'js'),
            '/css': resolve(__dirname, 'css'),
        },
    },
});
