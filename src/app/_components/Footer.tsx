import Link from "next/link";

export default function Footer() {
  return (
    <>
      <div className="">
        <footer className="flex items-center justify-between px-6 py-6 border-t border-border bg-gray-background text-muted text-xs">
          <p>Copyright 2025 Vooda. All rights reserved.</p>
          <ul className="flex gap-6">
            <li>
              <Link href="/terms">이용약관</Link>
            </li>
            <li className="font-bold">
              <Link href="/privacy">개인정보처리방침</Link>
            </li>
          </ul>
        </footer>
      </div>
    </>
  );
}
