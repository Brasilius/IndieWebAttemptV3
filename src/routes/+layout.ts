import { dev } from '$app/environment';
import { injectAnalytics } from '@vercel/analytics/sveltekit';
import { injectSpeedInsights } from '@vercel/speed-insights/sveltekit';
import { getPosts } from '$lib/posts';
import { getProjects } from '$lib/projects';
import type { LayoutLoad } from './$types';
import type { SearchIndexItem } from '$lib/components/Nav.svelte';

injectAnalytics({ mode: dev ? 'development' : 'production' });
injectSpeedInsights();

export const load: LayoutLoad = async () => {
	const [posts, projects] = await Promise.all([getPosts(), getProjects()]);

	const searchItems: SearchIndexItem[] = [
		...posts.map((p) => ({
			href: `/blog/${p.slug}`,
			title: p.title,
			kind: 'BLOG' as const,
			tags: p.tags ?? []
		})),
		...projects.map((p) => ({
			href: `/projects/${p.slug}`,
			title: p.title,
			kind: 'PROJ' as const,
			tags: p.tags ?? []
		}))
	];

	return {
		searchItems,
		postCount: posts.length,
		projectCount: projects.length
	};
};
