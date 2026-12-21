import { error } from '@sveltejs/kit';
import { getProjects } from '$lib/projects';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
	try {
		const [project, allProjects] = await Promise.all([
			import(`../../../projects/${params.slug}.md`),
			getProjects()
		]);
		return {
			slug: params.slug,
			content: project.default,
			metadata: project.metadata as {
				title: string;
				date: string;
				description?: string;
				tags?: string[];
				link?: string;
				image?: string;
				imageAlt?: string;
			},
			related: allProjects.filter((p) => p.slug !== params.slug).slice(0, 4)
		};
	} catch {
		throw error(404, `Project "${params.slug}" not found`);
	}
};
