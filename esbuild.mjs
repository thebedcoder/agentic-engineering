import * as esbuild from 'esbuild';
import { execFileSync } from 'child_process';
import { mkdirSync } from 'fs';

const watch = process.argv.includes('--watch');
const isProd = !watch;

// Ensure output directories exist
mkdirSync('out', { recursive: true });
mkdirSync('dist', { recursive: true });

async function build() {
  // Extension host — CommonJS, Node, vscode is external
  const hostCtx = await esbuild.context({
    entryPoints: ['src/extension.ts'],
    bundle: true,
    outfile: 'out/extension.js',
    external: ['vscode'],
    format: 'cjs',
    platform: 'node',
    target: 'node18',
    sourcemap: true,
    minify: isProd,
  });

  // Webview — IIFE, browser, bundle React + everything
  const webviewCtx = await esbuild.context({
    entryPoints: ['webview-src/index.tsx'],
    bundle: true,
    outfile: 'dist/webview.js',
    format: 'iife',
    platform: 'browser',
    target: 'es2020',
    sourcemap: true,
    minify: isProd,
    jsx: 'automatic',
    jsxImportSource: 'react',
    define: {
      'process.env.NODE_ENV': isProd ? '"production"' : '"development"',
    },
  });

  if (watch) {
    await hostCtx.watch();
    await webviewCtx.watch();
    console.log('[esbuild] watching for changes...');
  } else {
    await hostCtx.rebuild();
    await webviewCtx.rebuild();
    hostCtx.dispose();
    webviewCtx.dispose();

    // Build Tailwind CSS separately
    execFileSync(
      'npx',
      ['tailwindcss', '-i', 'webview-src/styles.css', '-o', 'dist/webview.css', '--minify'],
      { stdio: 'inherit' }
    );

    console.log('[esbuild] build complete ✓');
  }
}

build().catch((err) => {
  console.error('[esbuild] build failed:', err.message);
  process.exit(1);
});
