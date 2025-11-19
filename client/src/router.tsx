import {
  Route,
  createBrowserRouter,
  createRoutesFromElements,
} from "react-router-dom";
import HomePage from "./pages/HomePage/HomePage";
import { Layout } from "./components/Layout/Layout";
import RegisterPage from "./pages/RegisterPage/RegisterPage";
import LoginPage from "./pages/LoginPage/LoginPage";
import NotFoundPage from "./pages/NotFoundPage/NotFoundPage";
import TransactionsPage from "./pages/TransactionsPage/TransactionsPage";
import AboutPage from "./pages/AboutPage/AboutPage";
import TransactionsAnalytics from "./pages/TransactionsAnalytics/TransactionsAnalytics";
import PrivateRoute from "./components/PrivateRoute/PrivateRoute";
import HouseholdFundPage from "./pages/HouseholdFundPage/HouseholdFundPage";
import HouseholdsPage from "./pages/HouseholdsPage/HouseholdsPage";
import AccountsPage from "./pages/AccountsPage/AccountsPage";
import LoansPage from "./pages/LoansPage/LoansPage";

export const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<PrivateRoute />}>
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/accounts" element={<AccountsPage />} />
          <Route path="/loans" element={<LoansPage />} />
          <Route path="/households" element={<HouseholdsPage />} />
          <Route path="/analytics" element={<TransactionsAnalytics />} />
          <Route path="/households/:householdId/fund" element={<HouseholdFundPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </>
  )
);
