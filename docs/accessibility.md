# Accessibility (a11y) Implementation

## Overview
This application follows WCAG 2.1 accessibility guidelines to ensure it is usable by everyone, including people with disabilities.

## Features Implemented

### Semantic HTML Structure
- Proper use of semantic HTML5 elements (`<main>`, `<header>`, `<nav>`, etc.)
- Logical heading hierarchy
- Main content area with unique `id="main-content"`

### Keyboard Navigation
- Full keyboard accessibility with Tab key navigation
- Visible focus indicators on all interactive elements
- Logical tab order throughout the application
- Skip-to-main-content link for keyboard users (visible on focus)

### ARIA Labels and Roles
- ARIA labels on video background element
- Descriptive labels on form controls
- Proper labeling of language selector
- Screen reader friendly component structure

### Language Support
- Dynamic `lang` attribute on `<html>` element
- Updates automatically when language changes
- Helps screen readers pronounce content correctly

### Focus Management
- Enhanced focus indicators with 2px outline and offset
- High contrast focus states for better visibility
- Consistent focus styling across all interactive elements

### Skip Links
- "Skip to main content" link appears on Tab focus
- Allows keyboard users to bypass repetitive navigation
- Available in all supported languages

## Testing Accessibility

### Keyboard Navigation
1. Press Tab to move forward through focusable elements
2. Press Shift+Tab to move backward
3. Press Enter or Space to activate buttons/links
4. Use arrow keys in dropdown menus

### Screen Reader Testing
Test with popular screen readers:
- NVDA (Windows)
- JAWS (Windows)
- VoiceOver (macOS/iOS)
- TalkBack (Android)

### Automated Testing
Consider using these tools:
- axe DevTools browser extension
- Lighthouse accessibility audit
- WAVE browser extension

## Best Practices

### When Adding New Features
1. Use semantic HTML elements
2. Add appropriate ARIA labels
3. Ensure keyboard accessibility
4. Test with keyboard only (no mouse)
5. Verify focus indicators are visible
6. Check color contrast ratios (4.5:1 minimum)

### When Adding Images
- Always include descriptive `alt` text
- Use empty `alt=""` for decorative images
- Consider `aria-label` for complex images

### When Adding Forms
- Label all form inputs properly
- Group related fields with `<fieldset>`
- Provide error messages and validation
- Ensure proper tab order

## WCAG 2.1 Compliance

This implementation addresses the following WCAG criteria:
- **1.1.1** Non-text Content (Level A)
- **1.3.1** Info and Relationships (Level A)
- **2.1.1** Keyboard (Level A)
- **2.4.1** Bypass Blocks (Level A)
- **2.4.7** Focus Visible (Level AA)
- **3.1.1** Language of Page (Level A)
- **3.1.2** Language of Parts (Level AA)
- **4.1.2** Name, Role, Value (Level A)

## Resources
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [MDN Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)
- [WebAIM](https://webaim.org/)
