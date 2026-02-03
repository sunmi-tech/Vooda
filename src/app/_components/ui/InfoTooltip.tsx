"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Info } from "lucide-react";

export type InfoTooltipProps = {
  content: React.ReactNode;
  title?: string;
  className?: string;
  contentClassName?: string;
};

export function InfoTooltip({
  content,
  title,
  className = "",
  contentClassName = "w-[240px]",
}: InfoTooltipProps) {
  const [open, setOpen] = React.useState(false);
  const [position, setPosition] = React.useState({ top: 0, left: 0 });
  const triggerRef = React.useRef<HTMLDivElement>(null);

  const show = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      setPosition({
        left: rect.left + rect.width / 2,
        top: rect.top - 8,
      });
    }
    setOpen(true);
  };

  const tooltipContent = (
    <div
      className={[
        "bg-slate-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg",
        contentClassName,
      ].join(" ")}
      style={{
        position: "fixed",
        left: position.left,
        top: position.top,
        transform: "translate(-50%, -100%)",
        zIndex: 99999,
      }}
    >
      {title && (
        <div className="mb-1 font-semibold text-white">{title}</div>
      )}
      <div className="text-slate-300 leading-relaxed">{content}</div>
      <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1">
        <div className="border-4 border-transparent border-t-slate-900" />
      </div>
    </div>
  );

  return (
    <>
      <div
        ref={triggerRef}
        className={`inline-flex ${className}`}
        onMouseEnter={show}
        onMouseLeave={() => setOpen(false)}
      >
        <Info
          className="h-3.5 w-3.5 text-foreground/50 cursor-help"
          aria-hidden
        />
      </div>
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="tooltip"
            onMouseEnter={show}
            onMouseLeave={() => setOpen(false)}
          >
            {tooltipContent}
          </div>,
          document.body
        )}
    </>
  );
}

export default InfoTooltip;
