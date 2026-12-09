# Contact Email Delivery

The current operational workflow is documented in [Contact & Collaboration](contact-collaboration.md).

The public contact form submits to `POST /api/contact`. The route validates the payload and sends it through Resend's HTTP API; no email credentials are exposed to the browser.

Configure these server-side environment variables in local development and Vercel:

- `RESEND_API_KEY`: Resend API key with permission to send email.
- `CONTACT_TO_EMAIL`: Inbox that receives contact submissions.
- `CONTACT_FROM_EMAIL`: Required verified sender, such as `AXScout <contact@axscout.com>`.
- `NEXT_PUBLIC_SITE_URL`: Optional canonical site URL. Defaults to `https://axscout.com`.

For production delivery, verify the sending domain in Resend and set `CONTACT_FROM_EMAIL` to an address on that domain.

## Abuse protection

- Only one email is sent per submission, to `CONTACT_TO_EMAIL`. There is no confirmation email to the submitter, because the typed address is unverified and the form could otherwise be used to email strangers.
- The subject line is `[AXScout Contact] <inquiry type>`. The inquiry type is checked against a fixed list; the submitter's name stays in the body.
- A hidden honeypot field (`fax_number`) silently drops simple bots.
- Each IP may submit 5 times per hour (`lib/rate-limit.ts`). For a limit that holds across serverless instances, set one pair of these (Upstash Redis or Vercel KV, which is Upstash):
  - `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`, or
  - `KV_REST_API_URL` and `KV_REST_API_TOKEN`

  Without them the limiter keeps counts in memory, which only covers a single warm instance.
