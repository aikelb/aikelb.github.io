// Look up shared English text and optionally substitute template variables.
import nunjucks from 'nunjucks';
nunjucks.configure({ autoescape: true });

export default function translate(lookup, data = {}) {
    const translation = nunjucks.renderString(lookup.split('.').reduce((obj, key) => obj?.[key], this.ctx.translations), data);
    return translation;
}
