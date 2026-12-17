"use client";

export default function ErrorPage({ reset }: { reset:()=>void }) {
  return <main className="status-page"><p className="eyebrow">Something went wrong</p><h1>Let us try that again.</h1><button type="button" onClick={reset}>Try again</button></main>;
}
