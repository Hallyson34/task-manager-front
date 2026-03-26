interface SectionTitleProps {
  title: string;
  highlight: string;
  subtitle?: string;
  highlightFirst?: boolean;
}

export default function SectionTitle({
  title,
  highlight,
  subtitle,
  highlightFirst = false,
}: SectionTitleProps) {
  return (
    <div className="text-center mb-16">
      <h2 className="text-4xl md:text-5xl font-bold mb-4">
        {highlightFirst ? (
          <>
            <span className="text-green-500">{highlight}</span> {title}
          </>
        ) : (
          <>
            {title} <span className="text-green-500">{highlight}</span>
          </>
        )}
      </h2>
      {subtitle && <p className="text-xl text-gray-400">{subtitle}</p>}
    </div>
  );
}
