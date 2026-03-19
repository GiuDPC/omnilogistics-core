# Contributing to OmniLogistics Core

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to OmniLogistics Core.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Submitting Changes](#submitting-changes)
- [Style Guide](#style-guide)

## 📜 Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for everyone.

## 🚀 Getting Started

1. Fork the repository
2. Clone your fork locally
3. Add the upstream remote:
   ```bash
   git remote add upstream https://github.com/original-owner/omnilogistics-core.git
   ```

## 💻 Development Setup

### Prerequisites

- Node.js 20+
- npm 10+
- Docker (for local databases)

### Installation

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/omnilogistics-core.git
cd omnilogistics-core

# Install dependencies
npm install

# Copy environment files
cp .env.example apps/api/.env
cp .env.example apps/mobile/.env
cp .env.example apps/admin/.env
```

### Running the Apps

```bash
# All apps in development mode
npm run dev

# API only
cd apps/api && npm run start:dev

# Mobile only
cd apps/mobile && npm start

# Admin only
cd apps/admin && npm run dev
```

## 🔄 Making Changes

1. Create a feature branch from `main`:

   ```bash
   git checkout main
   git pull upstream main
   git checkout -b feature/your-feature-name
   ```

2. Make your changes following our [style guide](#style-guide)

3. Test your changes:

   ```bash
   # Run all tests
   npm test

   # Run specific app tests
   cd apps/api && npm test

   # Type check
   npm run typecheck

   # Lint
   npm run lint
   ```

4. Commit your changes using [Conventional Commits](#conventional-commits):
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```

## 📤 Submitting Changes

1. Push your branch to your fork:

   ```bash
   git push origin feature/your-feature-name
   ```

2. Open a Pull Request against `main`

3. Fill out the PR template with:
   - Clear description of changes
   - Link to related issues
   - Screenshots (for UI changes)
   - Testing evidence

## 🎨 Style Guide

### TypeScript

- Use strict TypeScript (`strict: true` in tsconfig)
- Prefer interfaces over type aliases for object shapes
- Use `unknown` over `any` when type is not known
- Export types and interfaces that are used across modules

### Naming Conventions

- **Files**: kebab-case (`user-service.ts`)
- **Classes**: PascalCase (`UserService`)
- **Functions/Variables**: camelCase (`getUserById`)
- **Constants**: SCREAMING_SNAKE_CASE (`MAX_RETRY_COUNT`)
- **Types/Interfaces**: PascalCase (`UserProfile`)

### Code Organization

```
src/
├── domain/           # Business entities and rules
├── application/      # Use cases and DTOs
├── infrastructure/   # External adapters
└── shared/           # Cross-cutting concerns
```

### Conventional Commits

Format: `<type>(<scope>): <description>`

Types:

- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation changes
- `style` - Formatting, missing semi colons, etc
- `refactor` - Code refactoring
- `test` - Adding tests
- `chore` - Maintenance tasks

Examples:

```
feat(auth): add OAuth2 support
fix(trips): handle null driver gracefully
docs(api): update endpoint documentation
```

## 🧪 Testing

- Write tests for all new functionality
- Maintain or improve test coverage
- All tests must pass before merging

```bash
# Run tests with coverage
npm run test:cov

# Run tests in watch mode
npm run test:watch
```

## 📚 Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [Expo Documentation](https://docs.expo.dev)
- [Turborepo Documentation](https://turbo.build/repo/docs)
- [Prisma Documentation](https://prisma.io/docs)

## ❓ Questions?

Feel free to:

- Open an issue for bugs
- Start a discussion for questions
- Contact maintainers for security issues

---

Thank you for contributing to OmniLogistics Core! 🎉
