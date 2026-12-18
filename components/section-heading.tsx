type SectionHeadingProps = { level: 1 | 2; title: string; description: string };

export function SectionHeading({ level, title, description }: SectionHeadingProps) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div>
      <Heading className="text-base font-medium tracking-tight sm:text-lg">{title}</Heading>
      {/* Phones skip the description: the cards' own titles say enough there. */}
      <p className="hidden text-sm text-neutral-600 sm:block">{description}</p>
    </div>
  );
}
