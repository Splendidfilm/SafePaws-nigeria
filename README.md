# SafePaws Nigeria

SafePaws is a pet transport booking-request website for customers in Nigeria. Customers can create accounts, save pet profiles, submit a trip request, and review a quote from the team. Staff can manage requests and send a quote from the admin bookings page.

## Current product scope

- Account registration with email verification, sign-in, and password reset.
- Customer pet profiles and booking requests.
- Staff booking inbox, request status updates, and written price quotes.
- AI Quick-Log Assistant: Voice, text, and photo clerical logging for routine animal vaccinations and treatments with mandatory human confirmation.
- Email messages for verification, password reset, booking notifications, and support requests when Resend is configured.
- No online payments are collected. A submitted request is not a confirmed trip.

The current release does not include Paystack checkout, route pricing or Maps, live vehicle tracking, pet health records or reminders, carrier onboarding, or automatic transport availability. The team must confirm route availability, service arrangements, payment instructions, and trip terms in writing for each booking.

## Local development

Requirements: Node.js 20 or newer and a PostgreSQL database. Production is configured for Vercel with Supabase Postgres.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, and `AUTH_URL`. For Supabase, use the Transaction pooler URL on port `6543` for `DATABASE_URL`, and the Session pooler URL on port `5432` for `DIRECT_URL`. Preserve the connection options shown in `.env.example`; they enable TLS and give Prisma migrations more time to connect.
3. Run `npm run db:deploy` to apply the checked-in migration, then `npm run db:generate` if Prisma Client was not generated during install.
4. Start the app with `npm run dev` and open `http://localhost:3000`.

For email features, configure `RESEND_API_KEY` and a verified sender in `EMAIL_FROM`. Set `BOOKING_NOTIFICATION_EMAIL` to receive new booking alerts and `SUPPORT_EMAIL` to receive help-form messages. Set `ADMIN_EMAIL` to the email that should receive the staff role when its account is registered. Use a unique `AUTH_SECRET` for each deployment.

## Deployment checklist

- In Vercel, set production environment variables from `.env.example`. Use Supabase's Transaction pooler URL (port `6543`) for `DATABASE_URL` and its Session pooler URL (port `5432`) for `DIRECT_URL`; copy the complete values from Supabase **Connect** rather than constructing the pooler host from the region, and preserve the connection options shown in `.env.example`.
- Configure the production domain in `AUTH_URL`; verify that the `EMAIL_FROM` domain is authorized with Resend.
- Set `BOOKING_NOTIFICATION_EMAIL`, `SUPPORT_EMAIL`, and `ADMIN_EMAIL` to monitored mailboxes.
- Apply database migrations with `npm run db:deploy` using `DIRECT_URL` before serving traffic.
- Confirm staff availability, route coverage, written quote and cancellation terms, transport responsibilities, and any insurance statements before accepting paid trips. The current service-information page is not a complete transport contract; have production customer terms reviewed by qualified Nigerian counsel.
- Configure production monitoring, backups, and a privacy notice before collecting customer information at scale.

## Useful scripts

- `npm run dev` — local development server.
- `npm run lint` — ESLint.
- `npm run db:generate` — generate Prisma Client.
- `npm run db:deploy` — apply pending Prisma migrations.
- `npm run build` — generate Prisma Client and create a production build.
