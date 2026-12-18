// Loading / error placeholder for data-backed views.
export default function State({ loading, error, reload }) {
  return <div className="container empty">{loading ? <p>Loading…</p> : <><p className="err" role="alert">{error}</p>{reload && <button className="btn btn-outline" onClick={reload}>Try again</button>}</>}</div>;
}
