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
	import PencilIcon from '@tabler/icons-svelte/icons/pencil';

	let { brand, onSuccess }: { brand: Brand; onSuccess: (updatedBrand: Brand) => void } = $props();

	let title = $state(brand.title);
	let status = $state(brand.status);
	let isSubmitting = $state(false);
	let errors = $state({ title: '', status: '' });

	// Derived from URL - if modal=edit exists, sheet is open
	let isOpen = $derived($page.url.searchParams.get('modal') === 'edit');

	function handleClose() {
		// Preserve existing search and status params when closing
		const url = new URL($page.url);
		url.searchParams.delete('modal');
		url.searchParams.delete('id');
		goto(url.toString(), { replaceState: true, noScroll: true, keepFocus: true });
		
		// Reset form to original values
		title = brand.title;
		status = brand.status;
		errors = { title: '', status: '' };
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
			const updatedBrand = await pb.collection('brands').update<Brand>(brand.id, {
				title: title.trim(),
				status,
			});

			toast.success('Brand updated successfully');
			
			// Call parent callback with updated brand (for optimistic update)
			onSuccess(updatedBrand);
			
			handleClose();
		} catch (error) {
			console.error('Error updating brand:', error);
			toast.error(error instanceof Error ? error.message : 'Failed to update brand');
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
				<Sheet.Title class="text-xl font-semibold">Edit Brand</Sheet.Title>
				<Sheet.Description class="text-sm text-muted-foreground">
					Update brand information and settings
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
							Updating...
						{:else}
							<PencilIcon class="size-4" />
							Update Brand
						{/if}
					</Button>
				</div>
			</div>
		</form>
	</Sheet.Content>
</Sheet.Root>
