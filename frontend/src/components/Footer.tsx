import { Link } from "react-router";
import { Container } from "@/components/Container";

export default function Footer() {
  return (
    <footer className="bg-(--color-bg-chrome)">
      <Container>
        <p>
          <small>
            &copy; 2026 <Link to="/privacy">Privacy notice</Link>
          </small>
        </p>
      </Container>
    </footer>
  );
}
