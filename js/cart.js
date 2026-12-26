export class CartManager {
  constructor(onUpdate) {
    this.storageKey = 'black_winterwear_cart_v1';
    this.items = this.load();
    this.onUpdate = onUpdate;
  }

  load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.items));
    } catch {
      // ignore storage errors
    }
    if (this.onUpdate) this.onUpdate(this.items);
  }

  addItem(product, size = 'L', qty = 1) {
    const existing = this.items.find(
      (item) => item.id === product.id && item.size === size
    );
    if (existing) {
      existing.qty += qty;
    } else {
      this.items.push({
        id: product.id,
        name: product.name,
        price: product.price,
        priceDisplay: product.priceDisplay,
        image: product.images[0],
        size,
        qty,
      });
    }
    this.save();
  }

  updateQty(id, size, delta) {
    const item = this.items.find((i) => i.id === id && i.size === size);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      this.removeItem(id, size);
    } else {
      this.save();
    }
  }

  removeItem(id, size) {
    this.items = this.items.filter((i) => !(i.id === id && i.size === size));
    this.save();
  }

  getTotalCount() {
    return this.items.reduce((sum, item) => sum + item.qty, 0);
  }

  getSubtotal() {
    const hasAllPrices = this.items.every((i) => typeof i.price === 'number');
    if (!hasAllPrices || this.items.length === 0) {
      return this.items.length === 0 ? '$0.00' : '[PLACEHOLDER — SET PRICES]';
    }
    const total = this.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    return `$${total.toFixed(2)}`;
  }
}
