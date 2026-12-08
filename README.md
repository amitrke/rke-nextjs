# Roorkee.org

[![CodeFactor](https://www.codefactor.io/repository/github/amitrke/rke-nextjs/badge)](https://www.codefactor.io/repository/github/amitrke/rke-nextjs)

Roorkee is a town in North India. [Roorkee.org](https://www.roorkee.org) is a community website for people who have lived there at some point in their lives: residents share posts and photos of the town, and the site brings together local news, events and weather.

This repository is the Next.js web app. Scheduled jobs that fetch news, weather and holidays live in [rke-firebase-functions](https://github.com/amitrke/rke-firebase-functions).

## ✨ Features

-   **Sign-in:** email/password and Google sign-in with Firebase Authentication.
-   **Posts:** create, edit and delete posts with a rich-text editor (draft-js).
-   **Photo albums:** create and manage albums; images are uploaded to Firebase Storage.
-   **Review before publishing:** posts and albums submitted for public view are reviewed first.
-   **Local news:** articles about Roorkee, gathered from news APIs and de-duplicated.
-   **Events and holidays:** upcoming community events and Indian holidays.
-   **Weather:** current weather for Roorkee.
-   **User profiles and accounts:** public profiles, an account page, and account deletion.

## 🚀 Getting Started

### Prerequisites

-   [Node.js](https://nodejs.org/en/) 24.x
-   [Yarn](https://classic.yarnpkg.com/) 1.x (the project uses `yarn.lock`; don't use npm or pnpm)
-   A Firebase project (see [Firebase Setup](./docs/firebase-setup.md))

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/amitrke/rke-nextjs.git
    cd rke-nextjs
    ```

2.  **Install dependencies:**
    ```bash
    yarn install
    ```

3.  **Set up environment variables:**
    Create a `.env.local` file in the root of the project with your Firebase configuration:
    ```
    NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
    NEXT_PUBLIC_FIREBASE_DATABASE_URL=your_database_url
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
    NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
    ```
    The API routes (`pages/api/*`) use the Firebase Admin SDK and also need a service account:
    ```
    FIREBASE_CLIENT_EMAIL=your_service_account_email
    FIREBASE_PRIVATE_KEY=your_service_account_private_key
    ```
    Optional:

    | Variable | Used for |
    |---|---|
    | `NEXT_PUBLIC_SITE_URL` | Absolute URLs in page metadata (defaults to https://www.roorkee.org) |
    | `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google One Tap sign-in |
    | `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | reCAPTCHA |
    | `NEXT_PUBLIC_SENTRY_DSN` | Error monitoring (see [Error Monitoring](./docs/error-monitoring.md)) |

4.  **Run the development server:**
    ```bash
    yarn dev
    ```
    Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command | What it does |
|---|---|
| `yarn dev` | Start the development server |
| `yarn build` | Production build (reads Firestore to pre-render pages) |
| `yarn start` | Serve the production build |
| `yarn lint` | Lint with Oxlint |
| `yarn lint:fix` | Fix auto-fixable lint issues |
| `npx tsc --noEmit` | Type-check (also run in CI) |

## Project Structure

```
.
├── components/         # Reusable UI components
│   ├── auth/
│   ├── cloudFirestore/
│   ├── nav/
│   ├── realtimeDatabase/
│   ├── storage/
│   └── ui/
├── docs/               # Project documentation
├── firebase/           # Firebase configuration and utility functions
├── pages/              # Next.js pages and API routes
│   ├── api/
│   └── ...
├── public/             # Static assets
├── service/            # Business logic and data access
└── styles/             # Global styles and CSS modules
```

## 📚 Documentation

More detail is in the `docs` directory:

-   [**Architecture**](./docs/architecture.md): an overview of the project's architecture.
-   [**Data Models**](./docs/data-models.md): Firestore collections and their fields.
-   [**Firebase Setup**](./docs/firebase-setup.md): setting up a Firebase project for the app.
-   [**Deployment**](./docs/deployment.md): deploying the application.
-   [**API Reference**](./docs/api-reference.md): the available API routes.
-   [**Error Monitoring**](./docs/error-monitoring.md): Sentry setup.
-   [**Firebase Modular Migration**](./docs/firebase-modular-migration.md): moving off the Firebase compat SDK.
-   [**Contribution Guide**](./docs/contribution-guide.md): guidelines for contributing.

## 💻 Technology Stack

-   **[Next.js](https://nextjs.org/)** (Pages Router) with **[React](https://react.dev/)** and **[TypeScript](https://www.typescriptlang.org/)**: most pages are statically generated; weather pages, the sitemap and API routes are rendered on the server.
-   **[Firebase](https://firebase.google.com/)**: Authentication, Firestore (main database), Realtime Database, Storage, and Cloud Functions (in [rke-firebase-functions](https://github.com/amitrke/rke-firebase-functions)).
-   **[Tailwind CSS](https://tailwindcss.com/)**, CSS modules and [Sass](https://sass-lang.com/) for styling; **[Font Awesome](https://fontawesome.com/)** for icons.
-   **[draft-js](https://draftjs.org/)** with react-draft-wysiwyg for the post editor.
-   **[Sentry](https://sentry.io/)** for error monitoring.
-   **[Oxlint](https://oxc.rs/)** for linting.
-   **[Vercel](https://vercel.com/)** for hosting.

## Environments and Branches

| Environment | URL | Branch |
|---|---|---|
| Production | https://www.roorkee.org | `master` |
| Preview | https://preview.roorkee.org | `develop` |

Open pull requests against `develop`. Vercel deploys `develop` to preview, and `develop` is merged into `master` for production.

## 🤝 Contributing

Help is welcome with code, documentation, or content for the website. See the [Contribution Guide](./docs/contribution-guide.md) to get started.

Commit messages start with an emoji from [this list](https://gist.github.com/parmentf/035de27d6ed1dce0b36a), for example `✨ Add album sharing` or `🐛 Fix weather icon`.

### Dependencies

Dependabot opens weekly update PRs against `develop`. Major version upgrades are done one package (or coupled group) at a time, each in its own PR; for Next.js, follow the [upgrade guides](https://nextjs.org/docs/upgrading). Run `yarn audit` to check for known vulnerabilities.

## License

[Apache License 2.0](./LICENSE.md)
