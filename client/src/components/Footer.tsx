export default function Footer({ wide = false }: { wide?: boolean }) {
  return (
    <footer className="mt-24 border-t border-rule">
      <div
        className={`mx-auto flex flex-col gap-3 px-6 py-10 text-base text-muted sm:flex-row sm:items-baseline sm:justify-between ${
          wide ? "max-w-6xl md:px-10" : "max-w-6xl"
        }`}
      >
        <span className="font-semibold text-ink">Blog Management</span>
        <span>Read freely. Register to write.</span>
      </div>
    </footer>
  );
}
