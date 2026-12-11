export default {
    lang: 'en',
    layout: 'post',
    tags: '_posts',
    permalink: function(data) {
        // Allow a custom URL slug.
        if (data.seo?.slug) {
            return `/writing/${this.slugify(data.seo.slug)}/`;
        } else {
            return `/writing/${this.slugify(data.page.fileSlug)}/`;
        }
    }
}
