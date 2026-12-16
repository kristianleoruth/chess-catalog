import type { Basket } from "../App";
import { type Item } from "../data/items";
import ItemCard from "./ItemCard";

interface ItemCardListProps {
  items: Item[];
  totalCount: number;
  basket: Basket;
  onBasketAdd: (id: number) => void;
  onBasketRemove: (id: number) => void;
}

function ItemCardList({items, totalCount, basket, onBasketAdd, onBasketRemove}: ItemCardListProps) {
  return (
    <>  
    <p>Showing {items.length} of {totalCount} items</p>
    {items.length === 0 && <p>No results found</p>}
    <div className="grid">
        {items.map(i => {
          return (
            <ItemCard 
            key={i.id} 
            id={i.id} 
            basketCount={basket[i.id]} 
            name={i.name} 
            imageAlt={i.image_alt}
            category={i.category}
            onBasketAdd={onBasketAdd}
            onBasketRemove={onBasketRemove} />
          );
        })}
      </div></>
  )
}

export default ItemCardList;