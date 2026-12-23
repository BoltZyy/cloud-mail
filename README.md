# Cloud Mail

A self-hosted email platform built on Cloudflare Workers. It combines a Vue-based mail interface with a Worker backend for receiving, storing, sending, and managing email.

This repository is based on [maillab/cloud-mail](https://github.com/maillab/cloud-mail), with ongoing changes to the application and its public-facing experience.

## What it includes

- **Mail management** — inbox, starred messages, message search, drafts, and account settings.
- **Multiple accounts** — manage email accounts and user access from the application.
- **Inbound email** — receive and parse messages through Cloudflare Email Routing / Email Workers.
- **Attachments** — store and serve message attachments through object storage.
- **Sending and forwarding** — email delivery integrations, plus optional forwarding to Telegram, another email address, or a webhook.
- **Access control** — login, roles, permissions, and administrative tools.
- **Live updates** — WebSocket notifications for incoming mail.
- **Personalization** — themes, language settings, and appearance options.
- **Public landing page** — a separate public homepage with mail access and sections for community features.

The landing page also contains **Playground** and **Secret Box** sections. Their content is currently marked as coming soon; they should not be considered fully implemented features yet.

## Screenshots

| | |
|:---:|:---:|
| ![Cloud Mail](doc/demo/demo.jpg) | ![Cloud Mail](doc/demo/demo1.jpg) |
| ![Cloud Mail](doc/demo/demo2.jpg) | ![Cloud Mail](doc/demo/demo3.jpg) |

## Tech stack

| Area | Technology |
|---|---|
| Runtime and hosting | Cloudflare Workers |
| Backend framework | Hono |
| Frontend | Vue 3, Vite |
| UI | Element Plus |
| State and routing | Pinia, Vue Router |
| Database | Cloudflare D1, Drizzle ORM |
| Cache | Cloudflare KV |
| Object storage | Cloudflare R2 |
| Realtime | WebSockets, Durable Objects |
| Email parsing | PostalMime |
| Email delivery | Cloudflare Email, Resend |
| Build and deployment | pnpm, Wrangler, GitHub Actions |

## Repository layout

```text
.
├── .github/
│   └── workflows/          # Cloudflare deployment workflow
├── doc/
│   └── demo/               # Logo and screenshots
├── mail-vue/               # Vue frontend
│   ├── public/              # Static assets and bundled editor assets
│   └── src/
│       ├── components/
│       ├── layout/
│       ├── router/
│       ├── store/
│       └── views/           # Mail UI and public landing page
└── mail-worker/            # Cloudflare Worker backend
    ├── src/
    │   ├── api/             # HTTP API routes
    │   ├── dao/             # Data access
    │   ├── email/           # Incoming email handler
    │   ├── security/        # Authentication and authorization
    │   ├── service/         # Application services
    │   └── websocket/      # Realtime connections and notifications
    ├── test/
    └── wrangler*.toml       # Local, test, and deployment configs
```

## Local development

You need **Node.js** and **pnpm**.

### 1. Install dependencies

From the repository root:

```bash
pnpm --dir mail-worker install
pnpm --dir mail-vue install
```

### 2. Start the Worker

```bash
cd mail-worker
pnpm dev
```

This uses `wrangler-dev.toml` and starts the local Worker on Wrangler's default development port (8787).

### 3. Start the frontend

In a second terminal:

```bash
cd mail-vue
pnpm dev
```

The development frontend is configured to use the local Worker API at `http://127.0.0.1:8787/api`.

Local development also requires the Cloudflare bindings and services referenced by `mail-worker/wrangler-dev.toml` to be configured and available. Review that file before running the app; do not reuse production credentials or production data for local testing.

### Useful scripts

**Frontend** (`mail-vue`):

| Command | Description |
|---|---|
| `pnpm dev` | Start Vite in development mode |
| `pnpm remote` | Start Vite using the remote environment |
| `pnpm build` | Build the release frontend |
| `pnpm preview` | Preview the built frontend |

**Worker** (`mail-worker`):

| Command | Description |
|---|---|
| `pnpm dev` | Run Wrangler with `wrangler-dev.toml` |
| `pnpm start` | Run Wrangler with the default config |
| `pnpm deploy` | Deploy using the default Wrangler config |
| `pnpm test` | Deploy using `wrangler-test.toml` (see note below) |

> **Note:** The Worker package's `test` script currently runs `wrangler deploy --config wrangler-test.toml`; it is not a conventional local unit-test command.

## Cloudflare deployment

The repository includes a GitHub Actions workflow at `.github/workflows/deploy-cloudflare.yml`. It runs on pushes to `main` that change files under `mail-worker/` or `mail-vue/`, and can also be started manually.

The workflow builds and deploys the Worker and frontend assets, prepares the Cloudflare resources it needs, and initializes the application database.

Configure the required values in your GitHub Actions **Secrets** or **Variables** before deploying. The workflow reads these settings:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `DOMAIN` — a JSON array of email domains
- `ADMIN`
- `JWT_SECRET`
- `D1_DATABASE_ID` (or allow the workflow to create/find the database)
- `KV_NAMESPACE_ID` (or allow the workflow to create/find the namespace)

Depending on your deployment, you may also need:

- `NAME` — Worker and resource name
- `CUSTOM_DOMAIN` — optional Worker route
- `PASSWORD`
- `R2_BUCKET_NAME`
- `PROJECT_LINK`
- `AI_MODEL`
- `ANALYSIS_CACHE`
- `EMAIL` — enables the configured send-email binding
- OAuth-related values used by the deployment workflow, if those integrations are enabled

The Worker configuration uses Cloudflare bindings for D1, KV, R2, Workers AI, static assets, Email, and the `MailHub` Durable Object. Some integrations are optional; configure the bindings and credentials that match the features you intend to use.

**Keep secrets out of the repository.** Use GitHub Secrets or the appropriate Cloudflare secret configuration for sensitive values. Check the Wrangler configuration and deployment workflow together when setting up a new environment.

## License

This project is distributed under the [MIT License](LICENSE).


**Keep in mind, the current addition or new features are all vibecoded, expect bugs.**