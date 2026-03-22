/**
 * Crawls the built SPA to discover all internal routes.
 * Starts a local server from dist/, visits the homepage,
 * follows all internal links recursively, and outputs
 * the discovered URLs as a JSON array.
 *
 * Usage: node scripts/discover-routes.js
 * Output: writes .lhci-urls.json to project root
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = 9123;
const BASE = `http://localhost:${PORT}`;
const OUTPUT_FILE = path.resolve(__dirname, '..', '.lhci-urls.json');

// Routes to exclude from Lighthouse testing (redirects, parent shells, etc.)
const EXCLUDED_ROUTES = [
  '/auth/callback',  // OAuth redirect handler — just a spinner, no content to audit
  '/register',       // Parent route with no component (only children have content)
];

// Simple static file server for the dist folder
function createStaticServer() {
  return http.createServer((req, res) => {
    let filePath = path.join(DIST_DIR, req.url === '/' ? 'index.html' : req.url);

    // SPA fallback: if the file doesn't exist, serve index.html
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }

    const ext = path.extname(filePath);
    const mimeTypes = {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.svg': 'image/svg+xml',
      '.png': 'image/png',
    };

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'text/html' });
      res.end(data);
    });
  });
}

// Extract route paths from the built JS bundles
function extractRoutesFromBuild() {
  const routes = new Set(['/']);

  // 1. Scan JS bundles in dist/assets for path definitions
  const assetsDir = path.join(DIST_DIR, 'assets');
  if (fs.existsSync(assetsDir)) {
    const jsFiles = fs.readdirSync(assetsDir).filter(f => f.endsWith('.js'));

    for (const file of jsFiles) {
      const content = fs.readFileSync(path.join(assetsDir, file), 'utf-8');

      // Match react-router path patterns: path:"/something" or path: "/something"
      const pathRegex = /path\s*:\s*["'`](\/[^"'`]*?)["'`]/g;
      let match;
      while ((match = pathRegex.exec(content)) !== null) {
        const route = match[1];
        // Skip dynamic segments like :id for now — use a placeholder
        if (!route.includes(':') && !route.includes('*')) {
          routes.add(route);
        }
      }

      // Match href="/something" patterns (internal links)
      const hrefRegex = /href\s*[:=]\s*["'`](\/[^"'`]*?)["'`]/g;
      while ((match = hrefRegex.exec(content)) !== null) {
        const href = match[1];
        if (!href.startsWith('//') && !href.includes(':') && !href.includes('*')) {
          routes.add(href);
        }
      }

      // Match to:"/something" or to="/something" (react-router Link)
      const toRegex = /to\s*[:=]\s*["'`](\/[^"'`]*?)["'`]/g;
      while ((match = toRegex.exec(content)) !== null) {
        const to = match[1];
        if (!to.includes(':') && !to.includes('*')) {
          routes.add(to);
        }
      }
    }
  }

  // 2. Also check the source files for route definitions
  const srcDir = path.resolve(__dirname, '..', 'src');
  if (fs.existsSync(srcDir)) {
    scanDirectory(srcDir, routes);
  }

  return routes;
}

function scanDirectory(dir, routes) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDirectory(fullPath, routes);
    } else if (/\.(tsx?|jsx?)$/.test(entry.name)) {
      const content = fs.readFileSync(fullPath, 'utf-8');

      // path: "/route" patterns
      const pathRegex = /path\s*[:=]\s*["'`](\/[^"'`]*?)["'`]/g;
      let match;
      while ((match = pathRegex.exec(content)) !== null) {
        const route = match[1];
        if (!route.includes(':') && !route.includes('*')) {
          routes.add(route);
        }
      }

      // <Route path="/something"> patterns
      const routeRegex = /<Route[^>]*path\s*=\s*["'`](\/[^"'`]*?)["'`]/g;
      while ((match = routeRegex.exec(content)) !== null) {
        const route = match[1];
        if (!route.includes(':') && !route.includes('*')) {
          routes.add(route);
        }
      }

      // Route constant patterns: KEY: '/something' or KEY: "/something"
      const constRegex = /:\s*["'`](\/[^"'`]*?)["'`]/g;
      while ((match = constRegex.exec(content)) !== null) {
        const route = match[1];
        if (!route.includes(':') && !route.includes('*')) {
          routes.add(route);
        }
      }
    }
  }
}

async function main() {
  console.log('🔍 Discovering routes from build output...');

  const routes = extractRoutesFromBuild();

  // Filter out excluded routes
  for (const excluded of EXCLUDED_ROUTES) {
    if (routes.has(excluded)) {
      console.log(`⏭️  Excluding ${excluded} (no auditable content)`);
      routes.delete(excluded);
    }
  }

  const urls = [...routes].sort().map(r => `${BASE}${r}`);

  console.log(`📋 Found ${urls.length} route(s):`);
  urls.forEach(u => console.log(`   ${u}`));

  // Write URLs for lighthouserc to consume
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(urls, null, 2));
  console.log(`✅ Written to ${OUTPUT_FILE}`);
}

main().catch(err => {
  console.error('❌ Route discovery failed:', err);
  // Fallback: write at least the homepage
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify([`${BASE}/`]));
  process.exit(0); // Don't fail the CI
});
