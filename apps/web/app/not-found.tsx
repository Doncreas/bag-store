import Link from "next/link";

export default function NotFound() {
  return <main className="status-page"><p className="eyebrow">404</p><h1>This page slipped away</h1><Link href="/">Return home</Link></main>;
}
