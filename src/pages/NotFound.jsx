import { Link } from "react-router-dom";
export default function NotFound() {
  return (
    <div className="auth-wrap">
      <div className="center">
        <h1 className="nf">404</h1>
        <h2>Page not found</h2>
        <p className="muted" style={{ margin: "8px 0 22px" }}>The page you are looking for doesn't exist.</p>
        <Link to="/" className="btn">Back to home</Link>
      </div>
    </div>
  );
}
