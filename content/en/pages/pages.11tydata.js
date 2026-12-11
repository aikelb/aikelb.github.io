export default {
    lang: 'en',
    layout: 'page',
    tags: '_pages',
    permalink: function(data) {
        // Allow a custom URL slug.
        if (data.seo?.slug) {
            return `/${this.slugify(data.seo.slug)}/`.replace(/\/{2,}/g, '/');
        } else {
            return `/${this.slugify(data.page.fileSlug)}/`;
        }
    }
}
