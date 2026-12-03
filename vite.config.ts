import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base: GitHub Pages serves the site from a sub-path.
export default defineConfig({ base: './', plugins: [react()] });
