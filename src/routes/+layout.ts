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

	const tagSet = new Set<string>();
	for (const p of posts) p.tags?.forEach((t) => tagSet.add(t));
	for (const p of projects) p.tags?.forEach((t) => tagSet.add(t));

	return {
		searchItems,
		postCount: posts.length,
		projectCount: projects.length,
		allTags: [...tagSet].slice(0, 10)
	};
};
