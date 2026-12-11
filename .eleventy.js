// @param {import("@11ty/eleventy/src/UserConfig")} eleventyConfig

// Imports --------------------------------------------

import elva from 'elva-plugin';
import settings from './content/_data/settings.json' with { type: 'json' };

// 11ty -----------------------------------------------

export default async function (eleventyConfig) {

	// Computed Settings ------------------------------

	eleventyConfig.addGlobalData('settings', {
		// these get merged with content/_data/settings.json by elva-plugin
		url: process.env.URL || process.env.CF_PAGES_URL || 'http://localhost:8080',
		isProduction: process.env.NODE_ENV === 'production',
		isStaging:
			(process.env.URL && process.env.URL.includes('github.io')) ||
			(process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== 'main') ||
			process.env.NODE_ENV === 'staging' ||
			(process.env.ELEVENTY_RUN_MODE && process.env.ELEVENTY_RUN_MODE !== 'build') ||
			false
	});

	// Layout Aliases -----------------------------------

	eleventyConfig.addLayoutAlias('base', 'base.njk');
	eleventyConfig.addLayoutAlias('home', 'home.njk');
	eleventyConfig.addLayoutAlias('page', 'page.njk');
	eleventyConfig.addLayoutAlias('post', 'post.njk');
	eleventyConfig.addLayoutAlias('posts', 'posts.njk');
	eleventyConfig.addLayoutAlias('tag', 'tag.njk');

	// Filters ----------------------------------------

	// settings arrays arrive duplicated after Eleventy's _data/globalData merge
	eleventyConfig.addFilter('unique', (arr) => (Array.isArray(arr) ? [...new Set(arr)] : arr));

	// Plugins ----------------------------------------

	await eleventyConfig.addPlugin(elva);

	// Watch Targets ----------------------------------

	eleventyConfig.addWatchTarget('./content/assets');
	eleventyConfig.addWatchTarget('./themes/**/*.{css,js}');

	// Passthrough -------------------------------------

	eleventyConfig.addPassthroughCopy({ './content/assets/img/favicon.ico': './favicon.ico' });
	eleventyConfig.addPassthroughCopy({ './content/assets/img': './assets/img' });
	eleventyConfig.addPassthroughCopy({ [`./themes/${settings.theme}/fonts`]: './assets/fonts' });
	eleventyConfig.addPassthroughCopy({ './content/assets/files': './assets/files' });
	eleventyConfig.addPassthroughCopy({ './content/.well-known': './.well-known' });

	return {
		markdownTemplateEngine: 'njk',
		htmlTemplateEngine: 'njk',
		dataTemplateEngine: 'njk',

		// if your site deploys to a subdirectory, change `pathPrefix`
		pathPrefix: '/',

		dir: {
			input: 'content',
			output: 'dist',
			data: '_data',
			includes: `../themes/${settings.theme}/_includes`,
			layouts: `../themes/${settings.theme}/_layouts`
		}
	};
}
