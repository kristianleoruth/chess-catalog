import { useNavigate, useParams } from "react-router";
import CategoryBadge from "../components/CategoryBadge";
import { items } from "../data/items";
import { formatId } from "../utils/format";
import { MAX_BASKET, type Basket } from "../App";
import Header from "../components/Header";
import { getImageUrl } from "../utils/artwork";

interface ItemDetailPageProps {
  basket: Basket;
  onBasketAdd: (id: number) => void;
  onBasketRemove: (id: number) => void;
}

function ItemDetailPage({ basket, onBasketAdd, onBasketRemove }: ItemDetailPageProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const item = items.find((i) => i.id === Number(id));

  const backButton = (
    <button type="button" onClick={() => navigate(-1)}>
      Back
    </button>
  );

  if (!item) {
    return (
      <><Header title={"Item not found"}></Header><div className="details">
        <p>Item not found</p>
        {backButton}
      </div></>
    );
  }

  const basketCount = basket[item.id] ?? 0;

  return (
    <><Header title={"Item Details"}></Header><div className="details">
      {backButton}
      <img src={getImageUrl(item.id)} alt={`${item.image_alt}`} />
      <h2>{item.name}</h2>
      <p>{formatId(item.id)}</p>
      <CategoryBadge cat={item.category} />

      <div>
        <span><button
          type="button"
          onClick={() => onBasketRemove(item.id)}
          disabled={basketCount === 0}
        >
          -
        </button>
        &nbsp;{basketCount}&nbsp;
        <button
          type="button"
          onClick={() => onBasketAdd(item.id)}
          disabled={basketCount >= MAX_BASKET}
        >
          +
        </button></span>
        {basketCount >= MAX_BASKET && <p>Maximum of {MAX_BASKET} units reached</p>}
      </div>
    </div></>
  );
}

export default ItemDetailPage;