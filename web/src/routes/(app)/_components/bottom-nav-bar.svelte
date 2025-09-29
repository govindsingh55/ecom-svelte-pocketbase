<script lang="ts">
	import { page } from '$app/stores';
	import { Home, Search, ShoppingCart, User, Menu } from '@lucide/svelte';
	import { goto } from '$app/navigation';
	import user from '$lib/user.svelte';
	import { cart } from '$lib/cart.svelte';

	// Navigation items for mobile bottom nav
	const navItems = [
		{ href: '/', icon: Home, label: 'Home' },
		{ href: '/search', icon: Search, label: 'Search' },
		{ href: '/cart', icon: ShoppingCart, label: 'Cart' },
		{ href: '/account', icon: User, label: 'Account' }
	];

	function isActive(href: string): boolean {
		if (href === '/') {
			return $page.url.pathname === '/';
		}
		return $page.url.pathname.startsWith(href);
	}

	function handleNavClick(href: string, event: Event) {
		event.preventDefault();
		
		// Handle special cases
		if (href === '/account') {
			// Redirect to profile if authenticated, login if not
			const targetHref = user.status === 'authenticated' ? '/profile' : '/login';
			goto(targetHref);
		} else {
			goto(href);
		}
	}

	function handleCartClick(event: Event) {
		event.preventDefault();
		goto('/cart');
	}

	function handleSearchClick(event: Event) {
		event.preventDefault();
		goto('/search');
	}

	function handleMenuClick(event: Event) {
		event.preventDefault();
		// This could open a side menu or additional options
		// For now, let's just show an alert or you can implement a side menu
		alert('Additional menu options coming soon!');
	}
</script>

<!-- Mobile Bottom Navigation -->
<nav class="fixed bottom-0 left-0 right-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t border-border md:hidden">
	<div class="flex w-full items-center justify-around px-2 py-1">
		<!-- Home Button -->
		<button
			onclick={(e) => handleNavClick('/', e)}
			class="flex flex-col items-center justify-center p-2 rounded-lg transition-colors min-w-0 flex-1 {isActive('/') 
				? 'text-primary' 
				: 'text-muted-foreground hover:text-foreground'}"
			title="Home"
		>
			<Home class="h-5 w-5" />
			<span class="text-xs mt-1 truncate max-w-full">Home</span>
		</button>

		<!-- Search Button -->
		<button
			onclick={handleSearchClick}
			class="flex flex-col items-center justify-center p-2 rounded-lg transition-colors min-w-0 flex-1 {isActive('/search') 
				? 'text-primary' 
				: 'text-muted-foreground hover:text-foreground'}"
			title="Search"
		>
			<Search class="h-5 w-5" />
			<span class="text-xs mt-1 truncate max-w-full">Search</span>
		</button>

		<!-- Cart Button -->
		<button
			onclick={handleCartClick}
			class="flex flex-col items-center justify-center p-2 rounded-lg transition-colors min-w-0 flex-1 {isActive('/cart') 
				? 'text-primary' 
				: 'text-muted-foreground hover:text-foreground'}"
			title="Shopping Cart"
		>
			<div class="relative">
				<ShoppingCart class="h-5 w-5" />
				<!-- Cart badge with real item count -->
				{#if $cart.itemCount > 0}
					<span class="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full h-4 w-4 flex items-center justify-center text-[10px] font-medium">
						{$cart.itemCount > 99 ? '99+' : $cart.itemCount}
					</span>
				{/if}
			</div>
			<span class="text-xs mt-1 truncate max-w-full">Cart</span>
		</button>

		<!-- Account Button -->
		<button
			onclick={(e) => handleNavClick('/account', e)}
			class="flex flex-col items-center justify-center p-2 rounded-lg transition-colors min-w-0 flex-1 {(isActive('/profile') || isActive('/login')) 
				? 'text-primary' 
				: 'text-muted-foreground hover:text-foreground'}"
			title="Account"
		>
			<User class="h-5 w-5" />
			<span class="text-xs mt-1 truncate max-w-full">Account</span>
		</button>
		
		<!-- Mobile Menu Button -->
		<button
			onclick={handleMenuClick}
			class="flex flex-col items-center justify-center p-2 rounded-lg transition-colors min-w-0 flex-1 text-muted-foreground hover:text-foreground"
			title="More Options"
		>
			<Menu class="h-5 w-5" />
			<span class="text-xs mt-1">More</span>
		</button>
	</div>
</nav>

<!-- Add padding to prevent content from being hidden behind the bottom nav -->
<div class="h-16 md:hidden"></div>
