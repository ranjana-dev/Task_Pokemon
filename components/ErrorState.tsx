export default function ErrorState({ onRetry, message = "Something went wrong." }:{
  onRetry: ()=>void; message?: string;
}) {
  return (
    <div className="rounded-2xl border p-6 text-center">
      <p className="mb-3">{message}</p>
      <button onClick={onRetry} className="rounded-xl border px-3 py-1 text-sm">Retry</button>
    </div>
  );
}
