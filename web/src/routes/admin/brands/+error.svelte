<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { page } from '$app/state';
</script>

<div class="flex min-h-[400px] flex-col items-center justify-center gap-4 p-6">
	<div class="text-center">
		<h1 class="text-4xl font-bold">Oops!</h1>
		<h2 class="text-muted-foreground mt-2 text-xl">Something went wrong</h2>
		<p class="text-muted-foreground mt-4 max-w-md">
			{page.error?.message || 'An unexpected error occurred while loading brands.'}
		</p>
	</div>
	<div class="flex gap-2">
		<Button variant="default" onclick={() => window.location.reload()}>
			Try Again
		</Button>
		<Button variant="outline" onclick={() => window.history.back()}>
			Go Back
		</Button>
	</div>
</div>