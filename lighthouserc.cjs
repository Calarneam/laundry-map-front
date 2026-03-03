module.exports = {
  ci: {
    collect: {
      // Serve the built files and run Lighthouse against them
      staticDistDir: './dist',
      url: ['http://localhost/'],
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
