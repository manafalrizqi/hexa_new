// ============================
// cart.js - Global Cart Manager
// ============================

const CART_KEY = 'hexagon_cart';

const Cart = {
  // Get all items from cart
  getItems() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  },

  // Save items to localStorage
  saveItems(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    this.updateBadge();
  },

  // Add a product to cart
  addItem(product, qty = 1) {
    const items = this.getItems();
    // Unique item is combination of ID and selected color
    const existing = items.find(i => i.id === product.id && i.selectedColor === product.selectedColor);
    
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({ ...product, qty });
    }
    this.saveItems(items);
  },

  // Remove an item from cart
  removeItem(productId, color = null) {
    const items = this.getItems().filter(i => !(i.id === productId && i.selectedColor === color));
    this.saveItems(items);
  },

  // Update quantity of an item
  updateQty(productId, qty, color = null) {
    const items = this.getItems();
    const item = items.find(i => i.id === productId && i.selectedColor === color);
    if (item) {
      if (qty <= 0) {
        return this.removeItem(productId, color);
      }
      item.qty = qty;
      this.saveItems(items);
    }
  },

  // Clear the entire cart
  clear() {
    localStorage.removeItem(CART_KEY);
    this.updateBadge();
  },

  // Get total item count
  getTotalCount() {
    return this.getItems().reduce((sum, i) => sum + i.qty, 0);
  },

  // Get total price
  getTotalPrice() {
    return this.getItems().reduce((sum, i) => sum + i.price * i.qty, 0);
  },

  // Update the cart badge count in the navbar
  updateBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
      const count = this.getTotalCount();
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    }
  },

  // Format number as IDR currency
  formatPrice(price) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);
  }
};

// Run badge update on every page load
document.addEventListener('DOMContentLoaded', () => Cart.updateBadge());
