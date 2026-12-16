interface CategoryBadgeProps {
  cat: string;
}

function CategoryBadge({cat}: CategoryBadgeProps) {
  return (
    <div className="category-badge"><p>{cat}</p></div>
  )
}

export default CategoryBadge;