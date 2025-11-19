import React, { useRef, useState, useEffect } from "react";
import { Button, Overlay, Tooltip } from "react-bootstrap";
import { Link } from "react-router-dom";

type Size = "sm" | "lg" | undefined;

interface Props {
  id: string;
  title: string;
  children: React.ReactNode;
  to?: string;                 
  onClick?: () => void;        
  variant?: string;
  size?: Size;
  disabled?: boolean;
  placement?: "top" | "bottom" | "left" | "right";
  className?: string;
}

const IconButtonWithOverlay: React.FC<Props> = ({
  id,
  title,
  children,
  to,
  onClick,
  variant = "outline-secondary",
  size = "sm",
  placement = "top",
  className,
  disabled = false
}) => {
  const [show, setShow] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [hoverTimer, setHoverTimer] = useState<number | null>(null);
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    setIsTouch("ontouchstart" in window || navigator.maxTouchPoints > 0);
    return () => {
      if (hoverTimer) window.clearTimeout(hoverTimer);
    };
  }, []);

  const openWithDelay = () => {
    if (hoverTimer) window.clearTimeout(hoverTimer);
    const t = window.setTimeout(() => setShow(true), 120);
    setHoverTimer(t);
  };
  const closeWithDelay = () => {
    if (hoverTimer) window.clearTimeout(hoverTimer);
    const t = window.setTimeout(() => setShow(false), 140);
    setHoverTimer(t);
  };

  const handleMouseEnter = () => { if (!isTouch) openWithDelay(); };
  const handleMouseLeave = () => { if (!isTouch) closeWithDelay(); };
  const handleTouch = (e: React.TouchEvent) => {
    e.stopPropagation();
    setShow(v => !v);
  };

  const Btn = (
    <Button
      as={to ? (Link as any) : ("button" as any)}
      to={to as any}
      onClick={to || disabled ? undefined : onClick}
      size={size}
      variant={variant}
      className={`d-flex align-items-center justify-content-center hh-icon-btn ${className ?? ""}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouch}
    >
      {children}
    </Button>
  );

  return (
    <span ref={ref} className="d-inline-flex">
      {Btn}

      <Overlay
        target={ref.current}
        show={show}
        placement={placement}
        container={typeof document !== "undefined" ? document.body : undefined}
        popperConfig={{ strategy: "fixed" }}
      >
        {(p) => (
          <Tooltip
            id={id}
            {...p}
            style={{ ...(p as any).style, pointerEvents: "none" }}
            onMouseEnter={() => !isTouch && setShow(true)}
            onMouseLeave={() => !isTouch && setShow(false)}
          >
            {title}
          </Tooltip>
        )}
      </Overlay>
    </span>
  );
};

export default IconButtonWithOverlay;