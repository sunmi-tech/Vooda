export default function HoverSwapText({ text }: { text: string }) {
    return (
      <span className="relative inline-block h-[20px] overflow-hidden">
        <span className="block transition-transform duration-400 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:-translate-y-[20px] group-focus-within:-translate-y-[20px]">
          <span className="block text-foreground">{text}</span>
          <span className="block text-foreground">{text}</span>
        </span>
      </span>
    );
  }