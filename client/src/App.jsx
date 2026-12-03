import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Home from './components/Home'
import Books from './components/Books'
import BookDetail from './components/BookDetail'
import Cart from './components/Cart'
import Auth from './components/Auth'
import { Library, Orders, Wishlist } from './components/Account'
import Admin from './components/Admin'
import About from './components/About'
import Contact from './components/Contact'
import NotFound from './components/NotFound'
import Navbarr from './components/Navbarr'
import Footer from './components/Footer'
import Toasts from './components/Toasts'
import Guard from './components/Guard'
import { fetchMe, fetchLibrary } from './redux/userSlice'

function App() {
  const dispatch = useDispatch();
  const theme = useSelector((s) => s.ui.theme);
  const token = useSelector((s) => s.user.token);
  const { pathname } = useLocation();

  // Au démarrage : si un token existe, on récupère le profil + la bibliothèque
  useEffect(() => { if (token) { dispatch(fetchMe()); dispatch(fetchLibrary()); } }, []); // eslint-disable-line
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-bs-theme", theme);
  }, [theme]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="app">
      <Navbarr />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/books" element={<Books />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route path="/library" element={<Guard><Library /></Guard>} />
          <Route path="/orders" element={<Guard><Orders /></Guard>} />
          <Route path="/wishlist" element={<Guard><Wishlist /></Guard>} />
          <Route path="/admin" element={<Guard admin><Admin /></Guard>} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Toasts />
    </div>
  )
}

export default App
