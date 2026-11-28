import { useEffect, useState } from 'react';

const KEY = 'wrecore_cart';

let cart = load();
const listeners = new Set();

function toNumber(v) {
  if (v == null || v === '') return 0;
  const n = Number(v);
  if (Number.isFinite(n)) return n;
  return Number(String(v).replace(/[^\d]/g, '')) || 0;
}

function normalize(it) {
  if (!it || typeof it !== 'object') return null;
  const qty = Number(it.qty ?? it.quantity) || 0;
  if (qty <= 0) return null;
  return {
    id: it.id ?? it.slug,
    slug: it.slug ?? it.id,
    name: it.name,
    brand: it.brand || '',
    img: it.img || it.image || '',
    price: toNumber(it.price ?? it.priceRaw ?? it.priceNew),
    qty,
  };
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.map(normalize).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function commit() {
  try {
    localStorage.setItem(KEY, JSON.stringify(cart));
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((fn) => fn(cart));
}

export function addToCart(product, quantity = 1) {
  if (!product) return;
  const id = product.slug ?? product.id;
  const delta = Math.max(1, Number(quantity) || 1);
  const existing = cart.find((i) => i.id === id);
  if (existing) {
    cart = cart.map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i));
  } else {
    cart = [
      ...cart,
      {
        id,
        slug: id,
        name: product.name,
        brand: product.brand || '',
        img: product.img || product.image || '',
        price: toNumber(product.price ?? product.priceRaw ?? product.priceNew),
        qty: delta,
      },
    ];
  }
  commit();
}

export function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  const nextQty = item.qty + delta;
  if (nextQty <= 0) {
    cart = cart.filter((i) => i.id !== id);
  } else {
    cart = cart.map((i) => (i.id === id ? { ...i, qty: nextQty } : i));
  }
  commit();
}

export function removeItem(id) {
  cart = cart.filter((i) => i.id !== id);
  commit();
}

export function clearCart() {
  cart = [];
  commit();
}

export function useCart() {
  const [items, setItems] = useState(cart);
  useEffect(() => {
    const fn = (c) => setItems([...c]);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);
  return items;
}
