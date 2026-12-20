// Turns a plain site address written in a Daily ("thewrkshop.com/advent/reflection-4/")
// into a link a man can tap. Used by the Daily and /today/ pages and by the Daily email.
// Takes text that has ALREADY been HTML-escaped. Pure function: no network, no environment.

const SITE_ADDRESS = /(^|[\s(“‘])((?:https?:\/\/)?(?:www\.)?thewrkshop\.com(?![\w-])(\/[^\s<>"'&,;)”’]*)?)/gi;

// base: '' gives links within the site (pages); 'https://thewrkshop.com' gives full links (email).
export function linkSiteAddresses(escapedText, { base = '', attrs = '' } = {}) {
  return String(escapedText ?? '').replace(SITE_ADDRESS, (whole, before, address) => {
    const shown = address.replace(/[.!?:]+$/, ''); // sentence punctuation stays outside the link
    const after = address.slice(shown.length);
    const path = shown.replace(/^(?:https?:\/\/)?(?:www\.)?thewrkshop\.com/i, '') || '/';
    return `${before}<a href="${base}${path}"${attrs}>${shown}</a>${after}`;
  });
}
