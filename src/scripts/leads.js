// Sends a form to HubSpot, or to your own endpoint. Set one of them in .env (see .env.example).
const {
  PUBLIC_HUBSPOT_PORTAL_ID: portal,
  PUBLIC_HUBSPOT_FORM_DEMO: demo,
  PUBLIC_HUBSPOT_FORM_CONTACT: contact,
  PUBLIC_HUBSPOT_FORM_CAREERS: careers,
  PUBLIC_HUBSPOT_FORM_EBOOK: ebook,
  PUBLIC_HUBSPOT_FORM_AWS: aws,
  PUBLIC_FORM_ENDPOINT: endpoint,
} = import.meta.env;
// Ebook and AWS sign-ups use the contact form until they have their own. The message says which one it was.
const FORMS = { demo, contact, careers, ebook: ebook || contact, aws: aws || contact };

export async function sendLead(data) {
  const form = FORMS[data.form];
  if (portal && form) {
    const [first, ...rest] = (data.name || '').split(' ');
    const notes = [
      data.form === 'aws' && 'Sign-up from the AWS Marketplace page',
      data.message,
      data.clusters && `Clusters: ${data.clusters}`,
      data.jobtitle && `Job title: ${data.jobtitle}`,
      data.topic && `Topic: ${data.topic}`,
      data.location && `Location: ${data.location}`,
      data.link && `Link: ${data.link}`,
      data.landing && `First page: ${data.landing}`,
      data.referrer && `Came from: ${data.referrer}`,
    ]
      .filter(Boolean)
      .join('\n');
    const fields = {
      email: data.email,
      firstname: first,
      lastname: rest.join(' '),
      company: data.company,
      message: notes,
    };
    const cookie = document.cookie.match(/hubspotutk=([^;]+)/)?.[1];
    const r = await fetch(`https://api.hsforms.com/submissions/v3/integration/submit/${portal}/${form}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: Object.entries(fields)
          .filter(([, v]) => v)
          .map(([name, value]) => ({ objectTypeId: '0-1', name, value })),
        context: { pageUri: location.href, pageName: document.title, ...(cookie && { hutk: cookie }) },
      }),
    });
    return r.ok ? 'ok' : 'fail';
  }
  if (endpoint) {
    const r = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return r.ok ? 'ok' : 'fail';
  }
  return 'preview';
}
