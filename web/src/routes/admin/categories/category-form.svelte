<script lang="ts">
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Select from '$lib/components/ui/select';

	interface CategoryFormData {
		title: string;
		status: 'draft' | 'published' | 'trash';
	}

	interface CategoryFormErrors {
		title: string;
		status: string;
	}

	let { 
		title, 
		status, 
		errors, 
		isSubmitting = false,
		onTitleChange,
		onStatusChange
	}: {
		title: string;
		status: 'draft' | 'published' | 'trash';
		errors: CategoryFormErrors;
		isSubmitting?: boolean;
		onTitleChange: (value: string) => void;
		onStatusChange: (value: 'draft' | 'published' | 'trash') => void;
	} = $props();

	function handleTitleChange(event: Event) {
		const target = event.target as HTMLInputElement;
		onTitleChange(target.value);
	}

	function handleStatusChange(value: string) {
		onStatusChange(value as 'draft' | 'published' | 'trash');
	}
</script>

<div class="space-y-6">
	<!-- Category Name Field -->
	<div class="space-y-3">
		<div class="flex items-center gap-2">
			<Label for="title" class="text-sm font-medium">
				Category Name
			</Label>
			<span class="text-destructive text-xs">*</span>
		</div>
		<Input
			id="title"
			value={title}
			oninput={handleTitleChange}
			placeholder="e.g., Electronics, Fashion, Home..."
			required
			disabled={isSubmitting}
			class="h-11 {errors.title ? 'border-destructive' : ''}"
			autofocus
		/>
		{#if errors.title}
			<p class="text-destructive text-xs">{errors.title}</p>
		{:else}
			<p class="text-muted-foreground text-xs">
				Enter a unique and recognizable category name
			</p>
		{/if}
	</div>

	<!-- Status Field -->
	<div class="space-y-3">
		<Label for="status" class="text-sm font-medium">
			Status
		</Label>
		<Select.Root
			type="single"
			value={status}
			onValueChange={handleStatusChange}
			disabled={isSubmitting}
		>
			<Select.Trigger id="status" class="h-11 w-full {errors.status ? 'border-destructive' : ''}">
				<div class="flex items-center gap-2">
					<div class="size-2 rounded-full {status === 'published' ? 'bg-green-500' : status === 'draft' ? 'bg-yellow-500' : 'bg-red-500'}"></div>
					<span class="capitalize">{status}</span>
				</div>
			</Select.Trigger>
			<Select.Content>
				<Select.Item value="draft">
					<div class="flex items-center gap-2">
						<div class="size-2 rounded-full bg-yellow-500"></div>
						<span>Draft</span>
					</div>
				</Select.Item>
				<Select.Item value="published">
					<div class="flex items-center gap-2">
						<div class="size-2 rounded-full bg-green-500"></div>
						<span>Published</span>
					</div>
				</Select.Item>
				<Select.Item value="trash">
					<div class="flex items-center gap-2">
						<div class="size-2 rounded-full bg-red-500"></div>
						<span>Trash</span>
					</div>
				</Select.Item>
			</Select.Content>
		</Select.Root>
		{#if errors.status}
			<p class="text-destructive text-xs">{errors.status}</p>
		{:else}
			<p class="text-muted-foreground text-xs">
				Set the category visibility in your store
			</p>
		{/if}
	</div>
</div>
