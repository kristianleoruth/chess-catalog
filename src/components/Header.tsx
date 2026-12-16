import { NavLink } from "react-router";

interface HeaderProps {
  title: string;
}

function Header({ title }: HeaderProps) {
  return (
    <><head><title>{title}</title></head><header>
      <h1>{title}</h1>
      <nav>
        <NavLink to="/" end>Catalog</NavLink>{" "}
        <NavLink to="/basket">My basket</NavLink>
      </nav>
    </header></>
  );
}

export default Header;