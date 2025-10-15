export default function InsightsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Insights</h1>
        <p className="text-muted-foreground">
          Explore tendências, previsões e análises automatizadas para apoiar suas decisões.
        </p>
      </div>
      <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
        <p className="text-sm text-muted-foreground">Nenhum insight disponível no momento.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Configure fontes de dados para começar a receber recomendações personalizadas.
        </p>
      </div>
    </div>
  )
}
