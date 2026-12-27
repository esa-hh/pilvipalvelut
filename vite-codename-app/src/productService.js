const CATEGORIES = ["laptops", "tablets", "smartphones"];

export async function fetchTechProducts() {
  const results = await Promise.all(
    CATEGORIES.map(async (category) => {
      const res = await fetch(`https://dummyjson.com/products/category/${category}`);
      if (!res.ok) {
        throw new Error(`Tuotteiden haku epäonnistui (${category}).`);
      }
      const data = await res.json();
      return data.products || [];
    })
  );

  return results.flat();
}

export async function fetchRandomTechProduct(excludeId = null) {
  const products = await fetchTechProducts();
  if (products.length === 0) {
    throw new Error("Rajapinnasta ei löytynyt tuotteita.");
  }

  const others = products.filter((item) => item.id !== excludeId);
  const pool = others.length > 0 ? others : products;
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
}