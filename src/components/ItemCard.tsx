import { Link } from "react-router";
import CategoryBadge from "./CategoryBadge";
import { formatId } from "../utils/format";
import { useState } from "react";
import { MAX_BASKET } from "../App";
import { getImageUrl } from "../utils/artwork";

interface ItemCardProps {
  id: number;
  name: string;
  category: string;
  imageAlt: string;
  basketCount: number;
  onBasketAdd: (id: number) => void;
  onBasketRemove: (id: number) => void;
}

function ItemCard({id, name, category, basketCount, imageAlt, onBasketAdd, onBasketRemove}: ItemCardProps) {
  const [liked, setLiked] = useState(false);

  return (
    <article>
    <Link to={`/item/${id}`}>
      <img src={getImageUrl(id)} alt={imageAlt} />
      <h2>{name}</h2>
    </Link>
    <p>{formatId(id)}</p>
    <CategoryBadge cat={category} />
    <button
      type="button"
      onClick={() => setLiked(!liked)}>
      {liked ? "♥ Liked" : "♡ Like"}
    </button>
    <br />
    <span><button type="button" onClick={() => {onBasketRemove(id)}} disabled={basketCount === 0 || basketCount === undefined}>
      -
    </button>
    &nbsp;{basketCount ?? 0}&nbsp;
    <button type="button" onClick={() => {onBasketAdd(id)}} disabled={basketCount === MAX_BASKET}>
      +
    </button></span>
    </article>
  )
}

export default ItemCard;