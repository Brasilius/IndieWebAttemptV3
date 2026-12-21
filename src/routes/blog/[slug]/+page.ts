import { error } from '@sveltejs/kit';
import { getPosts } from '$lib/posts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
	try {
		const [post, allPosts] = await Promise.all([
			import(`../../../posts/${params.slug}.md`),
			getPosts()
		]);
		return {
			slug: params.slug,
			content: post.default,
			metadata: post.metadata as {
				title: string;
				date: string;
				description?: string;
				tags?: string[];
			},
			related: allPosts.filter((p) => p.slug !== params.slug).slice(0, 4)
		};
	} catch {
		throw error(404, `Post "${params.slug}" not found`);
	}
};
