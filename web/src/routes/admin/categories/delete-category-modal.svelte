<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import pb from '$lib/pb';
	import type { Category } from './schema';
	import * as Dialog from '$lib/components/ui/dialog';
	import { Button } from '$lib/components/ui/button';
	import { Label } from '$lib/components/ui/label';
	import { Checkbox } from '$lib/components/ui/checkbox';
	import { Separator } from '$lib/components/ui/separator';
	import { toast } from 'svelte-sonner';
	import TrashIcon from '@tabler/icons-svelte/icons/trash';
	import AlertTriangleIcon from '@tabler/icons-svelte/icons/alert-triangle';

	let { category, onSuccess }: { category: Category; onSuccess: (deletedCategory: Category, deletePermanently: boolean) => void } = $props();

	let isDeleting = $state(false);
	let deletePermanently = $state(false);

	// Derived from URL - if modal=delete exists, modal is open
	let isOpen = $derived($page.url.searchParams.get('modal') === 'delete');

	function handleClose() {
		const url = new URL($page.url);
		url.searchParams.delete('modal');
		url.searchParams.delete('id');
		goto(url.toString(), { replaceState: true, noScroll: true, keepFocus: true });
	}

	async function handleDelete() {
		if (isDeleting) return;

		isDeleting = true;

		try {
			if (deletePermanently) {
				// Permanently delete the category
				await pb.collection('categories').delete(category.id);
				toast.success('Category deleted permanently');
			} else {
				// Move to trash
				await pb.collection('categories').update(category.id, { status: 'trash' });
				toast.success('Category moved to trash');
			}

			// Call parent callback for optimistic update
			onSuccess(category, deletePermanently);
			
			handleClose();
		} catch (error) {
			console.error('Error deleting category:', error);
			toast.error(error instanceof Error ? error.message : 'Failed to delete category');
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
					<Dialog.Title class="text-lg font-semibold">Delete Category</Dialog.Title>
					<Dialog.Description class="text-sm text-muted-foreground">
						This action cannot be undone
					</Dialog.Description>
				</div>
			</div>
		</Dialog.Header>

		<Separator />

		<div class="space-y-4 py-4">
			<div class="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
				<div class="flex items-start gap-3">
					<AlertTriangleIcon class="size-5 text-destructive mt-0.5" />
					<div class="space-y-1">
						<p class="text-sm font-medium text-destructive">
							You are about to delete "{category.title}"
						</p>
						<p class="text-xs text-muted-foreground">
							This will remove the category from your system. This action cannot be undone.
						</p>
					</div>
				</div>
			</div>

			<div class="space-y-3">
				<div class="flex items-center space-x-2">
					<Checkbox
						id="delete-permanently"
						bind:checked={deletePermanently}
						class="border-destructive data-[state=checked]:bg-destructive data-[state=checked]:text-destructive-foreground"
					/>
					<Label
						for="delete-permanently"
						class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
					>
						Delete permanently
					</Label>
				</div>
				<p class="text-xs text-muted-foreground">
					{#if deletePermanently}
						This will permanently delete the category and cannot be recovered.
					{:else}
						The category will be moved to trash and can be recovered later.
					{/if}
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