import { useSearchParams } from "react-router";
import { items } from "../data/items";
import ItemCardList from "../components/ItemCardList";
import type { Basket } from "../App";
import Header from "../components/Header";

interface CatalogPageProps {
  basket: Basket;
  onBasketAdd: (id: number) => void;
  onBasketRemove: (id: number) => void;
}

function CatalogPage({basket, onBasketAdd, onBasketRemove}: CatalogPageProps) {

  const [searchParams, setSearchParams] = useSearchParams();

  function setParam(key: string, value: string) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });
  }

  const reversed = searchParams.get("reverse") === "true";
  const sortKey = searchParams.get("sort") ?? "id";
  const query = searchParams.get("q") ?? "";
  const selectedCategory = searchParams.get("category") ?? "all";

  const setReversed = (value: boolean) => setParam("reverse", value ? "true" : "");

  const categories = ["all", ...new Set(items.map((i) => i.category))];
  const visibleItems = selectedCategory === "all" ? items : items.filter(i => i.category === selectedCategory)
  const filteredVisibleItems = visibleItems.filter(i => i.name.toLowerCase().includes(query.toLowerCase()));
  
  const sortedItemsByKey = [...filteredVisibleItems].sort((a, b) => {
    if (sortKey === "name") return a.name.localeCompare(b.name);
    if (sortKey === "category") return a.category.localeCompare(b.category);
    return a.id - b.id;
  });

  const sortedItems = reversed ? [...sortedItemsByKey].reverse() : sortedItemsByKey;
  return (
    <><Header title={"Catalog"}></Header><div className="catalog">

      <div className="filters">
        <select value={selectedCategory} onChange={(e) => setParam("category", e.target.value)}>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <input
          value={query}
          onChange={(e) => setParam("q", e.target.value)}
          placeholder="Search by name" />
        <select
          value={sortKey}
          onChange={(e) => setParam("sort", e.target.value)}
        >
          <option value="id">Id</option>
          <option value="name">Name (A→Z)</option>
          <option value="category">Category (A→Z)</option>
        </select>
        <button type="button" onClick={() => setReversed(!reversed)}>
          Reverse order
        </button>
      </div>
      <ItemCardList
        items={sortedItems}
        totalCount={items.length}
        basket={basket}
        onBasketAdd={onBasketAdd}
        onBasketRemove={onBasketRemove}></ItemCardList>
    </div></>
  )
}

export default CatalogPage;