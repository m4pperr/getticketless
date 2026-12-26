/* GetTicketless — site configuration.
 * Fill these in when the tools are ready; the site works without them
 * (forms then fall back to opening the visitor's e-mail client).
 */
window.GT_CONFIG = {
  /* URL that receives leads as JSON via POST (HubSpot Forms API, n8n or Make webhook…).
     Payload: { type, locale, contact: {name, email, company, helpdesk}, input, output, page }.
     Remember to allow the domain in vercel.json > Content-Security-Policy > connect-src if needed. */
  leadEndpoint: "",

  /* Calendly or Cal.com booking page, e.g. "https://cal.com/getticketless/audit-cx".
     The visitor's name and e-mail are appended as ?name=…&email=… */
  bookingUrl: "",

  contactEmail: "contact@getticketless.com",
  careersEmail: "careers@getticketless.com",
};
