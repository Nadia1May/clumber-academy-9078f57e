type InteractiveLabFrameProps = {
  title: string;
  html: string;
  className?: string;
  loading?: "eager" | "lazy";
};

export function InteractiveLabFrame({ title, html, className = "", loading = "lazy" }: InteractiveLabFrameProps) {
  return (
    <iframe
      title={title}
      srcDoc={html}
      loading={loading}
      sandbox="allow-scripts allow-forms"
      referrerPolicy="no-referrer"
      className={`block w-full rounded-2xl border-2 border-primary/15 bg-card shadow-sm ${className}`}
    />
  );
}
