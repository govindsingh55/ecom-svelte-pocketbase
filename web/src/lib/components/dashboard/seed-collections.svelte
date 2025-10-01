<script lang="ts">
	import client from '$lib/pb';
	import Button from '../ui/button/button.svelte';
	import { toast } from 'svelte-sonner';

	type CreatedRecords = {
		brands: string[];
		categories: string[];
		medias: string[];
	};

	let isLoading = $state(false);

	async function seed() {
		const toastId = toast.loading('Starting database seeding...');
		isLoading = true;

		try {
			// Download images and create File objects first
			toast.loading('Downloading images...', { id: toastId });
			const imageUrl1 = 'https://picsum.photos/200';
			const imageUrl2 = 'https://picsum.photos/200';

			const [response1, response2] = await Promise.all([fetch(imageUrl1), fetch(imageUrl2)]);

			const [imageBlob1, imageBlob2] = await Promise.all([response1.blob(), response2.blob()]);

			const file1 = new File([imageBlob1], 'image1.jpg', { type: 'image/jpeg' });
			const file2 = new File([imageBlob2], 'image2.jpg', { type: 'image/jpeg' });

			// Since batch is not working, use individual requests with proper error handling
			const results: any[] = [];
			const createdRecords: CreatedRecords = {
				brands: [],
				categories: [],
				medias: []
			};

			try {
				// Create brands
				toast.loading('Creating brands...', { id: toastId });
				const brand1 = await client.collection('brands').create({
					title: 'adidas',
					status: 'published'
				});
				createdRecords.brands.push(brand1.id);
				results.push(brand1);

				const brand2 = await client.collection('brands').create({
					title: 'nike',
					status: 'published'
				});
				createdRecords.brands.push(brand2.id);
				results.push(brand2);

				// Create categories
				toast.loading('Creating categories...', { id: toastId });
				const category1 = await client.collection('categories').create({
					title: 'Mens footwear',
					status: 'published'
				});
				createdRecords.categories.push(category1.id);
				results.push(category1);

				const category2 = await client.collection('categories').create({
					title: 'Women footwear',
					status: 'published'
				});
				createdRecords.categories.push(category2.id);
				results.push(category2);

				// Create media
				toast.loading('Creating media...', { id: toastId });
				const media1 = await client.collection('medias').create({
					type: 'image/jpeg',
					alt: '',
					media: file1
				});
				createdRecords.medias.push(media1.id);
				results.push(media1);

				const media2 = await client.collection('medias').create({
					type: 'image/jpeg',
					alt: '',
					media: file2
				});
				createdRecords.medias.push(media2.id);
				results.push(media2);

				console.log('All records created successfully:', results);
				toast.success('Database seeded successfully!', { id: toastId });
				isLoading = false;
			} catch (error) {
				console.error('Error during seeding:', error);

				// Manual cleanup - delete created records if any
				toast.loading('Cleaning up created records...', { id: toastId });
				await cleanupCreatedRecords(createdRecords);

				throw error;
			}
		} catch (error) {
			console.error('Seed operation failed:', error);
			isLoading = false;
			const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
			toast.error(`Seeding failed: ${errorMessage}`, { id: toastId });
			throw error;
		}
	}

	// Helper function to cleanup created records in case of failure
	async function cleanupCreatedRecords(createdRecords: CreatedRecords) {
		try {
			// Delete in reverse order to respect foreign key constraints
			for (const mediaId of createdRecords.medias) {
				await client.collection('medias').delete(mediaId);
			}
			for (const categoryId of createdRecords.categories) {
				await client.collection('categories').delete(categoryId);
			}
			for (const brandId of createdRecords.brands) {
				await client.collection('brands').delete(brandId);
			}
			console.log('Cleanup completed');
		} catch (cleanupError) {
			console.error('Error during cleanup:', cleanupError);
		}
	}
</script>

<svelte:boundary
	onerror={(error) => {
		console.error('Boundary caught error:', error);
		const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
		toast.error(`An error occurred: ${errorMessage}`);
	}}
>
	{#snippet failed(error, reset)}
		<div
			class="border-destructive bg-destructive/10 flex flex-col items-center gap-4 rounded-lg border p-6"
		>
			<div class="text-center">
				<h3 class="text-destructive font-semibold">Something went wrong</h3>
				<p class="text-muted-foreground mt-2 text-sm">
					{error instanceof Error ? error.message : 'An unexpected error occurred during seeding'}
				</p>
			</div>
			<Button onclick={reset} variant="outline">Try again</Button>
		</div>
	{/snippet}

	<div class="flex justify-end">
		<Button onclick={seed} disabled={isLoading}>
			{isLoading ? 'Seeding...' : 'Seed database'}
		</Button>
	</div>
</svelte:boundary>
