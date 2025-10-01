<script lang="ts">
	import type { PageData } from './$types';
	import pb from '$lib/pb';
	import type { Category } from './schema';
	import CategoriesTable from './categories-table.svelte';
	import CategoriesTableSkeleton from './categories-table-skeleton.svelte';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import RefreshIcon from '@tabler/icons-svelte/icons/refresh';
	import { toast } from 'svelte-sonner';

	let { data }: { data: PageData } = $props();

	let categories = $state<Category[]>(data.categories);
	let loading = $state(false);
	let error = $state<string | null>(null);

	async function refreshCategories() {
		loading = true;
		error = null;

		try {
			const records = await pb.collection('categories').getFullList<Category>({
				sort: '-created',
			});

			categories = records;
			toast.success('Categories refreshed');
		} catch (err) {
			error = err instanceof Error ? err.message : 'Failed to refresh categories';
			toast.error(error);
		} finally {
			loading = false;
		}
	}
</script>

<div class="flex h-full flex-col gap-4 p-4 lg:p-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-3xl font-bold">Categories</h1>
			<p class="text-muted-foreground text-sm">Manage your category collection</p>
		</div>
		<Button variant="outline" size="sm" onclick={refreshCategories} disabled={loading}>
			<RefreshIcon class={loading ? 'animate-spin' : ''} />
			Refresh
		</Button>
	</div>

	<!-- Error State -->
	{#if error}
		<Card.Root class="border-destructive">
			<Card.Header>
				<Card.Title class="text-destructive">Error</Card.Title>
				<Card.Description>{error}</Card.Description>
			</Card.Header>
			<Card.Content>
				<Button onclick={refreshCategories} size="sm">
					<RefreshIcon />
					Try Again
				</Button>
			</Card.Content>
		</Card.Root>
	{/if}

	{#if loading}
		<CategoriesTableSkeleton />
	{:else}
		<CategoriesTable data={categories} />
	{/if}
</div>
