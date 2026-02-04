import VerticalDivider from "@/app/_components/ui/VerticalDivider";

type DesignLayoutProps = {
  children: React.ReactNode;
};

export default function DesignLayout({ children }: DesignLayoutProps) {
  return (
    <div className="relative w-full min-h-screen bg-white">
      <div className="hidden md:block">
        <VerticalDivider />
      </div>
      {children}
    </div>
  );
}
