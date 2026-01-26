import LinksSidebar from "../_components/LinksSidebar";
import InstagramConnectRequired from "./_components/InstagramConnectRequired";

export default function InstagramPage() {
  return (
    <div className="relative flex min-h-screen">
      <LinksSidebar />
      <div className="flex-1">
        <InstagramConnectRequired />
      </div>
    </div>
  );
}
