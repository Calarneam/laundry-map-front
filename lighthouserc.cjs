const fs = require('fs');
const path = require('path');

// Load discovered URLs from build, fallback to homepage
const urlsFile = path.resolve(__dirname, '.lhci-urls.json');
let urls = ['http://localhost:9123/'];
if (fs.existsSync(urlsFile)) {
  try {
    urls = JSON.parse(fs.readFileSync(urlsFile, 'utf-8'));
    console.log(`Lighthouse will test ${urls.length} URL(s):`, urls);
  } catch (e) {
    console.warn('Failed to read .lhci-urls.json, using default homepage');
  }
}

module.exports = {
  ci: {
    collect: {
      // Serve the built files and run Lighthouse against them
      staticDistDir: './dist',
      url: urls,
      numberOfRuns: 1,
    },
    assert: {
      assertions: {
        // Accessibility score must be at least 90/100
        'categories:accessibility': ['error', { minScore: 0.9 }],
        // Individual a11y audits — warn on failure
        'color-contrast': 'warn',
        'image-alt': 'warn',
        'label': 'warn',
        'link-name': 'warn',
        'button-name': 'warn',
        'html-has-lang': 'error',
        'html-lang-valid': 'error',
        'document-title': 'error',
        'meta-viewport': 'warn',
      },
    },
    upload: {
      // Use temporary public storage (no server needed)
      target: 'temporary-public-storage',
    },
  },
};
