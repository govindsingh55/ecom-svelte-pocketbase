import pb from '$lib/pb';
import type { PageLoad } from './$types';
import type { Category } from './schema';

export const load: PageLoad = async ({ url }) => {
	try {
		// Get filter params from URL
		const search = url.searchParams.get('search') || '';
		const status = url.searchParams.get('status') || '';

		// Build filter expression for PocketBase
		const filters: string[] = [];
		
		if (search) {
			filters.push(`title ~ "${search}"`);
		}
		
		if (status && status !== 'all') {
			filters.push(`status = "${status}"`);
		}

		// Fetch filtered categories from server
		const categories = await pb.collection('categories').getFullList<Category>({
			sort: '-created',
			filter: filters.length > 0 ? filters.join(' && ') : '',
		});

		return {
			categories,
		};
	} catch (error) {
		console.error('Error loading categories:', error);
		throw error;
	}
};

