<script lang="ts">
	import type { PageData } from './$types';
	import pb from '$lib/pb';
	import type { Brand } from './schema';
	import { page } from '$app/stores';
	import BrandsTable from './brands-table.svelte';
	import BrandsTableSkeleton from './brands-table-skeleton.svelte';
	import CreateBrandSheet from './create-brand-sheet.svelte';
	import EditBrandSheet from './edit-brand-sheet.svelte';
	import DeleteBrandModal from './delete-brand-modal.svelte';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import RefreshIcon from '@tabler/icons-svelte/icons/refresh';
	import { toast } from 'svelte-sonner';

	let { data }: { data: PageData } = $props();

	let brands = $state<Brand[]>(data.brands);
	let loading = $state(false);
	let error = $state<string | null>(null);

	// Update brands when data changes (e.g., when filters change)
	$effect(() => {
		brands = data.brands;
	});

	// Handle optimistic update when new brand is created
	function handleBrandCreated(newBrand: Brand) {
		// Add to the beginning of the list (since it's sorted by -created)
		brands = [newBrand, ...brands];
	}

	// Handle optimistic update when brand is updated
	function handleBrandUpdated(updatedBrand: Brand) {
		// Update the brand in the list
		brands = brands.map(brand => brand.id === updatedBrand.id ? updatedBrand : brand);
	}

	// Get the brand to edit from URL params
	let brandToEdit = $derived(() => {
		const id = $page.url.searchParams.get('id');
		return id ? brands.find(brand => brand.id === id) : undefined;
	});

	// Get the brand to delete from URL params
	let brandToDelete = $derived(() => {
		const id = $page.url.searchParams.get('id');
		return id ? brands.find(brand => brand.id === id) : undefined;
	});

	// Handle brand deletion (optimistic update)
	function handleBrandDeleted(deletedBrand: Brand, deletePermanently: boolean) {
		if (deletePermanently) {
			// Remove from the list completely
			brands = brands.filter(brand => brand.id !== deletedBrand.id);
		} else {
			// Update status to trash
			brands = brands.map(brand => 
				brand.id === deletedBrand.id 
					? { ...brand, status: 'trash' as const }
					: brand
			);
		}
	}

	async function refreshBrands() {
		loading = true;
		error = null;

		try {
			const records = await pb.collection('brands').getFullList<Brand>({
				sort: '-created',
			});

			brands = records;
			toast.success('Brands refreshed');
		} catch (err) {
			error = err instanceof Error ? err.message : 'Failed to refresh brands';
			toast.error(error);
		} finally {
			loading = false;
		}
	}
</script>

<div class="flex h-full flex-col gap-4 p-4 lg:p-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-3xl font-bold">Brands</h1>
			<p class="text-muted-foreground text-sm">Manage your brand collection</p>
		</div>
		<Button variant="outline" size="sm" onclick={refreshBrands} disabled={loading}>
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
				<Button onclick={refreshBrands} size="sm">
					<RefreshIcon />
					Try Again
				</Button>
			</Card.Content>
		</Card.Root>
	{/if}

	{#if loading}
		<BrandsTableSkeleton />
	{:else}
		<BrandsTable data={brands} />
	{/if}

	<CreateBrandSheet onSuccess={handleBrandCreated} />
	
	{#if brandToEdit()}
		<EditBrandSheet brand={brandToEdit()!} onSuccess={handleBrandUpdated} />
	{/if}
	
	{#if brandToDelete()}
		<DeleteBrandModal brand={brandToDelete()!} onSuccess={handleBrandDeleted} />
	{/if}
</div>