'use client'

import { useState, useCallback, useMemo } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  type Connection,
} from 'reactflow'
import 'reactflow/dist/style.css'
import {
  Plus,
  MoreVertical,
  Trash2,
  RefreshCcw,
  FolderCode,
  ChevronDown,
  ArrowUpRight,
  X,
  Link as LinkIcon,
  Hash,
  Star,
  Bell,
  ArrowRight,
  CalendarIcon,
  Maximize2,
  Minimize2,
} from 'lucide-react'
import { Button } from '@/componentes/ui/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
} from '@/componentes/ui/ui/card'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/componentes/ui/ui/popover'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/componentes/ui/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/componentes/ui/ui/dropdown-menu'
import { Input } from '@/componentes/ui/ui/input'
import { Label } from '@/componentes/ui/ui/label'
import { cn } from '@/lib/utils'
import { Calendar } from '@/componentes/ui/ui/calendar'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import InitialProjectNode from '@/componentes/InitialProjectNode'

// Tipos declarados no próprio arquivo - seguindo as regras
type TimelineItem = {
  id: string
  title: string
  description: string
  date: string
}

type Project = {
  id: string
  workflow: string
  task: string
  subtask: string
  dueDate: string
  timeline: TimelineItem[]
}

type ProjectFormData = {
  workflow: string
  task: string
  subtask: string
  dueDate: Date | undefined
}

export default function ProjetosPage() {
  // Estado no arquivo - seguindo as regras
  const [projects, setProjects] = useState<Project[]>([])
  
  // Memoizar nodeTypes para evitar warning do ReactFlow
  const nodeTypes = useMemo(() => ({
    initialProject: InitialProjectNode,
  }), [])
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false)
  const [isCanvasOpen, setIsCanvasOpen] = useState(false)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [isUpdateCalendarOpen, setIsUpdateCalendarOpen] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [formData, setFormData] = useState<ProjectFormData>({
    workflow: '',
    task: '',
    subtask: '',
    dueDate: undefined,
  })

  // ReactFlow state
  const [nodes, setNodes] = useState<Node[]>([
    {
      id: '1',
      type: 'initialProject',
      position: { x: 250, y: 100 },
      data: {
        name: 'Projeto Inicial',
        businessType: 'Tecnologia',
        startDate: new Date().toISOString().slice(0, 10),
      },
    },
  ])
  const [edges, setEdges] = useState<Edge[]>([])

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  )
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  )
  const onConnect = useCallback(
    (connection: Connection) => setEdges((eds) => addEdge(connection, eds)),
    []
  )

  // Funções utilitárias no arquivo - seguindo as regras
  const resetForm = () => {
    setFormData({
      workflow: '',
      task: '',
      subtask: '',
      dueDate: undefined,
    })
  }

  const handleCreateProject = () => {
    if (!formData.workflow.trim()) return

    const formattedDate = formData.dueDate 
      ? format(formData.dueDate, 'dd/MM/yyyy', { locale: ptBR })
      : new Date().toLocaleDateString('pt-BR')

    const newProject: Project = {
      id: Date.now().toString(),
      workflow: formData.workflow,
      task: formData.task,
      subtask: formData.subtask,
      dueDate: formattedDate,
      timeline: [
        {
          id: '1',
          title: formData.workflow,
          description: `Fluxo: ${formData.workflow}`,
          date: formattedDate,
        },
        {
          id: '2',
          title: formData.task,
          description: `Tarefa: ${formData.task}`,
          date: formattedDate,
        },
        {
          id: '3',
          title: formData.subtask,
          description: `Subtarefa: ${formData.subtask}`,
          date: formattedDate,
        },
      ],
    }

    setProjects([...projects, newProject])
    resetForm()
    setIsCreateDialogOpen(false)
  }

  const handleUpdateProject = () => {
    if (!editingProject || !formData.workflow.trim()) return

    const formattedDate = formData.dueDate 
      ? format(formData.dueDate, 'dd/MM/yyyy', { locale: ptBR })
      : new Date().toLocaleDateString('pt-BR')

    setProjects(
      projects.map((p) =>
        p.id === editingProject.id
          ? {
              ...p,
              workflow: formData.workflow,
              task: formData.task,
              subtask: formData.subtask,
              dueDate: formattedDate,
              timeline: [
                {
                  id: '1',
                  title: formData.workflow,
                  description: `Fluxo: ${formData.workflow}`,
                  date: formattedDate,
                },
                {
                  id: '2',
                  title: formData.task,
                  description: `Tarefa: ${formData.task}`,
                  date: formattedDate,
                },
                {
                  id: '3',
                  title: formData.subtask,
                  description: `Subtarefa: ${formData.subtask}`,
                  date: formattedDate,
                },
              ],
            }
          : p
      )
    )
    setEditingProject(null)
    resetForm()
    setIsUpdateDialogOpen(false)
  }

  const handleDeleteProject = (id: string) => {
    setProjects(projects.filter((p) => p.id !== id))
  }

  const handleOpenCanvas = (project: Project) => {
    setSelectedProject(project)
    setIsCanvasOpen(true)
  }

  const handleOpenCreateDialog = () => {
    resetForm()
    setIsCreateDialogOpen(true)
  }

  const handleOpenUpdateDialog = (project: Project) => {
    setEditingProject(project)
    // Converter string de data para Date object
    const dateParts = project.dueDate.split('/')
    const dateObj = dateParts.length === 3 
      ? new Date(parseInt(dateParts[2]), parseInt(dateParts[1]) - 1, parseInt(dateParts[0]))
      : undefined
    
    setFormData({
      workflow: project.workflow,
      task: project.task,
      subtask: project.subtask,
      dueDate: dateObj,
    })
    setIsUpdateDialogOpen(true)
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      {/* Botão só aparece quando há projetos */}
      {projects.length > 0 && (
        <div className="flex justify-end">
          <Button onClick={handleOpenCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Projeto
          </Button>
        </div>
      )}

      {/* Empty State - Centralizado */}
      {projects.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <Card className="w-full max-w-md border-dashed">
            <CardContent className="flex flex-col items-center justify-center p-12 text-center">
              <div className="mb-4 rounded-full bg-muted p-4">
                <FolderCode className="h-10 w-10 text-muted-foreground" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">No Projects Yet</h3>
              <p className="mb-6 text-sm text-muted-foreground">
                You haven't created any projects yet. Get started by creating your first project.
              </p>
              <div className="flex gap-3">
                <Button onClick={handleOpenCreateDialog} className="bg-primary text-primary-foreground hover:bg-primary/90">Create Project</Button>
                <Button variant="outline">Import Project</Button>
              </div>
              <Button variant="link" className="mt-4 gap-1">
                Learn More
                <ArrowUpRight className="h-3 w-3" />
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : (
        /* Grid de Cards */
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id} className="relative flex flex-col">
              {/* Header do Card */}
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  {/* Nome do Projeto à Esquerda */}
                  <h3 className="text-base font-semibold">{project.workflow}</h3>

                  {/* Popover à Direita - Ícones Horizontais - Abre para CIMA */}
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-1" align="end" side="top">
                      {/* Ícones Horizontais */}
                      <div className="flex items-center gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={handleOpenCreateDialog}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleOpenUpdateDialog(project)}
                        >
                          <RefreshCcw className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleDeleteProject(project.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        
                        {/* Submenu Dropdown */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <ChevronDown className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" sideOffset={5}>
                            <DropdownMenuItem>
                              <LinkIcon className="mr-2 h-4 w-4" />
                              Copiar link
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Hash className="mr-2 h-4 w-4" />
                              Copiar ID
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Plus className="mr-2 h-4 w-4" />
                              Adicionar à
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Star className="mr-2 h-4 w-4" />
                              Favoritos
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Bell className="mr-2 h-4 w-4" />
                              Lembrar-me
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </CardHeader>

              {/* Timeline no Centro - COM DADOS DO FORMULÁRIO */}
              <CardContent className="flex-1 px-6 py-4">
                <div className="space-y-4">
                  {project.timeline.map((item, index) => (
                    <div key={item.id} className="flex gap-3">
                      {/* Indicador e Linha */}
                      <div className="flex flex-col items-center">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-background">
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                        {index < project.timeline.length - 1 && (
                          <div className="w-px h-12 bg-border mt-1" />
                        )}
                      </div>

                      {/* Conteúdo */}
                      <div className="flex-1 pb-2">
                        <h4 className="font-semibold text-sm mb-0.5">{item.title}</h4>
                        <p className="text-xs text-muted-foreground mb-1">{item.date}</p>
                        {item.description && (
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>

              {/* Botão Abrir Projeto */}
              <div className="p-4 border-t">
                <Button
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => handleOpenCanvas(project)}
                >
                  Abrir Projeto
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog de CRIAR - VAZIO */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Criar Novo Projeto</DialogTitle>
            <DialogDescription>
              Preencha as informações do projeto abaixo
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="workflow">Fluxo do Projeto</Label>
              <Input
                id="workflow"
                placeholder="Ex: Desenvolvimento"
                value={formData.workflow}
                onChange={(e) =>
                  setFormData({ ...formData, workflow: e.target.value })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="task">Tarefa</Label>
              <Input
                id="task"
                placeholder="Nome da tarefa"
                value={formData.task}
                onChange={(e) =>
                  setFormData({ ...formData, task: e.target.value })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="subtask">Subtarefa</Label>
              <Input
                id="subtask"
                placeholder="Nome da subtarefa"
                value={formData.subtask}
                onChange={(e) =>
                  setFormData({ ...formData, subtask: e.target.value })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Data de Entrega</Label>
              <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.dueDate ? (
                      format(formData.dueDate, 'PPP', { locale: ptBR })
                    ) : (
                      <span>Selecione uma data</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.dueDate}
                    onSelect={(date) => {
                      setFormData({ ...formData, dueDate: date })
                      setIsCalendarOpen(false)
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                resetForm()
                setIsCreateDialogOpen(false)
              }}
            >
              Cancelar
            </Button>
            <Button onClick={handleCreateProject} className="bg-primary text-primary-foreground hover:bg-primary/90">Criar Projeto</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de ATUALIZAR - COM DADOS PRESET */}
      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Atualizar Projeto</DialogTitle>
            <DialogDescription>
              Edite as informações do projeto
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-workflow">Fluxo do Projeto</Label>
              <Input
                id="edit-workflow"
                value={formData.workflow}
                onChange={(e) =>
                  setFormData({ ...formData, workflow: e.target.value })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-task">Tarefa</Label>
              <Input
                id="edit-task"
                value={formData.task}
                onChange={(e) =>
                  setFormData({ ...formData, task: e.target.value })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-subtask">Subtarefa</Label>
              <Input
                id="edit-subtask"
                value={formData.subtask}
                onChange={(e) =>
                  setFormData({ ...formData, subtask: e.target.value })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Data de Entrega</Label>
              <Popover open={isUpdateCalendarOpen} onOpenChange={setIsUpdateCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.dueDate ? (
                      format(formData.dueDate, 'PPP', { locale: ptBR })
                    ) : (
                      <span>Selecione uma data</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.dueDate}
                    onSelect={(date) => {
                      setFormData({ ...formData, dueDate: date })
                      setIsUpdateCalendarOpen(false)
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setEditingProject(null)
                resetForm()
                setIsUpdateDialogOpen(false)
              }}
            >
              Cancelar
            </Button>
            <Button onClick={handleUpdateProject} className="bg-primary text-primary-foreground hover:bg-primary/90">Salvar Alterações</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog do Canvas - Responsivo */}
      <Dialog open={isCanvasOpen} onOpenChange={setIsCanvasOpen}>
        <DialogContent className={cn(
          "p-0 gap-0",
          isFullscreen 
            ? "max-w-full h-screen w-screen" 
            : "max-w-7xl h-[90vh] md:h-[80vh]"
        )} aria-describedby="canvas-description">
          <DialogTitle className="sr-only">Canvas do Projeto</DialogTitle>
          <DialogDescription id="canvas-description" className="sr-only">
            Visualização e edição do canvas do projeto com ReactFlow
          </DialogDescription>
          
          {/* Header Mínimo - Botões de controle */}
          <div className="absolute top-3 right-3 z-50 flex gap-2">
            {/* Botão Fullscreen - Apenas Desktop */}
            <Button 
              variant="secondary" 
              size="icon" 
              className="h-9 w-9 rounded-full shadow-lg hover:scale-105 transition-transform hidden md:flex"
              onClick={() => setIsFullscreen(!isFullscreen)}
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </Button>
            
            {/* Botão Fechar */}
            <DialogClose asChild>
              <Button variant="secondary" size="icon" className="h-9 w-9 rounded-full shadow-lg hover:scale-105 transition-transform">
                <X className="h-4 w-4" />
              </Button>
            </DialogClose>
          </div>
          
          {/* Canvas ReactFlow */}
          <div className="flex-1 w-full h-full touch-pan-x touch-pan-y">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              fitView
              panOnScroll
              panOnDrag
              zoomOnScroll
              zoomOnPinch
              preventScrolling={false}
            >
              <Background />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
