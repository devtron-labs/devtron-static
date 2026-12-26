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

The container serves every page. Only `/blog` is fetched from the live site. Health check: `/healthz`.

Vercel also works for a quick preview: import the repository and deploy.

## Going live

The current Framer site serves every page on devtron.ai except the blog. This site has all of those addresses.

1. **Find the address the blog server answers on.** Today `/blog` is passed on to it from devtron.ai.
2. **Build for production** with `PUBLIC_SITE_ENV=production` and the form IDs as Docker build arguments.
3. **Run the container** with:
   ```
   BLOG_ORIGIN=https://<blog server>
   NGINX_RESOLVER=<your cluster DNS address>
   ```
   `BLOG_ORIGIN` may not be `https://devtron.ai` at this point, or the site would call itself.
4. **Test it before switching** with `curl --resolve devtron.ai:443:<new IP> https://devtron.ai/faq`. Check a page, a blog post, a redirect and an address that doesn’t exist.
5. **Send one entry through each form** and confirm it reaches HubSpot.
6. **Lower the DNS lifetime** a day ahead, then point devtron.ai to the new container.
7. **In Search Console**, submit `sitemap.xml` and watch coverage for two weeks.

**To go back**, point DNS at Framer again. Leave the Framer site published until you are sure.

Vercel works for previews. Its `/blog` rewrite points to devtron.ai, so change that address before using it for production.
