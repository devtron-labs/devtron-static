# Staging and going live

Nothing here happens without a yes from the product owner.

## Settings

Copy `.env.example` to `.env`. Two settings matter most:

- `PUBLIC_SITE_ENV`: anything but `production` hides the site from search and turns analytics off.
- The HubSpot form IDs, or `PUBLIC_FORM_ENDPOINT`. A production build stops with an error if a form has nowhere to send leads. On staging without them, forms say that nothing was sent.

`leads.js` sends `email`, `firstname`, `lastname`, `company` and `message` to HubSpot. Those fields must exist on the forms.

## Staging

```sh
docker build -t devtron-website .
docker run -p 8080:8080 devtron-website
```

The container serves the 30 new pages. For any other address it fetches the page from the live site, so FAQ, videos, legal pages and the blog work on staging too. Health check: `/healthz`.

Vercel also works for a quick preview: import the repository and deploy.

## Going live

The current Framer site serves every page on devtron.ai except the blog. This site replaces 30 of its addresses and passes on the rest.

1. **Give the old site a second address.** In Framer, connect a subdomain such as `legacy.devtron.ai`. Find the address the blog server answers on.
2. **Build for production** with `PUBLIC_SITE_ENV=production` and the form IDs as Docker build arguments.
3. **Run the container** with:
   ```
   LEGACY_ORIGIN=https://legacy.devtron.ai
   LEGACY_HOST=legacy.devtron.ai
   BLOG_ORIGIN=https://<blog server>
   NGINX_RESOLVER=<your cluster DNS address>
   ```
   Neither origin may be `https://devtron.ai` at this point, or the site would call itself.
4. **Test it before switching** with `curl --resolve devtron.ai:443:<new IP> https://devtron.ai/faq`. Check a new page, an old page, a blog post and a redirect.
5. **Send one entry through each form** and confirm it reaches HubSpot.
6. **Lower the DNS lifetime** a day ahead, then point devtron.ai to the new container.
7. **In Search Console**, submit `sitemap.xml` and watch coverage for two weeks.

**To go back**, point DNS at Framer again. Leave the Framer site published until you are sure.

Two details the container handles for old pages:

- It rewrites the subdomain to `devtron.ai` in their canonical and share links, so search engines don't index a copy.
- It adds `legacy-links.js`. Framer changes pages inside the browser, so without it a link from an old FAQ page to `/pricing` would show the old pricing page.

Vercel can't do either. Use it for previews. If you must go live there, change the fallback in `vercel.json` to the old site's address and add `<script src="https://devtron.ai/legacy-links.js"></script>` to Framer's custom code.
