export default function RelatoriosPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Relatórios</h1>
        <p className="text-muted-foreground">
          Acompanhe relatórios detalhados gerados automaticamente pela plataforma.
        </p>
      </div>
      <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
        <p className="text-sm text-muted-foreground">Você ainda não possui relatórios gerados.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Importe dados ou configure integrações para montar relatórios personalizados.
        </p>
      </div>
    </div>
  )
}
