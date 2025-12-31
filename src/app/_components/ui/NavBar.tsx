import Image from "next/image";
import Link from "next/link";

export default function NavBar() {
  return (
    <>
      <nav className="flex items-center gap-14 px-6 py-6 border-b border-border">
        <Link href="/">
          <Image src="/logo.png" alt="logo" width={100} height={100} />
        </Link>
        <ul className="flex gap-5">
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href="/about">About</Link>
          </li>
          <li>
            <Link href="/contact">Contact</Link>
          </li>
        </ul>
      </nav>
    </>
  );
}
