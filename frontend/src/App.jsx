import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { Routes, Route } from "react-router-dom";
import EditListing from "./pages/EditListing";
import Listings from "./pages/Listings";
import CreateListing from "./pages/CreateListing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Error from "./pages/Error";
import PrivateRoute from "./components/PrivateRoute";
import ShowListing from "./pages/ShowListing";

function App() {
  return (
    <div className="app-layout">
      <Navbar />

      <main className="container">
        <Routes>
          <Route path="/" element={<h1>Home</h1>} />
          <Route path="/listings" element={<Listings />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/listings/:id" element={<ShowListing />} />

          {/* 🔐 PROTECTED ROUTES */}
          <Route element={<PrivateRoute />}>
            <Route path="/listings/new" element={<CreateListing />} />
            <Route path="/listings/:id/edit" element={<EditListing />} />
          </Route>

          <Route path="*" element={<Error message="Page not found" />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
