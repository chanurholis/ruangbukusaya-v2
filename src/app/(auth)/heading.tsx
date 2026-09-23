export function AuthHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-7">
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      {children && <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{children}</p>}
    </header>
  );
}
