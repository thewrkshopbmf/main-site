// A general idea of where a visitor is, for the site-search email to Steven: the state and part of
// the country inside the US, only the country elsewhere. Netlify estimates it from the connection.
// On purpose it never returns a city, postal code, coordinates or IP address, and it isn't saved.
const REGIONS = {
  Midwest: 'IL IN IA KS MI MN MO NE ND OH SD WI',
  Northeast: 'CT ME MA NH NJ NY PA RI VT',
  South: 'AL AR DC DE FL GA KY LA MD MS NC OK SC TN TX VA WV',
  West: 'AK AZ CA CO HI ID MT NV NM OR UT WA WY'
};

export function regionOf(stateCode) {
  const code = String(stateCode || '').toUpperCase().replace(/^US-/, '');
  if (!code) return '';
  return Object.keys(REGIONS).find((r) => REGIONS[r].split(' ').includes(code)) || '';
}

export function visitorPlace(geo) {
  const country = geo?.country || {};
  const code = String(country.code || '').toUpperCase();
  if (!code) return 'Unknown';
  if (code !== 'US') return String(country.name || code).slice(0, 60);
  const state = String(geo.subdivision?.name || geo.subdivision?.code || '').slice(0, 40);
  if (!state) return 'United States (state unknown)';
  const region = regionOf(geo.subdivision?.code);
  return region ? `${state} (${region})` : state;
}
