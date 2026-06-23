const partners = ["Tokopedia", "Gojek", "Bukalapak", "Traveloka", "Ruangguru", "Kopi Kenangan", "Blibli", "Dana"];

export function Partners() {
  return (
    <section className="border-y border-border bg-card/40 py-12">
      <div className="container mx-auto px-4">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">Dipercaya oleh costumer Indonesia terkemuka</p>
        <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4 lg:grid-cols-8">
          {partners.map((p) => (
            <div key={p} className="text-center text-lg font-bold tracking-tight text-muted-foreground/70 transition-colors hover:text-foreground">
              {p}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
