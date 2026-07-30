import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CustomCursor from "./components/CustomCursor";
import LoadingScreen from "./components/LoadingScreen";
import PageTransition from "./components/PageTransition";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import ServicesPage from "./pages/ServicesPage";
import OurApproach from "./pages/OurApproach";
import TestimonialsPage from "./pages/TestimonialsPage";
import ContactPage from "./pages/ContactPage";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";
import useTheme from "./hooks/useTheme";
import "./App.css";

const LOADING_SESSION_KEY = "wn-seen-loading";

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/projects" element={<PageTransition><Projects /></PageTransition>} />
        <Route
          path="/projects/:slug"
          element={<PageTransition><ProjectDetail /></PageTransition>}
        />
        <Route path="/services" element={<PageTransition><ServicesPage /></PageTransition>} />
        <Route path="/about" element={<PageTransition><OurApproach /></PageTransition>} />
        <Route
          path="/testimonials"
          element={<PageTransition><TestimonialsPage /></PageTransition>}
        />
        <Route path="/contact" element={<PageTransition><ContactPage /></PageTransition>} />
        <Route path="/privacy" element={<PageTransition><Privacy /></PageTransition>} />
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(
    () => typeof window !== "undefined" && !sessionStorage.getItem(LOADING_SESSION_KEY)
  );

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => {
      setLoading(false);
      try {
        sessionStorage.setItem(LOADING_SESSION_KEY, "1");
      } catch (e) {
        /* sessionStorage unavailable — loading screen will just replay */
      }
    }, 1300);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="app">
        <AnimatePresence>{loading && <LoadingScreen theme={theme} />}</AnimatePresence>
        <CustomCursor />
        <Navbar theme={theme} onToggleTheme={toggleTheme} />
        <main>
          <AnimatedRoutes />
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
