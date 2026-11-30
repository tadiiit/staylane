import { Route, Routes } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import DashboardLayout from "./components/layout/DashboardLayout";
import Home from "./pages/public/Home";
import Explore from "./pages/public/Explore";
import Features from "./pages/public/Features";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyEmail from "./pages/auth/VerifyEmail";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import ProtectedRoute from "./routes/ProtectedRoute";
import Overview from "./pages/dashboard/Overview";
import ResourceList from "./pages/dashboard/ResourceList";
import ResourceEditor from "./pages/dashboard/ResourceEditor";
import ResourceDetails from "./pages/dashboard/ResourceDetails";
import SettingsPlaceholder from "./pages/dashboard/SettingsPlaceholder";
import CalendarPage from "./pages/dashboard/CalendarPage";
import EnquiryList from "./pages/dashboard/EnquiryList";
import EnquiryDetails from "./pages/dashboard/EnquiryDetails";
import BookingList from "./pages/dashboard/BookingList";
import BookingCreate from "./pages/dashboard/BookingCreate";
import BookingDetails from "./pages/dashboard/BookingDetails";
import ApiConfiguration from "./pages/dashboard/api-management/ApiConfiguration";
import ApiDocumentation from "./pages/dashboard/api-management/ApiDocumentation";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout/>}>
        <Route path="/" element={<Home/>}/>
        <Route path="/explore" element={<Explore/>}/>
        <Route path="/features" element={<Features/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Register/>}/>
        <Route path="/verify-email" element={<VerifyEmail/>}/>
        <Route path="/forgot-password" element={<ForgotPassword/>}/>
        <Route path="/reset-password" element={<ResetPassword/>}/>
      </Route>
      <Route element={<ProtectedRoute/>}>
        <Route path="/dashboard" element={<DashboardLayout/>}>
          <Route index element={<Overview/>}/>
          <Route path="stays">
            <Route index element={<ResourceList type="stays"/>}/>
            <Route path="create" element={<ResourceEditor type="stays" mode="create"/>}/>
            <Route path=":id" element={<ResourceDetails type="stays"/>}/>
            <Route path=":id/edit" element={<ResourceEditor type="stays" mode="edit"/>}/>
          </Route>
          <Route path="services">
            <Route index element={<ResourceList type="services"/>}/>
            <Route path="create" element={<ResourceEditor type="services" mode="create"/>}/>
            <Route path=":id" element={<ResourceDetails type="services"/>}/>
            <Route path=":id/edit" element={<ResourceEditor type="services" mode="edit"/>}/>
          </Route>
          <Route path="addons">
            <Route index element={<ResourceList type="addons"/>}/>
            <Route path="create" element={<ResourceEditor type="addons" mode="create"/>}/>
            <Route path=":id" element={<ResourceDetails type="addons"/>}/>
            <Route path=":id/edit" element={<ResourceEditor type="addons" mode="edit"/>}/>
          </Route>
          <Route path="calendar" element={<CalendarPage/>}/>
          <Route path="bookings">
            <Route index element={<BookingList/>}/>
            <Route path="create" element={<BookingCreate/>}/>
            <Route path=":id" element={<BookingDetails/>}/>
          </Route>
          <Route path="enquiries">
            <Route index element={<EnquiryList/>}/>
            <Route path=":id" element={<EnquiryDetails/>}/>
          </Route>
          <Route path="api-management" element={<ApiConfiguration/>}/>
          <Route path="api-management/documentation" element={<ApiDocumentation/>}/>
          <Route path="settings" element={<SettingsPlaceholder/>}/>
        </Route>
      </Route>
      <Route path="*" element={<div className="container-page py-24 text-center"><h1 className="text-3xl font-bold">Page not found</h1><a className="text-brand-700 underline" href="/">Return home</a></div>}/>
    </Routes>
  );
}
