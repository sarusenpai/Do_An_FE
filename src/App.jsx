import { BrowserRouter } from "react-router-dom";
import Router from "./router/router";
import { FloatButton } from "antd";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

function App() {
  return (
    <BrowserRouter>
      <Router />
      <FloatButton.BackTop />
    </BrowserRouter>
  );
}

export default App;
