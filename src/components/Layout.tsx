import { Outlet } from "react-router";
import AboutPanel from "./AboutPanel";

// interface LayoutProps {

// }

function Layout() {
  return (
    <div className="app">
      <Outlet />
      <AboutPanel />
    </div>
  )
}

export default Layout;