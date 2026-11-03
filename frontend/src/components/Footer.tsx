import { Link } from "react-router";

export default function Footer() {
  return (
    <footer className="page-footer">
      <p>
        <small>
          &copy; 2026 <Link to="/privacy">Privacy notice</Link>
        </small>
      </p>
    </footer>
  );
}
