import { Link, Route, Routes } from "react-router-dom";
import Home from "./pages/Home.jsx";
import TreeForm from "./pages/TreeForm.jsx";
import TreeDetail from "./pages/TreeDetail.jsx";
import PrintQR from "./pages/PrintQR.jsx";
import AdminKey from "./pages/AdminKey.jsx";

export default function App() {
  return (
    <>
      <header className="nav no-print">
        <Link to="/" className="brand">🌳 Village Tree Register</Link>
        <nav>
          <Link to="/">Trees</Link>
          <Link to="/add">Add tree</Link>
          <Link to="/print">Print QR codes</Link>
          <Link to="/admin">Admin key</Link>
        </nav>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/add" element={<TreeForm />} />
          <Route path="/edit/:id" element={<TreeForm />} />
          <Route path="/tree/:id" element={<TreeDetail />} />
          <Route path="/print" element={<PrintQR />} />
          <Route path="/admin" element={<AdminKey />} />
        </Routes>
      </main>
    </>
  );
}
