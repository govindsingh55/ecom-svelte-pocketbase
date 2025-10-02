<script lang="ts">
	import type { PageData } from './$types';
	import pb from '$lib/pb';
	import type { Category } from './schema';
	import { page } from '$app/stores';
	import CategoriesTable from './categories-table.svelte';
	import CategoriesTableSkeleton from './categories-table-skeleton.svelte';
	import CreateCategorySheet from './create-category-sheet.svelte';
	import EditCategorySheet from './edit-category-sheet.svelte';
	import DeleteCategoryModal from './delete-category-modal.svelte';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import RefreshIcon from '@tabler/icons-svelte/icons/refresh';
	import { toast } from 'svelte-sonner';

	let { data }: { data: PageData } = $props();

	let categories = $state<Category[]>(data.categories);
	let loading = $state(false);
	let error = $state<string | null>(null);

	// Update categories when data changes (e.g., when filters change)
	$effect(() => {
		categories = data.categories;
	});

	// Handle optimistic update when new category is created
	function handleCategoryCreated(newCategory: Category) {
		// Add to the beginning of the list (since it's sorted by -created)
		categories = [newCategory, ...categories];
	}

	// Handle optimistic update when category is updated
	function handleCategoryUpdated(updatedCategory: Category) {
		// Update the category in the list
		categories = categories.map(category => category.id === updatedCategory.id ? updatedCategory : category);
	}

	// Get the category to edit from URL params
	let categoryToEdit = $derived(() => {
		const id = $page.url.searchParams.get('id');
		return id ? categories.find(category => category.id === id) : undefined;
	});

	// Get the category to delete from URL params
	let categoryToDelete = $derived(() => {
		const id = $page.url.searchParams.get('id');
		return id ? categories.find(category => category.id === id) : undefined;
	});

	// Handle category deletion (optimistic update)
	function handleCategoryDeleted(deletedCategory: Category, deletePermanently: boolean) {
		if (deletePermanently) {
			// Remove from the list completely
			categories = categories.filter(category => category.id !== deletedCategory.id);
		} else {
			// Update status to trash
			categories = categories.map(category => 
				category.id === deletedCategory.id 
					? { ...category, status: 'trash' as const }
					: category
			);
		}
	}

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

	<CreateCategorySheet onSuccess={handleCategoryCreated} />
	
	{#if categoryToEdit()}
		<EditCategorySheet category={categoryToEdit()!} onSuccess={handleCategoryUpdated} />
	{/if}
	
	{#if categoryToDelete()}
		<DeleteCategoryModal category={categoryToDelete()!} onSuccess={handleCategoryDeleted} />
	{/if}
</div>
