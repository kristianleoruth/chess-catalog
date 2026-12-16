import { Link } from "react-router";
import ItemCardList from "../components/ItemCardList";
import { items } from "../data/items";
import { type Basket } from "../App";
import Header from "../components/Header";

interface BasketPageProps {
  basket: Basket;
  onBasketAdd: (id: number) => void;
  onBasketRemove: (id: number) => void;
  onBasketClear: () => void;
}

function BasketPage({ basket, onBasketAdd, onBasketRemove, onBasketClear }: BasketPageProps) {
  const basketItems = items.filter((i) => (basket[i.id] ?? 0) > 0);

  if (basketItems.length === 0) {
    return (
      <><Header title={"Basket"}></Header><div className="basket">
        <p>Your basket is empty.</p>
        <Link to="/">Return to the catalog</Link>
      </div></>
    );
  }

  return (
    <>
    <Header title={"Basket"}></Header>
    <div className="basket">
      <button type="button" onClick={onBasketClear}>
        Empty basket
      </button>
      <ItemCardList
        items={basketItems}
        totalCount={items.length}
        basket={basket}
        onBasketAdd={onBasketAdd}
        onBasketRemove={onBasketRemove}
      />
    </div></>
  );
}

export default BasketPage;