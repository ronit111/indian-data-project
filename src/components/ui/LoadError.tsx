/** Shown when a page's figures did not arrive, after the loader has already tried twice. */
export function LoadError() {
  return (
    <div className="load-error" role="alert">
      <p className="text-composition">These figures did not load</p>
      <p className="text-annotation">Check your connection, then try again.</p>
      <button type="button" onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
}
