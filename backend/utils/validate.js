// What each collection is allowed to contain. Anything not listed here is ignored,
// so an admin request can never overwrite fields like id, publicId or isSeed.
const SCHEMAS = {
  products: {
    name: { type: 'text', max: 80, required: true },
    price: { type: 'text', max: 60, required: true },
    description: { type: 'text', max: 300 },
    badge: { type: 'enum', values: ['', 'sale', 'featured'] },
    visible: { type: 'bool' },
    order: { type: 'number' },
  },
  gallery: {
    caption: { type: 'text', max: 120 },
    visible: { type: 'bool' },
    order: { type: 'number' },
  },
  reviews: {
    name: { type: 'text', max: 80, required: true },
    city: { type: 'text', max: 80 },
    text: { type: 'text', max: 500, required: true },
    visible: { type: 'bool' },
    order: { type: 'number' },
  },
  settings: {
    promoText: { type: 'text', max: 150 },
    instagramUrl: { type: 'url', hosts: ['instagram.com'] },
    tiktokUrl: { type: 'url', hosts: ['tiktok.com'] },
  },
};

const DEFAULTS = { text: '', enum: '', bool: true, number: 0, url: '' };

// isUpdate = true  -> only check the fields that were sent
// isUpdate = false -> required fields must be present, the rest get defaults
function parse(collection, body = {}, isUpdate = false) {
  const out = {};
  const errors = [];

  for (const [key, rule] of Object.entries(SCHEMAS[collection])) {
    const raw = body[key];
    // a blank number/bool (e.g. an empty form box) counts as "not sent"
    const notSent =
      raw === undefined ||
      raw === null ||
      (raw === '' && (rule.type === 'number' || rule.type === 'bool'));
    if (notSent) {
      if (!isUpdate) {
        if (rule.required) errors.push(`${key} is required`);
        else out[key] = DEFAULTS[rule.type];
      }
      continue;
    }

    if (rule.type === 'text') {
      if (typeof raw !== 'string') errors.push(`${key} must be text`);
      else {
        const value = raw.trim();
        if (rule.required && !value) errors.push(`${key} is required`);
        else if (value.length > rule.max) errors.push(`${key} is too long (max ${rule.max})`);
        else out[key] = value;
      }
    } else if (rule.type === 'enum') {
      if (!rule.values.includes(raw)) {
        errors.push(`${key} must be one of: ${rule.values.filter(Boolean).join(', ')} (or empty)`);
      } else out[key] = raw;
    } else if (rule.type === 'bool') {
      out[key] = raw === true || ['true', '1', 'on'].includes(String(raw).toLowerCase());
    } else if (rule.type === 'number') {
      const n = Number(raw);
      if (!Number.isFinite(n)) errors.push(`${key} must be a number`);
      else out[key] = n;
    } else if (rule.type === 'url') {
      // empty clears it; otherwise it must be an https link on the right website
      const value = typeof raw === 'string' ? raw.trim() : null;
      if (value === null) errors.push(`${key} must be a link`);
      else if (value === '') out[key] = '';
      else {
        let url = null;
        try {
          url = new URL(value);
        } catch {
          /* invalid */
        }
        const goodHost =
          url && rule.hosts.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`));
        if (!url || url.protocol !== 'https:' || !goodHost || value.length > 200) {
          errors.push(`${key} must be an https link on ${rule.hosts.join(' or ')}`);
        } else out[key] = url.href;
      }
    }
  }
  return { out, errors };
}

module.exports = { SCHEMAS, parse };
