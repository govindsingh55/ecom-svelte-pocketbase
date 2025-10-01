import pb from '$lib/pb';
import type { PageLoad } from './$types';
import type { Brand } from './schema';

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

		// Fetch filtered brands from server
		const brands = await pb.collection('brands').getFullList<Brand>({
			sort: '-created',
			filter: filters.length > 0 ? filters.join(' && ') : '',
		});

		return {
			brands,
		};
	} catch (error) {
		console.error('Error loading brands:', error);
		throw error;
	}
};

