<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import pb from '$lib/pb';
	import type { Brand } from './schema';
	import * as Dialog from '$lib/components/ui/dialog';
	import { Button } from '$lib/components/ui/button';
	import { Label } from '$lib/components/ui/label';
	import { Checkbox } from '$lib/components/ui/checkbox';
	import { Separator } from '$lib/components/ui/separator';
	import { toast } from 'svelte-sonner';
	import TrashIcon from '@tabler/icons-svelte/icons/trash';
	import AlertTriangleIcon from '@tabler/icons-svelte/icons/alert-triangle';

	let { brand, onSuccess }: { brand: Brand; onSuccess: (deletedBrand: Brand, deletePermanently: boolean) => void } = $props();

	let isDeleting = $state(false);
	let deletePermanently = $state(false);

	// Derived from URL - if modal=delete exists, modal is open
	let isOpen = $derived($page.url.searchParams.get('modal') === 'delete');

	function handleClose() {
		// Preserve existing search and status params when closing
		const url = new URL($page.url);
		url.searchParams.delete('modal');
		url.searchParams.delete('id');
		goto(url.toString(), { replaceState: true, noScroll: true, keepFocus: true });
		
		// Reset form
		deletePermanently = false;
	}

	async function handleDelete() {
		if (isDeleting) return;

		isDeleting = true;

		try {
			if (deletePermanently) {
				// Permanently delete the brand
				await pb.collection('brands').delete(brand.id);
				toast.success('Brand permanently deleted');
			} else {
				// Move to trash by updating status
				await pb.collection('brands').update(brand.id, { status: 'trash' });
				toast.success('Brand moved to trash');
			}

			// Call parent callback for optimistic update
			onSuccess(brand, deletePermanently);
			
			handleClose();
		} catch (error) {
			console.error('Error deleting brand:', error);
			toast.error('Failed to delete brand');
		} finally {
			isDeleting = false;
		}
	}
</script>

<Dialog.Root open={isOpen} onOpenChange={(open) => !open && handleClose()}>
	<Dialog.Content class="w-[calc(100vw-2rem)] max-w-md sm:w-full">
		<Dialog.Header>
			<div class="flex items-center gap-3">
				<div class="flex size-10 items-center justify-center rounded-full bg-destructive/10">
					<AlertTriangleIcon class="size-5 text-destructive" />
				</div>
				<div>
					<Dialog.Title class="text-lg font-semibold">Delete Brand</Dialog.Title>
					<Dialog.Description class="text-sm text-muted-foreground">
						This action cannot be undone
					</Dialog.Description>
				</div>
			</div>
		</Dialog.Header>

		<Separator />

		<div class="space-y-4 py-4">
			<div class="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
				<p class="text-sm font-medium text-destructive">
					Are you sure you want to delete "{brand.title}"?
				</p>
				<p class="text-xs text-muted-foreground mt-1">
					This brand will be removed from your store catalog.
				</p>
			</div>

			<div class="space-y-3">
				<div class="flex items-center space-x-2">
					<Checkbox 
						id="delete-permanently" 
						bind:checked={deletePermanently}
						disabled={isDeleting}
					/>
					<Label for="delete-permanently" class="text-sm font-medium">
						Delete permanently
					</Label>
				</div>
				<p class="text-xs text-muted-foreground ml-6">
					{deletePermanently 
						? 'This will permanently delete the brand and cannot be recovered.'
						: 'If unchecked, the brand will be moved to trash and can be restored later.'
					}
				</p>
			</div>
		</div>

		<Separator />

		<Dialog.Footer class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end w-full">
			<Button
				variant="outline"
				onclick={handleClose}
				disabled={isDeleting}
				class="w-full sm:w-auto"
			>
				Cancel
			</Button>
			<Button
				variant="destructive"
				onclick={handleDelete}
				disabled={isDeleting}
				class="w-full sm:w-auto"
			>
				{#if isDeleting}
					<div class="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
					{deletePermanently ? 'Deleting...' : 'Moving to trash...'}
				{:else}
					<TrashIcon class="size-4" />
					{deletePermanently ? 'Delete Permanently' : 'Move to Trash'}
				{/if}
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
