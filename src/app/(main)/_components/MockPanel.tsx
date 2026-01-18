export default function MockPanel({ children }: { children: React.ReactNode }) {
    return (
      <div className="rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-black/5">
        {children}
      </div>
    );
  }