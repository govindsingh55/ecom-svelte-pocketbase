import { writable } from 'svelte/store';

export interface CartItem {
	id: string;
	name: string;
	price: number;
	quantity: number;
	image?: string;
}

export interface Cart {
	items: CartItem[];
	total: number;
	itemCount: number;
}

const initialCart: Cart = {
	items: [],
	total: 0,
	itemCount: 0
};

function createCart() {
	const { subscribe, set, update } = writable<Cart>(initialCart);

	return {
		subscribe,
		addItem: (item: Omit<CartItem, 'quantity'>) => {
			update(cart => {
				const existingItem = cart.items.find(i => i.id === item.id);
				if (existingItem) {
					existingItem.quantity += 1;
				} else {
					cart.items.push({ ...item, quantity: 1 });
				}
				
				// Recalculate totals
				cart.itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
				cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
				
				return cart;
			});
		},
		removeItem: (id: string) => {
			update(cart => {
				cart.items = cart.items.filter(item => item.id !== id);
				cart.itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
				cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
				return cart;
			});
		},
		updateQuantity: (id: string, quantity: number) => {
			update(cart => {
				const item = cart.items.find(i => i.id === id);
				if (item) {
					if (quantity <= 0) {
						cart.items = cart.items.filter(i => i.id !== id);
					} else {
						item.quantity = quantity;
					}
				}
				cart.itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
				cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
				return cart;
			});
		},
		clear: () => set(initialCart)
	};
}

export const cart = createCart();
