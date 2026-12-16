export interface Item {
  id: number;
  name: string;
  category: string;
  image_alt: string;
}

export const items: Item[] = [
  { id: 1, name: "My System", category: "Strategy", image_alt: "" },
  { id: 3, name: "Logical Chess: Move by Move", category: "Strategy", image_alt: "" },
  { id: 4, name: "Dvoretsky's Endgame Manual", category: "Endgames", image_alt: "" },
  { id: 7, name: "Silman's Complete Endgame Course", category: "Endgames", image_alt: "" },
  { id: 9, name: "The Art of Attack in Chess", category: "Tactics", image_alt: "" },
  { id: 12, name: "Bobby Fischer Teaches Chess", category: "Tactics", image_alt: "" },
  { id: 15, name: "Modern Chess Openings", category: "Openings", image_alt: "" },
  { id: 18, name: "Fundamental Chess Openings", category: "Openings", image_alt: "" },
  { id: 21, name: "My 60 Memorable Games", category: "Game Collections", image_alt: "" },
  { id: 25, name: "Zurich International Chess Tournament 1953", category: "Game Collections", image_alt: "" },
];