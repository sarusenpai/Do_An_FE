import React, { lazy, Suspense } from "react";
import Page from "../components/Layout/Page";
import Loading from "../components/Loading";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const LayoutUser = lazy(() => import("../components/Layout/LayoutUser"));
const AuthWrapper = lazy(() => import("../components/Auth/AuthWapper"));
const HomePage = lazy(() => import("../pages/HomePage/HomePage"));
const Detail = lazy(() => import("../pages/Detail/Detail"));
const Cart = lazy(() => import("../pages/Cart/Cart"));
const Account = lazy(() => import("../pages/Account/Account"));
const Category = lazy(() => import("../pages/Category/Category"));
const OrderReturn = lazy(() => import("../pages/OrderReturn/OrderReturn"));
const Auth = lazy(() => import("../pages/Auth/Auth"));
const Contact = lazy(() => import("../pages/Contact/Contact"));
const AboutUs = lazy(() => import("../pages/AboutUs/AboutUs"));

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useSelector((state) => state.auth);
  if (!isAuthenticated && !isLoading) return <Navigate to="/auth" replace />;
  return children;
};

const AuthRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useSelector((state) => state.auth);
  if (isAuthenticated && !isLoading) return <Navigate to="/" replace />;
  return children;
};

const LayoutWrapper = ({ children, title }) => (
  <Suspense fallback={<Loading />}>
    <AuthWrapper>
      <LayoutUser>
        <Page title={title}>{children}</Page>
      </LayoutUser>
    </AuthWrapper>
  </Suspense>
);

const routes = [
  {
    path: "/",
    element: <HomePage />,
    title: "Thế Giới Đèn",
  },
  {
    path: "/auth",
    element: (
      <AuthRoute>
        <Auth />
      </AuthRoute>
    ),
    title: "Thế Giới Đèn",
  },
  {
    path: "/detail/:slug",
    element: <Detail />,
    title: "Thế Giới Đèn | Chi Tiết Sản Phẩm",
  },
  {
    path: "/cart",
    element: <Cart />,
    title: "Thế Giới Đèn | Giỏ Hàng",
  },
  {
    path: "/account",
    element: (
      <ProtectedRoute>
        <Account />
      </ProtectedRoute>
    ),
    title: "Thế Giới Đèn | Tài Khoản",
  },
  {
    path: "/category/:slug",
    element: <Category />,
    title: "Thế Giới Đèn | Danh Mục Sản Phẩm",
  },
  {
    path: "/order-return",
    element: (
      <ProtectedRoute>
        <OrderReturn />
      </ProtectedRoute>
    ),
    title: "Thế Giới Đèn | Thông báo đặt hàng",
  },
  {
    path: "/contact",
    element: <Contact />,
    title: "Thế Giới Đèn | Liên hệ",
  },
  {
    path: "/about-us",
    element: <AboutUs />,
    title: "Thế Giới Đèn | Giới thiệu",
  },
];

const CustomerRoutes = routes.map(({ path, element, title }) => ({
  path,
  element: <LayoutWrapper title={title}>{element}</LayoutWrapper>,
}));

export default CustomerRoutes;
