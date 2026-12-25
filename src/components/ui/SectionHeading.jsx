import { MaskReveal, Reveal } from "./Motion";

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
      {eyebrow ? (
        <Reveal y={10}>
          <span className="eyebrow">{eyebrow}</span>
        </Reveal>
      ) : null}
      <MaskReveal delay={0.05}>
        <HeadingTag className={`section-title mt-4 ${titleClassName}`.trim()}>
          {title}
        </HeadingTag>
      </MaskReveal>
      {description ? (
        <Reveal delay={0.12} y={14}>
          <p className="section-copy mt-4">{description}</p>
        </Reveal>
      ) : null}
    </div>
  );
}
