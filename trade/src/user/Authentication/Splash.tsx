import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import '../../style/authenticationstyle/Splash.css';
import { BarChart3, Leaf, Users, Globe } from 'lucide-react';
import logoIcon from '../../assets/images/logo-icon.png';

const LogoMark = () => (
// ... (omitting lines 6-98 as they don't change, but I need to include them in replacement if I replace the whole top part, actually let's just replace lines 99-104)

  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="brand-mark">
    <defs>
      <linearGradient id="redGradLeft" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ff2a2a" />
        <stop offset="100%" stopColor="#aa0000" />
      </linearGradient>
      <linearGradient id="redGradRight" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ff0000" />
        <stop offset="100%" stopColor="#770000" />
      </linearGradient>
      <linearGradient id="blueWave" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0066ff" />
        <stop offset="100%" stopColor="#001a66" />
      </linearGradient>
      <linearGradient id="bgCircle" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#002288" />
        <stop offset="100%" stopColor="#000b29" />
      </linearGradient>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="2" dy="4" stdDeviation="3" floodOpacity="0.4"/>
      </filter>
    </defs>

    {/* Dark Blue Circle Background */}
    <circle cx="60" cy="65" r="48" fill="url(#bgCircle)" />

    {/* Right Red Leg */}
    <path d="M 60 22 L 105 85 L 85 95 L 50 40 Z" fill="url(#redGradRight)" filter="url(#shadow)" />
    
    {/* Left Red Leg */}
    <path d="M 60 22 L 15 85 L 35 95 L 70 40 Z" fill="url(#redGradLeft)" filter="url(#shadow)" />

    {/* Center Blue swooping shape */}
    <path d="M 30 75 C 50 115, 90 115, 105 75 C 80 120, 40 120, 30 75 Z" fill="url(#blueWave)" />
    <path d="M 45 65 C 65 100, 90 100, 95 75 C 75 110, 50 110, 45 65 Z" fill="#0088ff" />

    {/* Top left red triangle accent */}
    <path d="M 12 35 L 20 28 L 22 40 Z" fill="#ff2a2a" />
  </svg>
);

const BackgroundWaves = () => (
  <motion.div 
    className="bg-layer-animated"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 1.5, ease: "easeOut" }}
  >
    <div className="dotted-circle-bg"></div>

    {/* Left Waves */}
    <motion.svg viewBox="0 0 1440 1024" preserveAspectRatio="none" className="wave-svg left-wave"
      initial={{ x: "-100px", opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 2, ease: "easeOut" }}
    >
      <path fill="url(#gradLeft1)" d="M0,400 C200,450 350,800 600,1024 L0,1024 Z"></path>
      <path fill="url(#gradLeft2)" d="M0,500 C250,550 350,900 500,1024 L0,1024 Z"></path>
      <path fill="url(#gradLeft3)" d="M0,650 C150,700 250,950 400,1024 L0,1024 Z"></path>
      <path fill="none" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.4" d="M0,550 C200,600 300,900 450,1024"></path>
      <defs>
        <linearGradient id="gradLeft1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="gradLeft2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="gradLeft3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0284c7" stopOpacity="1" />
          <stop offset="100%" stopColor="#0369a1" stopOpacity="1" />
        </linearGradient>
      </defs>
    </motion.svg>

    {/* Right Waves */}
    <motion.svg viewBox="0 0 1440 1024" preserveAspectRatio="none" className="wave-svg right-wave"
      initial={{ x: "100px", opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 2, ease: "easeOut", delay: 0.3 }}
    >
      <path fill="url(#gradRight1)" d="M1440,350 C1100,450 1000,800 700,1024 L1440,1024 Z"></path>
      <path fill="url(#gradRight2)" d="M1440,550 C1200,600 1100,900 900,1024 L1440,1024 Z"></path>
      <defs>
        <linearGradient id="gradRight1" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f0f9ff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="gradRight2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.3" />
        </linearGradient>
      </defs>
    </motion.svg>
    
    {/* Bottom Glow / Connecting Wave */}
    <motion.svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="wave-svg bottom-wave"
      initial={{ y: "50px", opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1.5, ease: "easeOut", delay: 0.6 }}
    >
      <path fill="url(#bottomGrad)" d="M0,224L48,229.3C96,235,192,245,288,240C384,235,480,213,576,213.3C672,213,768,235,864,240C960,245,1056,235,1152,213.3C1248,192,1344,160,1392,144L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
      <defs>
        <linearGradient id="bottomGrad" x1="0%" y1="0%" x2="100%" y2="0%">
           <stop offset="0%" stopColor="#0284c7" stopOpacity="0.1" />
           <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.5" />
           <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.2" />
        </linearGradient>
      </defs>
    </motion.svg>
  </motion.div>
);

// Animation Variants
const staggerContainer: any = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2
    }
  }
};

const fadeUp: any = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
};

const logoPop: any = {
  hidden: { scale: 0.8, opacity: 0 },
  visible: { scale: 1, opacity: 1, transition: { duration: 0.8, ease: "easeOut" } }
};

export default function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login');
    }, 2000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="app-container">
      <BackgroundWaves />

      <motion.div 
        className="content-wrapper"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        {/* Top Left Decorative Line */}
        <motion.div variants={fadeUp} className="top-left-line"></motion.div>

        {/* Top Right Text */}
        <motion.div variants={fadeUp} className="top-right-text">
          BUILDING<br />
          A STRONGER<br />
          TOMORROW
        </motion.div>

        {/* Center Logo Area */}
        <div className="logo-container">
          <motion.div variants={logoPop} className="logo-circle">
            <img src={logoIcon} alt="Atirath Group Logo" className="brand-mark" />
          </motion.div>
          <motion.div variants={fadeUp} className="brand-text">
            <h1 className="brand-title">ATIRATH</h1>
            <h2 className="brand-subtitle">GROUP</h2>
            <div className="brand-tagline">INVEST . GROW . TOGETHER</div>
          </motion.div>
        </div>

        {/* Call to Action Button */}
        <motion.div variants={fadeUp} className="splash-actions-container">
          <button 
            type="button" 
            onClick={() => navigate('/login')} 
            className="splash-start-btn"
          >
            Get Started &rarr;
          </button>
        </motion.div>

        {/* Bottom Features */}
        <motion.div variants={staggerContainer} className="features-container">
          <motion.div variants={fadeUp} className="feature-item">
            <div className="feature-icon-wrapper">
              <BarChart3 size={28} />
            </div>
            <div className="feature-label">PEOPLE</div>
          </motion.div>

          <motion.div variants={fadeUp} className="feature-divider"></motion.div>

          <motion.div variants={fadeUp} className="feature-item">
            <div className="feature-icon-wrapper green">
              <Leaf size={28} />
            </div>
            <div className="feature-label">PROGRESS</div>
          </motion.div>

          <motion.div variants={fadeUp} className="feature-divider"></motion.div>

          <motion.div variants={fadeUp} className="feature-item">
            <div className="feature-icon-wrapper">
              <Users size={28} />
            </div>
            <div className="feature-label">OPPORTUNITIES</div>
          </motion.div>

          <motion.div variants={fadeUp} className="feature-divider"></motion.div>

          <motion.div variants={fadeUp} className="feature-item">
            <div className="feature-icon-wrapper">
              <Globe size={28} />
            </div>
            <div className="feature-label">A BETTER TOMORROW</div>
          </motion.div>
        </motion.div>

        {/* Footers */}
        <motion.div variants={fadeUp} className="footer-left">
          &copy; 2026 Atirath Group. All rights reserved.
        </motion.div>

        <motion.div variants={fadeUp} className="footer-right">
          TRUST DRIVES PROGRESS
        </motion.div>
      </motion.div>
    </div>
  );
}
