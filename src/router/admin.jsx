import React, { lazy, Suspense } from "react";
import Page from "../components/Layout/Page";
import Loading from "../components/Loading";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const AuthWrapperAdmin = lazy(() =>
  import("../components/Auth/AuthWapperAdmin")
);
const LayoutAdmin = lazy(() => import("../components/Layout/LayoutAdmin"));
const LoginAdmin = lazy(() => import("../pages/LoginAdmin/LoginAdmin"));
const Dashboard = lazy(() => import("../pages/DashBoard/DashBoard"));
const ManageProduct = lazy(() =>
  import("../pages/ManageProduct/ManageProduct")
);
const CreateProduct = lazy(() =>
  import("../pages/CreateProduct/CreateProduct")
);
const ManageUser = lazy(() => import("../pages/ManageUser/ManageUser"));
const ManageOrder = lazy(() => import("../pages/ManageOrder/ManageOrder"));
const ManageReview = lazy(() => import("../pages/ManageReview/ManageReview"));
const ManageCategory = lazy(() =>
  import("../pages/ManageCategory/ManageCategory")
);
const ManageSetting = lazy(() =>
  import("../pages/ManageSetting/ManageSetting")
);
const ManageContact = lazy(() =>
  import("../pages/ManageContact/ManageContact")
);

const ProtectedRoute = ({ children }) => {
  const { isAuthenticatedAdmin, isLoading } = useSelector(
    (state) => state.auth
  );
  if (!isAuthenticatedAdmin && !isLoading)
    return <Navigate to="/admin" replace />;
  return children;
};

const AuthRoute = ({ children }) => {
  const { isAuthenticatedAdmin, isLoading } = useSelector(
    (state) => state.auth
  );
  if (isAuthenticatedAdmin && !isLoading)
    return <Navigate to="/admin/dashboard" replace />;
  return children;
};

const LoginWrapper = ({ children, pageTitle }) => (
  <Suspense fallback={<Loading />}>
    <AuthWrapperAdmin>
      <Page title={pageTitle}>{children}</Page>
    </AuthWrapperAdmin>
  </Suspense>
);

const AdminLayoutWrapper = ({ children, pageTitle, layoutTitle }) => (
  <Suspense fallback={<Loading />}>
    <AuthWrapperAdmin>
      <Page title={pageTitle}>
        <LayoutAdmin title={layoutTitle}>
          <ProtectedRoute>{children}</ProtectedRoute>
        </LayoutAdmin>
      </Page>
    </AuthWrapperAdmin>
  </Suspense>
);

const routes = [
  {
    path: "/admin",
    element: (
      <AuthRoute>
        <LoginAdmin />
      </AuthRoute>
    ),
    pageTitle: "Thế Giới Đèn | Đăng Nhập Admin",
    wrapper: LoginWrapper,
  },
  {
    path: "/admin/dashboard",
    element: <Dashboard />,
    pageTitle: "Thế Giới Đèn | Dashboard",
    layoutTitle: "",
    wrapper: AdminLayoutWrapper,
  },
  {
    path: "/admin/products",
    element: <ManageProduct />,
    pageTitle: "Thế Giới Đèn | Quản lý sản phẩm",
    layoutTitle: "QUẢN LÝ SẢN PHẨM",
    wrapper: AdminLayoutWrapper,
  },
  {
    path: "/admin/products/create",
    element: <CreateProduct />,
    pageTitle: "Thế Giới Đèn | Thêm sản phẩm",
    layoutTitle: "THÊM MỚI SẢN PHẨM",
    wrapper: AdminLayoutWrapper,
  },
  {
    path: "/admin/users",
    element: <ManageUser />,
    pageTitle: "Thế Giới Đèn | Quản lý người dùng",
    layoutTitle: "QUẢN LÝ NGƯỜI DÙNG",
    wrapper: AdminLayoutWrapper,
  },
  {
    path: "/admin/orders",
    element: <ManageOrder />,
    pageTitle: "Thế Giới Đèn | Quản lý đơn hàng",
    layoutTitle: "QUẢN LÝ ĐƠN HÀNG",
    wrapper: AdminLayoutWrapper,
  },
  {
    path: "/admin/reviews",
    element: <ManageReview />,
    pageTitle: "Thế Giới Đèn | Quản lý đánh giá",
    layoutTitle: "QUẢN LÝ ĐÁNH GIÁ",
    wrapper: AdminLayoutWrapper,
  },
  {
    path: "/admin/categories",
    element: <ManageCategory />,
    pageTitle: "Thế Giới Đèn | Quản lý danh mục",
    layoutTitle: "QUẢN LÝ DANH MỤC",
    wrapper: AdminLayoutWrapper,
  },
  {
    path: "/admin/settings",
    element: <ManageSetting />,
    pageTitle: "Thế Giới Đèn | Quản lý cài đặt",
    layoutTitle: "QUẢN LÝ CÀI ĐẶT",
    wrapper: AdminLayoutWrapper,
  },
  {
    path: "/admin/contacts",
    element: <ManageContact />,
    pageTitle: "Thế Giới Đèn | Quản lý liên hệ",
    layoutTitle: "QUẢN LÝ LIÊN HỆ",
    wrapper: AdminLayoutWrapper,
  },
];

const AdminRoutes = routes.map(
  ({ path, element, pageTitle, layoutTitle, wrapper: Wrapper }) => ({
    path,
    element: (
      <Wrapper pageTitle={pageTitle} layoutTitle={layoutTitle}>
        {element}
      </Wrapper>
    ),
  })
);

export default AdminRoutes;
