# Viralos

Instagram DM automation for professional accounts — comment to DM, story replies, and keyword DMs through Meta’s official API.

Viralos is operated by **TECHAUS (Partnership), Chennai**. Product site: [viralos.in](https://viralos.in).

## What it does

- Keyword comment → private DM (official Instagram API)
- Story-reply and inbound DM automations
- Queued sending with rate limits and delivery logs
- Inbox for human replies inside Meta’s messaging window
- Connect with **your own Meta app** (recommended for Viralos App Review)

## Stack

- Next.js web app + API (webhooks, OAuth, dashboard)
- Always-on worker (`npm run worker`) for the send queue
- PostgreSQL + Redis (BullMQ)

## Quick start

```bash
git clone git@github-personal:Adi16023/viralos.git
cd viralos
npm install
cp .env.example .env   # fill Meta app + database values — see docs/setup.md
docker compose up -d   # Postgres + Redis
npm run db:generate
npm run db:migrate
npm run dev            # web on http://localhost:3000
npm run worker         # second terminal — required to send DMs
```

Wire your Meta app (App ID, secret, Unified Login `config_id`, webhook verify token, redirect URLs) as described in `docs/setup.md`. Use the **direct Meta** path, not a third-party connection provider, when preparing App Review for Viralos.

## License

MIT — see `LICENSE`. Viralos product branding by TECHAUS.
