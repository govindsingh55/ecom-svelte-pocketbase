<script lang="ts">
	import { cart } from '$lib/cart.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Trash2, Plus, Minus } from '@lucide/svelte';

	// Demo function to add items to cart
	function addDemoItem() {
		cart.addItem({
			id: 'demo-' + Date.now(),
			name: 'Demo Product',
			price: 29.99,
			image: '/placeholder.jpg'
		});
	}
</script>

<svelte:head>
	<title>Shopping Cart - EcomStore</title>
</svelte:head>

<div class="container mx-auto px-4 py-8">
	<h1 class="text-2xl font-bold mb-6">Shopping Cart</h1>
	
	{#if $cart.items.length === 0}
		<div class="text-center py-12">
			<div class="text-muted-foreground mb-4">
				<svg class="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5 6M7 13l1.5-6m0 0h10M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6"></path>
				</svg>
			</div>
			<h3 class="text-lg font-medium mb-2">Your cart is empty</h3>
			<p class="text-muted-foreground mb-4">Add some items to get started!</p>
			<Button onclick={addDemoItem}>Add Demo Item</Button>
		</div>
	{:else}
		<div class="space-y-4">
			{#each $cart.items as item}
				<div class="flex items-center justify-between p-4 border border-border rounded-lg">
					<div class="flex items-center space-x-4">
						<div class="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
							<span class="text-muted-foreground">IMG</span>
						</div>
						<div>
							<h3 class="font-medium">{item.name}</h3>
							<p class="text-sm text-muted-foreground">${item.price.toFixed(2)} each</p>
						</div>
					</div>
					
					<div class="flex items-center space-x-3">
						<Button 
							variant="outline" 
							size="icon"
							onclick={() => cart.updateQuantity(item.id, item.quantity - 1)}
							disabled={item.quantity <= 1}
						>
							<Minus class="h-4 w-4" />
						</Button>
						<span class="w-8 text-center">{item.quantity}</span>
						<Button 
							variant="outline" 
							size="icon"
							onclick={() => cart.updateQuantity(item.id, item.quantity + 1)}
						>
							<Plus class="h-4 w-4" />
						</Button>
						<Button 
							variant="outline" 
							size="icon"
							onclick={() => cart.removeItem(item.id)}
							class="text-destructive hover:text-destructive"
						>
							<Trash2 class="h-4 w-4" />
						</Button>
					</div>
					
					<div class="text-right">
						<p class="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
					</div>
				</div>
			{/each}
			
			<div class="border-t border-border pt-4">
				<div class="flex justify-between items-center mb-4">
					<span class="text-lg font-medium">Total ({$cart.itemCount} items):</span>
					<span class="text-xl font-bold">${$cart.total.toFixed(2)}</span>
				</div>
				<div class="flex space-x-3">
					<Button onclick={() => cart.clear()} variant="outline">Clear Cart</Button>
					<Button onclick={addDemoItem} variant="outline">Add Another Item</Button>
					<Button class="flex-1">Proceed to Checkout</Button>
				</div>
			</div>
		</div>
	{/if}
</div>
