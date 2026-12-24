import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

export default function ScrollButton({ isMenuOpen = false }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [showTop, setShowTop] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowTop(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsFooterVisible(entry.isIntersecting);
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const handleClick = () => {
    if (showTop) {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "instant" : "smooth",
      });
    } else {
      window.scrollTo({
        top: window.innerHeight,
        behavior: prefersReducedMotion ? "instant" : "smooth",
      });
    }
  };
  if (isMenuOpen || isFooterVisible) return null;

  return (
    <>
      <style>
        {`
          .scroll-btn {
            position: fixed;
            right: 24px;
            bottom: 24px;
            width: 56px;
            height: 56px;
            border: none;
            border-radius: 50%;
            background: var(--color-brand-navy-hover);
            color: white;
            cursor: pointer;
            z-index: 40;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 8px 25px rgba(10, 35, 66, 0.30);
            transition: all 0.3s ease;
          }

          .scroll-btn:hover {
            transform: translateY(-3px);
          }

          .down-mode {
            animation: bounceDown 1.8s infinite;
          }

          @keyframes bounceDown {
            0%,20%,50%,80%,100% {
              transform: translateY(0);
            }
            40% {
              transform: translateY(8px);
            }
            60% {
              transform: translateY(4px);
            }
          }

          .pulse::before {
            content: "";
            position: absolute;
            inset: -6px;
            border-radius: 50%;
            border: 2px solid rgba(13,79,159,0.3);
            animation: pulse 2s infinite;
          }

          @keyframes pulse {
            from {
              transform: scale(1);
              opacity: 1;
            }
            to {
              transform: scale(1.4);
              opacity: 0;
            }
          }

          @media (max-width: 768px) {
            .scroll-btn {
              width: 50px;
              height: 50px;
              right: 16px;
              bottom: 16px;
            }
          }
        `}
      </style>

      <button
        className={`scroll-btn pulse ${showTop ? "" : "down-mode"}`}
        onClick={handleClick}
        aria-label={showTop ? "Scroll to top" : "Scroll down"}
      >
        {showTop ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
      </button>
    </>
  );
}