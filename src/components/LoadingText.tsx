export function LoadingText({ text = "Loading" }: { text?: string }) {
  return (
    <span aria-live="polite" aria-atomic="true">
      {text}
      <span className="inline-block w-6 text-center">…</span>
    </span>
  );
}
