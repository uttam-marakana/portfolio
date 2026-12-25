export default function SectionHeading({
  eyebrow,
  title,
  description,
  as = "h2",
  className = "",
  titleClassName = "",
}) {
  const HeadingTag = as;

  return (
    <div className={`max-w-3xl ${className}`.trim()}>
      {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
      <HeadingTag className={`section-title mt-4 ${titleClassName}`.trim()}>
        {title}
      </HeadingTag>
      {description ? (
        <p className="section-copy mt-4">{description}</p>
      ) : null}
    </div>
  );
}
