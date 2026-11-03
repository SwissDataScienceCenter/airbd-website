import { Link } from "react-router";

export default function Datasets() {
  return (
    <>
      <h1>Datasets</h1>
      <p>
        Every dataset partner projects work with on AIR.BD. Each one&apos;s page says
        what is in it, who is in it, whether it is ready for your work and how
        to get access.
      </p>
      <ul>
        <li>
          <Link to="/datasets/paediatric-polysomnography">
            Paediatric polysomnography
          </Link>
        </li>
      </ul>
    </>
  );
}
