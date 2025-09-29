<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import user from '$lib/user.svelte';
	import { Input } from '$lib/components/ui/input';
	import { goto } from '$app/navigation';
	import { Search, ShoppingCart, Menu, User, Settings, Package, LogOut, X } from '@lucide/svelte';
	import {
		DropdownMenu,
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuLabel,
		DropdownMenuSeparator,
		DropdownMenuTrigger
	} from '$lib/components/ui/dropdown-menu';
	import { cart } from '$lib/cart.svelte';

	let searchQuery = $state('');
	let isMobileMenuOpen = $state(false);

	function handleSearch(e: Event) {
		e.preventDefault();
		if (searchQuery.trim()) {
			goto(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
		}
	}

	function handleLogout() {
		user.logout();
	}

	function toggleMobileMenu() {
		isMobileMenuOpen = !isMobileMenuOpen;
	}

	function closeMobileMenu() {
		isMobileMenuOpen = false;
	}
</script>

<nav
	class="border-border bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 w-full border-b backdrop-blur"
>
	<div class="container mx-auto px-4">
		<div class="flex h-16 items-center justify-between">
			<!-- Logo Section -->
			<div class="flex items-center space-x-4">
				<a href="/" class="flex items-center space-x-2 transition-opacity hover:opacity-80">
					<div class="bg-primary flex h-8 w-8 items-center justify-center rounded-lg">
						<span class="text-primary-foreground text-lg font-bold">E</span>
					</div>
					<span class="text-foreground text-xl font-bold">EcomStore</span>
				</a>
			</div>

			<!-- Search Bar (Desktop) -->
			<div class="mx-8 hidden max-w-md flex-1 lg:flex">
				<form onsubmit={handleSearch} class="w-full">
					<div class="relative">
						<Input
							type="text"
							placeholder="Search products..."
							bind:value={searchQuery}
							class="border-border focus:ring-ring w-full rounded-lg py-2 pl-10 pr-4 focus:border-transparent focus:ring-2"
						/>
						<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
							<Search class="text-muted-foreground h-4 w-4" />
						</div>
						<button type="submit" class="absolute inset-y-0 right-0 flex items-center pr-3">
							<Search
								class="text-muted-foreground hover:text-foreground h-4 w-4 transition-colors"
							/>
						</button>
					</div>
				</form>
			</div>

			<!-- Right Side Actions -->
			<div class="flex items-center space-x-4">
				<!-- Cart Icon (Desktop only) -->
				<button
					onclick={() => goto('/cart')}
					class="text-muted-foreground hover:text-foreground relative hidden p-2 transition-colors md:block"
					title="Shopping Cart"
				>
					<ShoppingCart class="h-6 w-6" />
					{#if $cart.itemCount > 0}
						<span
							class="bg-primary text-primary-foreground absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium"
						>
							{$cart.itemCount > 99 ? '99+' : $cart.itemCount}
						</span>
					{/if}
				</button>

				<!-- Mobile Search Button -->
				<button class="text-muted-foreground hover:text-foreground p-2 transition-colors md:hidden">
					<Search class="h-6 w-6" />
				</button>

				<!-- User Menu (Desktop only) -->
				<div class="hidden md:block">
					{#if user.status === 'authenticated'}
						<DropdownMenu>
							<DropdownMenuTrigger>
								<Button variant="ghost" class="flex h-auto items-center space-x-2 p-2">
									<div class="bg-primary flex h-8 w-8 items-center justify-center rounded-full">
										<span class="text-primary-foreground text-sm font-medium">
											{user.authStore?.model?.email?.charAt(0).toUpperCase() || 'U'}
										</span>
									</div>
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end" class="w-56">
								<DropdownMenuLabel class="font-normal">
									<div class="flex flex-col space-y-1">
										<p class="text-sm font-medium leading-none">
											{user.authStore?.model?.name || 'User'}
										</p>
										<p class="text-muted-foreground text-xs leading-none">
											{user.authStore?.model?.email || 'user@example.com'}
										</p>
									</div>
								</DropdownMenuLabel>
								<DropdownMenuSeparator />
								<DropdownMenuItem onclick={() => goto('/profile')}>
									<User />
									Profile
								</DropdownMenuItem>
								<DropdownMenuItem onclick={() => goto('/orders')}>
									<Package />
									Orders
								</DropdownMenuItem>
								<DropdownMenuItem onclick={() => goto('/settings')}>
									<Settings />
									Settings
								</DropdownMenuItem>
								{#if user.isSuperuser}
									<DropdownMenuItem onclick={() => goto('/admin')}>
										<Settings />
										Admin
									</DropdownMenuItem>
								{/if}
								<DropdownMenuSeparator />
								<DropdownMenuItem onclick={handleLogout} variant="destructive">
									<LogOut />
									Logout
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					{:else}
						<Button variant="outline" onclick={() => goto('/login')}>Sign In</Button>
					{/if}
				</div>

				<!-- Mobile Menu Button -->
				<button
					onclick={toggleMobileMenu}
					class="text-muted-foreground hover:text-foreground p-2 transition-colors md:hidden"
					aria-label="Toggle mobile menu"
				>
					{#if isMobileMenuOpen}
						<X class="h-6 w-6" />
					{:else}
						<Menu class="h-6 w-6" />
					{/if}
				</button>
			</div>
		</div>

		<!-- Mobile Search Bar -->
		<div class="pb-4 lg:hidden">
			<form onsubmit={handleSearch}>
				<div class="relative">
					<Input
						type="text"
						placeholder="Search products..."
						bind:value={searchQuery}
						class="border-border focus:ring-ring w-full rounded-lg py-2 pl-10 pr-4 focus:border-transparent focus:ring-2"
					/>
					<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
						<Search class="text-muted-foreground h-4 w-4" />
					</div>
				</div>
			</form>
		</div>

		<!-- Mobile Menu Panel -->
		{#if isMobileMenuOpen}
			<div
				class="border-border bg-background/95 supports-[backdrop-filter]:bg-background/60 border-t backdrop-blur md:hidden"
			>
				<div class="space-y-3 px-4 py-4">
					<!-- Cart Section -->
					<button 
						onclick={() => { goto('/cart'); closeMobileMenu(); }}
						class="bg-muted/50 flex w-full items-center justify-between rounded-lg p-3 hover:bg-muted/70 transition-colors"
					>
						<div class="flex items-center space-x-3">
							<div class="relative">
								<ShoppingCart class="text-muted-foreground h-5 w-5" />
								{#if $cart.itemCount > 0}
									<span
										class="bg-primary text-primary-foreground absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] text-xs font-medium"
									>
										{$cart.itemCount > 99 ? '99+' : $cart.itemCount}
									</span>
								{/if}
							</div>
							<span class="font-medium">Shopping Cart</span>
						</div>
						<span class="text-muted-foreground text-sm">
							{$cart.itemCount === 0 ? '0 items' : `${$cart.itemCount} item${$cart.itemCount === 1 ? '' : 's'}`}
						</span>
					</button>

					<!-- User Section -->
					{#if user.status === 'authenticated'}
						<div class="space-y-2">
							<div class="bg-muted/50 flex items-center space-x-3 rounded-lg p-3">
								<div class="bg-primary flex h-8 w-8 items-center justify-center rounded-full">
									<span class="text-primary-foreground text-sm font-medium">
										{user.authStore?.model?.email?.charAt(0).toUpperCase() || 'U'}
									</span>
								</div>
								<div>
									<p class="text-sm font-medium">{user.authStore?.model?.name || 'User'}</p>
									<p class="text-muted-foreground text-xs">
										{user.authStore?.model?.email || 'user@example.com'}
									</p>
								</div>
							</div>

							<div class="space-y-1">
								<button
									onclick={() => {
										goto('/profile');
										closeMobileMenu();
									}}
									class="hover:bg-muted/50 flex w-full items-center space-x-3 rounded-lg p-3 text-left transition-colors"
								>
									<User class="text-muted-foreground h-5 w-5" />
									<span>Profile</span>
								</button>
								<button
									onclick={() => {
										goto('/orders');
										closeMobileMenu();
									}}
									class="hover:bg-muted/50 flex w-full items-center space-x-3 rounded-lg p-3 text-left transition-colors"
								>
									<Package class="text-muted-foreground h-5 w-5" />
									<span>Orders</span>
								</button>
								<button
									onclick={() => {
										goto('/settings');
										closeMobileMenu();
									}}
									class="hover:bg-muted/50 flex w-full items-center space-x-3 rounded-lg p-3 text-left transition-colors"
								>
									<Settings class="text-muted-foreground h-5 w-5" />
									<span>Settings</span>
								</button>
								{#if user.isSuperuser}
									<button
										onclick={() => {
											goto('/admin');
											closeMobileMenu();
										}}
										class="hover:bg-muted/50 flex w-full items-center space-x-3 rounded-lg p-3 text-left transition-colors"
									>
										<Settings class="text-muted-foreground h-5 w-5" />
										<span>Admin</span>
									</button>
								{/if}
								<div class="border-border my-2 border-t"></div>
								<button
									onclick={() => {
										handleLogout();
										closeMobileMenu();
									}}
									class="hover:bg-muted/50 text-destructive flex w-full items-center space-x-3 rounded-lg p-3 text-left transition-colors"
								>
									<LogOut class="h-5 w-5" />
									<span>Logout</span>
								</button>
							</div>
						</div>
					{:else}
						<button
							onclick={() => {
								goto('/login');
								closeMobileMenu();
							}}
							class="border-border hover:bg-muted/50 w-full rounded-lg border p-3 transition-colors"
						>
							Sign In
						</button>
					{/if}
				</div>
			</div>
		{/if}
	</div>
</nav>

<!-- Click outside to close mobile menu -->
{#if isMobileMenuOpen}
	<div
		class="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden"
		onclick={closeMobileMenu}
		onkeydown={(e) => e.key === 'Escape' && closeMobileMenu()}
		role="button"
		tabindex="0"
		aria-label="Close mobile menu"
	></div>
{/if}
