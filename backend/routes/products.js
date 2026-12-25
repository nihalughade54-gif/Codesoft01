import { Router } from 'express';
import { products } from '../data/products.js';

const router = Router();

function getDiscountPct(p) {
  if (!p.originalPrice || p.originalPrice <= p.price) return 0;
  return Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
}

router.get('/', (req, res) => {
  const {
    category,
    brands,
    search,
    minPrice,
    maxPrice,
    minRating,
    minDiscount,
    tags,
    officialStore,
    newRelease,
    sort
  } = req.query;

  let list = [...products];

  if (category && category !== 'All') {
    const cats = category.split(',').map((c) => c.trim().toLowerCase());
    list = list.filter((p) => cats.includes(p.category.toLowerCase()));
  }
  if (brands) {
    const set = new Set(brands.split(',').map((b) => b.trim().toLowerCase()));
    list = list.filter((p) => set.has((p.brand || '').toLowerCase()));
  }
  if (minPrice !== undefined && minPrice !== '') {
    const min = Number(minPrice);
    if (!Number.isNaN(min)) list = list.filter((p) => p.price >= min);
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    const max = Number(maxPrice);
    if (!Number.isNaN(max)) list = list.filter((p) => p.price <= max);
  }
  if (minRating !== undefined && minRating !== '') {
    const rating = Number(minRating);
    if (!Number.isNaN(rating)) list = list.filter((p) => p.rating >= rating);
  }
  if (minDiscount !== undefined && minDiscount !== '') {
    const disc = Number(minDiscount);
    if (!Number.isNaN(disc)) list = list.filter((p) => getDiscountPct(p) >= disc);
  }
  if (tags) {
    const set = new Set(tags.split(',').map((t) => t.trim().toLowerCase()));
    list = list.filter((p) => p.tag && set.has(p.tag.toLowerCase()));
  }
  if (officialStore === 'true') {
    list = list.filter((p) => p.officialStore);
  }
  if (newRelease === 'true') {
    list = list.filter((p) => p.newRelease);
  }
  if (search) {
    const q = search.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.store || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
    );
  }

  if (sort === 'reviews') list.sort((a, b) => b.reviews - a.reviews);
  else if (sort === 'sold') list.sort((a, b) => (b.sold || 0) - (a.sold || 0));
  else if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
  else if (sort === 'discount') list.sort((a, b) => getDiscountPct(b) - getDiscountPct(a));

  const categoryCounts = {};
  const brandCounts = {};
  for (const p of products) {
    categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
    brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1;
  }

  const allCategories = [
    { name: 'All', count: products.length },
    ...Object.entries(categoryCounts).map(([name, count]) => ({ name, count }))
  ];
  const allBrands = Object.entries(brandCounts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));
  const prices = products.map((p) => p.price);

  res.json({
    products: list,
    total: list.length,
    facets: {
      categories: allCategories,
      brands: allBrands,
      priceRange: {
        min: Math.min(...prices),
        max: Math.max(...prices)
      }
    }
  });
});

router.get('/:id', (req, res) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  res.json({ product });
});

export default router;
