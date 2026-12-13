import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="font-serif text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 font-serif text-2xl font-bold text-stone-900">
        Page not found
      </h1>
      <p className="mt-2 text-stone-600">
        The wedding venue or page you are looking for does not exist.
      </p>
      <div className="mt-8 flex justify-center">
        <Button as={Link} to="/">
          Back to home
        </Button>
      </div>
    </Container>
  );
}
