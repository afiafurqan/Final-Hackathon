import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout"; import Protected from "./components/Protected";
import Auth from "./pages/Auth"; import Dashboard from "./pages/Dashboard"; import Bookings from "./pages/Bookings";
import Book from "./pages/Book"; import BookingDetail from "./pages/BookingDetail"; import Provider from "./pages/Provider";
import Admin from "./pages/Admin"; import Notifications from "./pages/Notifications";
export default function App(){return <Routes>
<Route path="/login" element={<Auth mode="login"/>}/><Route path="/register" element={<Auth mode="register"/>}/>
<Route element={<Protected/>}><Route element={<Layout/>}>
<Route path="/dashboard" element={<Dashboard/>}/><Route path="/bookings" element={<Bookings/>}/>
<Route element={<Protected roles={["Customer"]}/>}><Route path="/book" element={<Book/>}/></Route>
<Route path="/booking/:id" element={<BookingDetail/>}/><Route path="/notifications" element={<Notifications/>}/>
<Route element={<Protected roles={["Provider","Customer"]}/>}><Route path="/provider" element={<Provider/>}/></Route>
<Route element={<Protected roles={["Admin"]}/>}><Route path="/admin" element={<Admin/>}/></Route>
</Route></Route><Route path="*" element={<Navigate to="/dashboard" replace/>}/></Routes>}
