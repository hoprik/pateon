import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import {viteSingleFile} from "vite-plugin-singlefile";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), viteSingleFile()],
    build: {
        // Опционально: укажите кастомные настройки сборки
        target: 'esnext',
        assetsInlineLimit: 100000000, // Инлайнит ресурсы до этого размера (в байтах)
    },
    assetsInclude: ['**/*.gltf', '**/*.glb', '**/*.exr', '**/*.hdr'],
})
