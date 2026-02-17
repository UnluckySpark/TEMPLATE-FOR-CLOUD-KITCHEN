# Contributing to Cloud Kitchen Website

Thank you for your interest in contributing! This document provides guidelines for developers who want to contribute to this project.

---

## 📋 Table of Contents

1. [Getting Started](#getting-started)
2. [Development Setup](#development-setup)
3. [Project Structure](#project-structure)
4. [Coding Standards](#coding-standards)
5. [Testing](#testing)
6. [Commit Guidelines](#commit-guidelines)
7. [Pull Request Process](#pull-request-process)
8. [Reporting Issues](#reporting-issues)

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: 18+ (LTS recommended)
- **pnpm**: Latest version (`npm install -g pnpm`)
- **Git**: Latest version
- **VS Code**: Recommended editor

### Fork & Clone

```bash
# Fork the repository on GitHub
# Then clone your fork
git clone https://github.com/YOUR_USERNAME/cloud-kitchen-website.git
cd cloud-kitchen-website

# Add upstream remote
git remote add upstream https://github.com/ORIGINAL_OWNER/cloud-kitchen-website.git
```

---

## 💻 Development Setup

### Install Dependencies

```bash
pnpm install
```

### Environment Variables

```bash
# Copy example environment file
cp templates/.env.example .env

# Edit .env with your values
# Required:
# - VITE_CONFIG_URL (Google Drive config URL)
# - VITE_APP_SECRET (random 32+ character string)
```

### Run Development Server

```bash
pnpm dev
# Open http://localhost:5173
```

### Available Scripts

```bash
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm preview          # Preview production build
pnpm lint             # Run ESLint
pnpm lint:fix         # Fix ESLint errors
pnpm format           # Format code with Prettier
pnpm format:check     # Check code formatting
pnpm typecheck        # Run TypeScript compiler check
pnpm test             # Run tests in watch mode
pnpm test:run         # Run tests once
pnpm test:ui          # Run tests with UI
pnpm test:coverage    # Run tests with coverage
pnpm check-all        # Run all checks (typecheck, lint, format, test, build)
pnpm clean            # Clean build artifacts
```

---

## 📁 Project Structure

```
src/
├── components/       # React components
│   ├── layout/      # Header, Footer, Layout
│   ├── home/        # Homepage components
│   ├── menu/        # Menu & filtering
│   ├── cart/        # Cart & checkout
│   ├── order/       # Order form & WhatsApp
│   └── common/      # Reusable components
├── pages/           # Route pages
├── services/        # Business logic & API calls
├── utils/           # Helper functions
├── hooks/           # Custom React hooks
├── context/         # React Context providers
├── types/           # TypeScript interfaces
└── tests/           # Test files
```

---

## 🎨 Coding Standards

### TypeScript

- **Use strict typing**: Avoid `any` unless absolutely necessary
- **Define interfaces**: For all data structures
- **Use type inference**: Where types are obvious
- **Document complex types**: With JSDoc comments

**Example:**
```typescript
/**
 * Calculate bill breakdown with tax-inclusive pricing
 * @param items - Cart items
 * @param deliveryType - 'home' or 'train'
 * @param config - App configuration
 * @returns Bill breakdown with total
 */
export function calculateBill(
  items: CartItem[],
  deliveryType: 'home' | 'train',
  config: AppConfig
): BillBreakdown {
  // Implementation
}
```

### React Components

- **Use functional components**: With hooks
- **Props interface**: Define for all components
- **Default exports**: For pages (lazy loading)
- **Named exports**: For reusable components
- **Destructure props**: In function signature

**Example:**
```typescript
interface MenuCardProps {
  item: MenuItem
  className?: string
  onAddToCart?: (item: MenuItem) => void
}

export function MenuCard({ item, className = '', onAddToCart }: MenuCardProps) {
  // Component logic
}
```

### CSS/Tailwind

- **Use Tailwind utilities**: Prefer over custom CSS
- **Responsive design**: Mobile-first approach
- **Consistent spacing**: Use Tailwind spacing scale
- **Color palette**: Use theme colors from config
- **Dark mode**: Not implemented yet (future feature)

**Example:**
```typescript
<div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
  {/* Content */}
</div>
```

### File Naming

- **Components**: PascalCase (e.g., `MenuCard.tsx`)
- **Utilities**: camelCase (e.g., `billCalculator.ts`)
- **Types**: camelCase (e.g., `menu.ts`)
- **Tests**: Match source file with `.test.ts` suffix (e.g., `billCalculator.test.ts`)

---

## 🧪 Testing

### Writing Tests

- **Test file location**: `src/tests/` directory
- **Test file naming**: `[filename].test.ts` or `[filename].test.tsx`
- **Test coverage**: Aim for 80%+ for critical utilities
- **Test structure**: Use `describe` blocks for organization

**Example:**
```typescript
import { describe, it, expect } from 'vitest'
import { calculateBill } from '../utils/billCalculator'

describe('calculateBill', () => {
  describe('Subtotal Calculation', () => {
    it('calculates subtotal correctly for single item', () => {
      const items = [{ id: '1', price: 100, quantity: 2 }]
      const bill = calculateBill(items, 'home', mockConfig)
      expect(bill.subtotal).toBe(200)
    })
  })
})
```

### Running Tests

```bash
# Run tests in watch mode
pnpm test

# Run tests once
pnpm test:run

# Run tests with UI
pnpm test:ui

# Run tests with coverage
pnpm test:coverage
```

### Before Committing

```bash
# Run all checks
pnpm check-all

# This runs:
# 1. TypeScript type checking
# 2. ESLint
# 3. Prettier format check
# 4. Tests
# 5. Production build
```

---

## 📝 Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation only
- **style**: Code style changes (formatting, no logic change)
- **refactor**: Code refactoring (no feature change)
- **perf**: Performance improvement
- **test**: Adding/updating tests
- **chore**: Build process or auxiliary tool changes

### Examples

```bash
feat(menu): add dietary tag filtering

- Added dietary tag filter component
- Implemented filter logic in MenuContext
- Updated Menu page to show active filters

Closes #123
```

```bash
fix(cart): fix total calculation for train delivery

The delivery charge was not being applied correctly for train
delivery when order total was exactly at the free delivery threshold.

Fixed by changing >= comparison to > for threshold check.
```

### Commit Best Practices

- **One logical change per commit**: Don't mix unrelated changes
- **Present tense**: "Add feature" not "Added feature"
- **Imperative mood**: "Fix bug" not "Fixes bug"
- **Reference issues**: Use "Closes #123" or "Fixes #456"
- **Keep subject under 50 chars**: Body can be longer

---

## 🔄 Pull Request Process

### Before Creating PR

1. **Update from upstream**:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Run all checks**:
   ```bash
   pnpm check-all
   ```

3. **Test locally**:
   ```bash
   pnpm build
   pnpm preview
   ```

### Creating PR

1. **Create feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes and commit**:
   ```bash
   git add .
   git commit -m "feat: your feature description"
   ```

3. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

4. **Open PR on GitHub**:
   - Go to the original repository
   - Click "New Pull Request"
   - Select your branch
   - Fill in PR template

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests pass locally
- [ ] Added new tests
- [ ] Manual testing completed

## Screenshots (if applicable)
[Add screenshots here]

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings
- [ ] Tests added/updated
- [ ] All checks pass
```

### PR Review Process

1. **Automated checks**: Must pass (build, lint, tests)
2. **Code review**: At least one approval required
3. **Changes requested**: Address feedback and push updates
4. **Approval**: Maintainer will merge

---

## 🐛 Reporting Issues

### Before Reporting

1. **Search existing issues**: Check if already reported
2. **Reproduce the bug**: Ensure it's reproducible
3. **Check browser console**: Look for error messages

### Issue Template

```markdown
## Bug Description
Clear and concise description of the bug

## Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

## Expected Behavior
What you expected to happen

## Actual Behavior
What actually happened

## Screenshots
[If applicable]

## Environment
- Browser: [e.g., Chrome 120]
- Device: [e.g., iPhone 13, Windows Desktop]
- OS: [e.g., iOS 16, Windows 11]

## Additional Context
Any other context about the problem
```

---

## 🎯 Feature Requests

### Feature Request Template

```markdown
## Feature Description
Clear description of the feature

## Problem It Solves
What problem does this solve?

## Proposed Solution
How would you implement it?

## Alternatives Considered
What other solutions did you consider?

## Additional Context
Any other context or screenshots
```

---

## 🛡️ Security

### Reporting Security Issues

**DO NOT** open a public issue for security vulnerabilities.

Instead:
1. Email: [security@example.com] (replace with actual email)
2. Include: Detailed description, steps to reproduce, potential impact

---

## 📚 Resources

### Documentation
- [README.md](./README.md) - Project overview
- [SETUP_GUIDE.md](./SETUP_GUIDE.md) - Setup instructions
- [Plan Document](./.claude/plans/cheerful-singing-muffin.md) - Architecture details

### External Resources
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vitest](https://vitest.dev/)

---

## 🤝 Code of Conduct

### Our Standards

- **Be respectful**: Treat everyone with respect
- **Be collaborative**: Work together to improve the project
- **Be inclusive**: Welcome diverse perspectives
- **Be constructive**: Provide helpful feedback

### Unacceptable Behavior

- Harassment or discrimination
- Trolling or insulting comments
- Publishing private information
- Any conduct harmful to the community

---

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

## ❓ Questions?

- **GitHub Discussions**: For general questions
- **GitHub Issues**: For bug reports and feature requests
- **Email**: [contact@example.com] (for other inquiries)

---

**Thank you for contributing!** 🎉

Every contribution, no matter how small, helps make this project better.
