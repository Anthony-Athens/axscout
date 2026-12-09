# Contact & Collaboration

The public Contact & Collaboration page sends structured inquiries through the server-only `POST /api/contact` route. It supports bug reports, feature suggestions, collaboration inquiries, custom analysis requests, data questions, and general messages.

## Environment variables

Configure these values locally and in the production hosting environment:

- `RESEND_API_KEY`: Resend API key with permission to send email.
- `CONTACT_TO_EMAIL`: Private AXScout inbox that receives submissions.
- `CONTACT_FROM_EMAIL`: Verified Resend sender, for example `AXScout <contact@axscout.com>`.

None of these variables should use the `NEXT_PUBLIC_` prefix.

## Submission flow

1. The browser submits the structured form to `POST /api/contact`.
2. The route rate-limits by IP (5 per hour; see [Contact Email Delivery](contact-email.md#abuse-protection)), then validates required fields, the inquiry type, email format, field lengths, and a hidden honeypot.
3. The route reads the current Supabase user when a session exists and adds the user ID and account email to the owner notification.
4. Resend delivers the full inquiry to `CONTACT_TO_EMAIL`, with the submitter's address as `reply_to`.
5. Nothing is sent to the submitter. The typed address is unverified, so a confirmation email would let the form be used to email strangers.

The route includes the submitted timestamp, contact details, optional organization and page context, and the full message. Resend credentials never reach the browser.

## Submission storage

Submissions are currently delivered by email and are not stored in Supabase. The application does not expose a service-role web client, so email delivery remains the safer production path without broadening database write permissions. Resend delivery history provides basic operational visibility.

## Operations

- Verify the sending domain in Resend before launch.
- Set `CONTACT_FROM_EMAIL` to a verified address on that domain.
- Submit one inquiry of each important type after deployment and confirm owner delivery.
- Monitor server logs for Resend delivery failures and rate-limit store warnings.

## Future improvements

- Store submissions in a private Supabase admin inbox.
- Add assignment and status workflow.
- Send Slack notifications for priority inquiry types.
- Add Cloudflare Turnstile or another challenge if honeypot protection becomes insufficient.
