
import { Link, useLocation } from "react-router";
import confusedImage from "../data/confused.jpg";
import Header from "../components/Header";

function NotFoundPage() {
  const location = useLocation();

  return (
    <><Header title="Page not found" /><div className="not-found">
      <img src={confusedImage} width="150px" />
      <h2>Page not found</h2>
      <p>
        Illegal move! There is no page at <code>{location.pathname}</code>.
      </p>
      <Link to="/">Return to home page</Link>
    </div></>
  );
}

export default NotFoundPage;