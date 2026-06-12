import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "./pages/services/ProtectedRoute";

// Public Layout
import { Layout } from "./components/layout/Layout";

// Public Pages
import { Home } from "./pages/Home";
import { About } from "./pages/About";
import { History } from "./pages/History";
import { VisionMission } from "./pages/VisionMission";
import { Management } from "./pages/Management";
import { Branches } from "./pages/Branches";

import { SavingsAccount } from "./pages/deposits/SavingsAccount";
import { CurrentAccount } from "./pages/deposits/CurrentAccount";
import { FixedDeposit } from "./pages/deposits/FixedDeposit";
import { RecurringDeposit } from "./pages/deposits/RecurringDeposit";
import InterestRates from "./pages/deposits/InterestRates";

import { PersonalLoan } from "./pages/loans/PersonalLoan";
import { HomeLoan } from "./pages/loans/HomeLoan";
import { GoldLoan } from "./pages/loans/GoldLoan";
import { EducationLoan } from "./pages/loans/EducationLoan";
import { VehicleLoan } from "./pages/loans/VehicleLoan";
import LoanCalculator from "./pages/loans/LoanCalculator";

import { InternetBanking } from "./pages/services/InternetBanking";
import { MobileBanking } from "./pages/services/MobileBanking";
import { DebitCards } from "./pages/services/DebitCards";

import { Careers } from "./pages/Careers";
import { Contact } from "./pages/Contact";
import { Downloads } from "./pages/Downloads";
import { Auctions } from "./pages/Auctions";
import { NotFound } from "./pages/NotFound";

// Login
import Login from "./pages/login";

// Admin Layout
import { AdminLayout } from "./components/admin/AdminLayout";

// Admin Pages
import { Dashboard } from "./pages/admin/Dashboard";
import { AdminAuctions } from "./pages/admin/Auctions";
import { Contacts } from "./pages/admin/Contacts";
import { AdminCareers } from "./pages/admin/Careers";
import { Applicants } from "./pages/admin/Applicants";
import { AdminDownloads } from "./pages/admin/Downloads";
import { Settings } from "./pages/admin/Settings";

export const router = createBrowserRouter([
  // ==========================
  // ADMIN LOGIN
  // ==========================
  {
    path: "/admin",
    Component: Login,
  },

  // ==========================
  // ADMIN PANEL
  // ==========================
 {
  path: "/admin",
  element: (
    <ProtectedRoute>
      <AdminLayout />
    </ProtectedRoute>
  ),
  children: [
    {
      path: "dashboard",
      Component: Dashboard,
    },
    {
      path: "auctions",
      Component: AdminAuctions,
    },
    {
      path: "contacts",
      Component: Contacts,
    },
    {
      path: "careers",
      Component: AdminCareers,
    },
    {
      path: "applicants",
      Component: Applicants,
    },
    {
      path: "downloads",
      Component: AdminDownloads,
    },
    {
      path: "settings",
      Component: Settings,
    },
  ],
},
  // ==========================
  // PUBLIC WEBSITE
  // ==========================
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },

      // About
      { path: "about", Component: About },
      { path: "history", Component: History },
      { path: "vision-mission", Component: VisionMission },
      { path: "management", Component: Management },
      { path: "branches", Component: Branches },

      // Deposits
      {
        path: "deposits/savings-account",
        Component: SavingsAccount,
      },
      {
        path: "deposits/current-account",
        Component: CurrentAccount,
      },
      {
        path: "deposits/fixed-deposit",
        Component: FixedDeposit,
      },
      {
        path: "deposits/recurring-deposit",
        Component: RecurringDeposit,
      },
      {
        path: "deposits/interest-rates",
        Component: InterestRates,
      },

      // Loans
      {
        path: "loans/personal-loan",
        Component: PersonalLoan,
      },
      {
        path: "loans/home-loan",
        Component: HomeLoan,
      },
      {
        path: "loans/gold-loan",
        Component: GoldLoan,
      },
      {
        path: "loans/education-loan",
        Component: EducationLoan,
      },
      {
        path: "loans/vehicle-loan",
        Component: VehicleLoan,
      },
      {
        path: "loans/loan-calculator",
        Component: LoanCalculator,
      },

      // Services
      {
        path: "services/internet-banking",
        Component: InternetBanking,
      },
      {
        path: "services/mobile-banking",
        Component: MobileBanking,
      },
      {
        path: "services/debit-cards",
        Component: DebitCards,
      },

      // Other Pages
      {
        path: "careers",
        Component: Careers,
      },
      {
        path: "contact",
        Component: Contact,
      },
      {
        path: "downloads",
        Component: Downloads,
      },
      {
        path: "auctions",
        Component: Auctions,
      },

      // 404
      {
        path: "*",
        Component: NotFound,
      },
    ],
  },
]);