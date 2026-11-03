import { NavLink } from "react-router";

export default function Header() {
  const links = [
    { to: "/", label: "Home" },
    { to: "/what-is-airbd", label: "What is AIR.BD?" },
    { to: "/datasets", label: "Datasets" },
  ];

  return (
    <header className="page-header">
      {links.map((link, index) => (
        <span key={link.to}>
          <NavLink
            className={({ isActive, isPending }) =>
              isActive ? "active" : isPending ? "pending" : ""
            }
            to={link.to}
          >
            {link.label}
          </NavLink>
          {index < links.length - 1 && " | "}
        </span>
      ))}
    </header>
  );
}
