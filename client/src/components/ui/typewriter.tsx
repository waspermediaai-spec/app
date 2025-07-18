import { useState, useEffect } from "react";

interface TypewriterProps {
  words: string[];
  className?: string;
  speed?: number;
  deleteSpeed?: number;
  delay?: number;
  mobileSpeed?: number;
  mobileDeleteSpeed?: number;
  mobileDelay?: number;
}

export default function Typewriter({ 
  words, 
  className = "", 
  speed = 100, 
  deleteSpeed = 50, 
  delay = 2000,
  mobileSpeed = 80,
  mobileDeleteSpeed = 40,
  mobileDelay = 1500
}: TypewriterProps) {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const currentSpeed = isMobile ? mobileSpeed : speed;
  const currentDeleteSpeed = isMobile ? mobileDeleteSpeed : deleteSpeed;
  const currentDelay = isMobile ? mobileDelay : delay;

  useEffect(() => {
    if (isWaiting) {
      const timeout = setTimeout(() => {
        setIsWaiting(false);
        setIsDeleting(true);
      }, currentDelay);
      return () => clearTimeout(timeout);
    }

    const currentWord = words[currentWordIndex];
    
    if (isDeleting) {
      if (currentText.length > 0) {
        const timeout = setTimeout(() => {
          setCurrentText(currentText.slice(0, -1));
        }, currentDeleteSpeed);
        return () => clearTimeout(timeout);
      } else {
        setIsDeleting(false);
        setCurrentWordIndex((prev) => (prev + 1) % words.length);
      }
    } else {
      if (currentText.length < currentWord.length) {
        const timeout = setTimeout(() => {
          setCurrentText(currentWord.slice(0, currentText.length + 1));
        }, currentSpeed);
        return () => clearTimeout(timeout);
      } else {
        setIsWaiting(true);
      }
    }
  }, [currentText, isDeleting, isWaiting, currentWordIndex, words, currentSpeed, currentDeleteSpeed, currentDelay]);

  return (
    <span className={className}>
      {currentText}
      <span className="animate-pulse text-wasper-gold">|</span>
    </span>
  );
}