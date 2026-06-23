const stats = [
  { value: "5.000+", label: "Client aktif" },
  { value: "200+", label: "Costumer mitra" },
  { value: "1.200+", label: "Proyek diposting" },
  { value: "92%", label: "Tingkat diterima" },
];

export function Stats() {
  return (
    <section className="border-y border-border bg-card/50">
      <div className="container mx-auto grid grid-cols-2 gap-8 px-4 py-12 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <div className="text-3xl font-bold tracking-tight md:text-4xl">{s.value}</div>
            <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
