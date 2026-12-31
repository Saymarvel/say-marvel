# SAY MARVEL

Travel technology, booking operations and digital support for tour operators, travel agencies, hotels, activity providers and accommodation businesses.

## Project

This repository is the SAY MARVEL working fork of the original website source. The rebrand keeps the existing static-site architecture and visual system while adapting the public business content to SAY MARVEL.

**Current preview URL:** https://say-marvel.vercel.app  
**Primary contact:** hello@saymarvel.com  
**Partnership enquiries:** partnership@saymarvel.com  
**WhatsApp:** +23481080206592  
**Alternative WhatsApp:** +2348103572693

## Service positioning

- OTA distribution and listing administration
- Tour and activity booking system configuration
- Travel and hospitality website development
- Vacation rental distribution support
- Hotel and hospitality technology support
- Travel SEO and listing optimisation
- Booking administration and virtual assistance

Platform references are descriptive. They do not imply official partnerships, certifications, account privileges or guaranteed integrations.

## Architecture notes

The source includes static HTML pages, shared CSS and JavaScript, serverless API routes and a content-management interface. The original repository also contains a Neon-backed CMS and storage configuration.

**Before production deployment:** configure a separate SAY MARVEL database, storage bucket, email delivery and admin credentials. Do not reuse the original business's database, storage credentials, API keys or production environment variables. Infrastructure and credentials have not been changed as part of the content rebrand.

The public pages should be reviewed for any remaining legacy CMS records before the production domain is pointed to this fork. Public CMS hydration and the admin APIs are disabled by default in this fork. Set `SAY_MARVEL_CMS_ENABLED=true` only after SAY MARVEL has its own clean CMS database, storage bucket and admin credentials.

For email delivery, configure `RESEND_API_KEY`, `SAY_MARVEL_FROM_EMAIL` and (if used) `SAY_MARVEL_NOTIFY_EMAIL`. The lead endpoint also has a FormSubmit fallback to `hello@saymarvel.com`. For database-backed lead capture and content, configure a new `NEON_DATABASE_URL` or `DATABASE_URL` pointing to a SAY MARVEL-owned database. Configure storage credentials and a SAY MARVEL-owned bucket separately. Do not copy the source project's database, storage or email credentials.

The legacy case-study, industry-portfolio and additional-portfolio HTML pages are redirected away from the public showcase. Their source assets remain in the repository for archival/reference purposes only and must not be reused as SAY MARVEL client proof without separate rights and attribution review.

The public `/work` page is now a concept gallery linking to interactive demos. Demo pages explicitly identify themselves as concept demonstrations, not commissioned client projects, live booking systems, connected OTA accounts or verified business results. Only the travel, hospitality and operations demos are included in the sitemap; broader demo experiments are noindex. The retained `/showroom/` microsites are noindex and display a persistent concept-only disclosure. Standalone sample-review pages redirect to the demo directory.

Do not publish original client reviews, portfolio claims or business information as SAY MARVEL proof.

## Development

The project uses Node.js ES modules and serverless functions. Install dependencies with:

```bash
npm install
```

The dependency manifest is intentionally retained from the source project. Deployment settings and environment variables must be reviewed independently before launch.

## Content and trust policy

- Do not invent testimonials, customer counts, credentials or project outcomes.
- Do not attribute the source business's portfolio work to SAY MARVEL.
- Describe OTAs, booking systems, property management systems, channel managers, website platforms and payment providers according to their actual roles.
- Confirm platform access, eligibility and integration support before accepting platform-specific work.
