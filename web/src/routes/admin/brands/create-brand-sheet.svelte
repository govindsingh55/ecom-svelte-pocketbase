<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import pb from '$lib/pb';
	import type { Brand } from './schema';
	import * as Sheet from '$lib/components/ui/sheet';
	import { Button } from '$lib/components/ui/button';
	import BrandForm from './brand-form.svelte';
	import { Separator } from '$lib/components/ui/separator';
	import { toast } from 'svelte-sonner';
	import PlusIcon from '@tabler/icons-svelte/icons/plus';

	let { onSuccess }: { onSuccess: (brand: Brand) => void } = $props();

	let title = $state('');
	let status = $state<'draft' | 'published' | 'trash'>('draft');
	let isSubmitting = $state(false);
	let errors = $state({ title: '', status: '' });

	// Derived from URL - if modal=create exists, sheet is open
	let isOpen = $derived($page.url.searchParams.get('modal') === 'create');
	
	// Get duplicate data if duplicating
	let duplicateId = $derived($page.url.searchParams.get('duplicate'));
	let duplicateData = $state<Brand | null>(null);

	// Load duplicate data when duplicateId changes
	$effect(() => {
		if (duplicateId && isOpen) {
			(async () => {
				try {
					const brand = await pb.collection('brands').getOne<Brand>(duplicateId);
					duplicateData = brand;
					// Pre-fill form with duplicate data
					title = `${brand.title} (Copy)`;
					status = 'draft'; // Always set duplicates as draft
				} catch (error) {
					console.error('Error loading duplicate data:', error);
					toast.error('Failed to load duplicate data');
				}
			})();
		}
	});

	function handleClose() {
		// Preserve existing search and status params when closing
		const url = new URL($page.url);
		url.searchParams.delete('modal');
		url.searchParams.delete('duplicate');
		goto(url.toString(), { replaceState: true, noScroll: true, keepFocus: true });
		
		// Reset form
		title = '';
		status = 'draft';
		duplicateData = null;
	}

	function validateForm() {
		errors = { title: '', status: '' };
		let isValid = true;

		if (!title.trim()) {
			errors.title = 'Brand name is required';
			isValid = false;
		} else if (title.trim().length < 2) {
			errors.title = 'Brand name must be at least 2 characters';
			isValid = false;
		}

		if (!status) {
			errors.status = 'Status is required';
			isValid = false;
		}

		return isValid;
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();

		if (!validateForm()) {
			return;
		}

		isSubmitting = true;

		try {
			const newBrand = await pb.collection('brands').create<Brand>({
				title: title.trim(),
				status,
			});

			toast.success('Brand created successfully');
			
			// Call parent callback with new brand (for optimistic update)
			onSuccess(newBrand);
			
			handleClose();
		} catch (error) {
			console.error('Error creating brand:', error);
			toast.error(error instanceof Error ? error.message : 'Failed to create brand');
		} finally {
			isSubmitting = false;
		}
	}
</script>

<Sheet.Root open={isOpen} onOpenChange={(open) => !open && handleClose()}>
	<Sheet.Content 
		side="right" 
		class="flex w-full flex-col sm:max-w-lg" 
		closeButtonClass="border border-input bg-background hover:bg-accent hover:text-accent-foreground size-8 rounded-md opacity-100"
	>
		<!-- Header -->
		<div class="px-6 py-4">
			<div class="space-y-1">
				<Sheet.Title class="text-xl font-semibold">
					{duplicateData ? 'Duplicate Brand' : 'Add New Brand'}
				</Sheet.Title>
				<Sheet.Description class="text-sm text-muted-foreground">
					{duplicateData 
						? `Create a copy of "${duplicateData.title}"` 
						: 'Create a new brand for your store catalog'
					}
				</Sheet.Description>
			</div>
		</div>

		<Separator />

		<!-- Form Content -->
		<form onsubmit={handleSubmit} class="flex flex-1 flex-col">
			<div class="flex-1 overflow-y-auto px-6 py-6">
				<BrandForm
					{title}
					{status}
					{errors}
					{isSubmitting}
					onTitleChange={(value) => title = value}
					onStatusChange={(value) => status = value}
				/>
			</div>

			<!-- Footer -->
			<div class="border-t px-6 py-4">
				<div class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
					<Button
						type="button"
						variant="outline"
						onclick={handleClose}
						disabled={isSubmitting}
						class="h-11 sm:w-auto"
					>
						Cancel
					</Button>
					<Button
						type="submit"
						disabled={isSubmitting || !title.trim()}
						class="h-11 sm:w-auto"
					>
						{#if isSubmitting}
							<div class="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
							{duplicateData ? 'Duplicating...' : 'Creating...'}
						{:else}
							<PlusIcon class="size-4" />
							{duplicateData ? 'Duplicate Brand' : 'Create Brand'}
						{/if}
					</Button>
				</div>
			</div>
		</form>
	</Sheet.Content>
</Sheet.Root>

