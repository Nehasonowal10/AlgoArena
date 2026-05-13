import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import NeuralBackground from "./components/NeuralBackground";
import { Routes, Route, useNavigate } from "react-router-dom";
import Arena from "./pages/Arena";
import Battle from "./pages/Battle";

// ✨ Cursor Glow
function CursorGlow() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const move = (e) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <div
      className="pointer-events-none fixed top-0 left-0 w-40 h-40 rounded-full bg-purple-500 opacity-20 blur-3xl"
      style={{
        transform: `translate(${position.x - 80}px, ${position.y - 80}px)`
      }}
    />
  );
}

// 🧲 Magnetic Button
function MagneticButton({ children, onClick }) {
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const x = (e.clientX - (left + width / 2)) / 10;
    const y = (e.clientY - (top + height / 2)) / 10;

    ref.current.style.transform = `translate(${x}px, ${y}px)`;
  };

  const handleMouseLeave = () => {
    ref.current.style.transform = `translate(0px, 0px)`;
  };

  return (
    <button
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition-all duration-300"
    >
      {children}
    </button>
  );
}

// 🏠 HOME PAGE (your current UI)
function Home() {
  const navigate = useNavigate();

  return (
    <div className="relative h-screen w-full overflow-hidden bg-black text-white">
      
      <NeuralBackground />
      <CursorGlow />

      <div className="relative z-20 flex items-center justify-center h-full">
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-10 text-center shadow-2xl"
        >
          <h1 className="text-5xl font-bold mb-4">
            AlgoArena 
          </h1>

          <p className="text-gray-300 mb-6">
            Battle. Learn. DSA.
          </p>

          <MagneticButton onClick={() => navigate("/arena")}>
            Enter Arena
          </MagneticButton>

        </motion.div>
      </div>
    </div>
  );
}

//  ROUTES
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/arena" element={<Arena />} />
      <Route path="/battle" element={<Battle />} />
    </Routes>
  );
}