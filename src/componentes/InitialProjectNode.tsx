import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { NodeProps, Position } from "reactflow";
import { BaseNode, BaseNodeContent, BaseNodeFooter, BaseNodeHeader, BaseNodeHeaderTitle } from "@/componentes/ui/base-node";
import { Handle } from "reactflow";
import { Button } from "@/componentes/ui/ui/button";
import { Input } from "@/componentes/ui/ui/input";
import { Label } from "@/componentes/ui/ui/label";
import { Pencil, X } from "lucide-react";

type InitialProjectNodeData = {
  name: string;
  businessType: string;
  startDate: string;
  onAddFinancialNode?: () => void;
  onUpdateProject?: (details: { name: string; businessType: string; startDate: string }) => void;
};

export default function InitialProjectNode({ data }: NodeProps<InitialProjectNodeData>) {
  const { name, businessType, startDate, onAddFinancialNode, onUpdateProject } = data;
  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState(() => ({
    name,
    businessType,
    startDate: normalizeDateInput(startDate),
  }));

  useEffect(() => {
    setFormState({
      name,
      businessType,
      startDate: normalizeDateInput(startDate),
    });
  }, [name, businessType, startDate]);

  const handleChange = (field: keyof typeof formState) => (event: ChangeEvent<HTMLInputElement>) => {
    setFormState((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleCancel = () => {
    setFormState({
      name,
      businessType,
      startDate: normalizeDateInput(startDate),
    });
    setIsEditing(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!onUpdateProject) {
      setIsEditing(false);
      return;
    }

    const nextName = formState.name.trim() || name;
    const nextBusinessType = formState.businessType.trim() || businessType;
    const nextStartDate = formState.startDate || normalizeDateInput(startDate);

    onUpdateProject({
      name: nextName,
      businessType: nextBusinessType,
      startDate: nextStartDate,
    });

    setIsEditing(false);
  };

  return (
    <BaseNode className="w-72">
      <Handle
        id="initial-input"
        type="source"
        position={Position.Right}
        className="h-3 w-3 rounded-full border border-primary bg-primary"
      />
      <BaseNodeHeader className="items-start justify-between">
        <BaseNodeHeaderTitle>{name}</BaseNodeHeaderTitle>
        {onUpdateProject ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            onClick={() => setIsEditing((prev) => !prev)}
            aria-label={isEditing ? "Fechar edição" : "Editar informações do projeto"}
          >
            {isEditing ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
          </Button>
        ) : null}
      </BaseNodeHeader>
      <BaseNodeContent className="gap-y-3 text-sm">
        {isEditing && onUpdateProject ? (
          <form className="space-y-3" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="project-name" className="text-xs uppercase tracking-wide text-muted-foreground">
                Nome do projeto
              </Label>
              <Input
                id="project-name"
                value={formState.name}
                onChange={handleChange("name")}
                placeholder="Ex.: Lançamento do produto"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-business" className="text-xs uppercase tracking-wide text-muted-foreground">
                Tipo de negócio
              </Label>
              <Input
                id="project-business"
                value={formState.businessType}
                onChange={handleChange("businessType")}
                placeholder="Ex.: Tecnologia"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-start" className="text-xs uppercase tracking-wide text-muted-foreground">
                Data de início
              </Label>
              <Input id="project-start" type="date" value={formState.startDate} onChange={handleChange("startDate")} />
            </div>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="secondary" className="flex-1" onClick={handleCancel}>
                Cancelar
              </Button>
              <Button type="submit" size="sm" className="flex-1">
                Salvar alterações
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium uppercase text-muted-foreground">Projeto</span>
              <span className="font-semibold text-foreground">{name}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">Data de início</span>
              <span className="text-sm font-medium text-foreground">{formatDateLabel(startDate)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">Tipo de negócio</span>
              <span className="text-sm text-muted-foreground">{businessType}</span>
            </div>
          </div>
        )}
      </BaseNodeContent>
      <BaseNodeFooter className="items-start">
        <Button
          size="sm"
          className="w-full"
          onClick={onAddFinancialNode}
          disabled={!onAddFinancialNode || isEditing}
        >
          Adicionar node financeiro
        </Button>
      </BaseNodeFooter>
    </BaseNode>
  );
}

function normalizeDateInput(value: string) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

function formatDateLabel(value: string) {
  if (!value) return "Sem data";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(parsed);
}
