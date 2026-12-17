export default function PageHeading({ eyebrow, title, description, id }) {
  return (
    <header className="page-title">
      {eyebrow && <p>{eyebrow}</p>}
      <h1 id={id}>{title}</h1>
      {description && <p>{description}</p>}
    </header>
  );
}
