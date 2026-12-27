import { useState, useEffect } from "react";
import { fetchTechProducts } from "../productService";

const categoryNames = {
  laptops: "Läppärit",
  tablets: "Tabletit",
  smartphones: "Puhelimet",
};

export default function ProductCatalog() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  useEffect(() => {
    let active = true;

    fetchTechProducts()
      .then((items) => {
        if (!active) return;
        setProducts(items);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Tuotteiden haku epäonnistui.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleRetry() {
    setLoading(true);
    setError("");
    try {
      const items = await fetchTechProducts();
      setProducts(items);
    } catch (err) {
      setError(err?.message || "Tuotteiden haku epäonnistui.");
    } finally {
      setLoading(false);
    }
  }

  function resetFilters() {
    setSearch("");
    setCategory("all");
    setSortBy("default");
  }

  const query = search.trim().toLowerCase();
  const visibleProducts = products
    .filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!query) return true;
      const text = `${item.title} ${item.brand || ""} ${item.description || ""}`.toLowerCase();
      return text.includes(query);
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return Number(a.price) - Number(b.price);
      if (sortBy === "price-desc") return Number(b.price) - Number(a.price);
      if (sortBy === "title") return a.title.localeCompare(b.title, "fi");
      return 0;
    });

  return (
    <section className="card catalog">
      <h2>Laitteet ja hinnat</h2>
      <p className="catalog-intro">
        Sama lista DummyJSON-rajapinnasta kuin pelissä. Voit selata näitä ilman kirjautumista.
      </p>

      <div className="filters">
        <div className="filter-field">
          <label htmlFor="device-search" className="field-label">
            Haku
          </label>
          <input
            id="device-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Esim. MacBook, Asus, Samsung..."
          />
        </div>

        <div className="filter-field">
          <label htmlFor="device-category" className="field-label">
            Kategoria
          </label>
          <select
            id="device-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">Kaikki</option>
            <option value="laptops">Läppärit</option>
            <option value="tablets">Tabletit</option>
            <option value="smartphones">Puhelimet</option>
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="device-sort" className="field-label">
            Järjestys
          </label>
          <select
            id="device-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">Oletus</option>
            <option value="price-asc">Halvin ensin</option>
            <option value="price-desc">Kallein ensin</option>
            <option value="title">Nimi A-Ö</option>
          </select>
        </div>
      </div>

      {loading && <p>Ladataan laitteita...</p>}

      {!loading && error && (
        <div className="alert-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={handleRetry}>
            Yritä uudelleen
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="catalog-top">
            <p>
              Näkyvillä {visibleProducts.length} / {products.length} tuotetta
            </p>
            {(search || category !== "all" || sortBy !== "default") && (
              <button type="button" className="btn-secondary" onClick={resetFilters}>
                Tyhjennä
              </button>
            )}
          </div>

          {visibleProducts.length === 0 ? (
            <p>Ei osumia näillä hakuehdoilla.</p>
          ) : (
            <div className="product-grid">
              {visibleProducts.map((item) => (
                <article key={item.id} className="product-card">
                  {item.thumbnail && (
                    <div className="product-img-wrap">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        loading="lazy"
                        className="product-img"
                      />
                    </div>
                  )}
                  <div className="product-info">
                    <span className="product-category">
                      {categoryNames[item.category] || item.category}
                    </span>
                    <h3>{item.title}</h3>
                    {item.brand && <p className="product-meta">{item.brand}</p>}
                    {item.description && (
                      <p className="product-desc">{item.description}</p>
                    )}
                    <p className="product-price">{Number(item.price).toFixed(2)} €</p>
                    <p className="product-meta">
                      Arvio: {item.rating ? Number(item.rating).toFixed(1) : "-"} / 5
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}