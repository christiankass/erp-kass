import { Badge, Button, Card, Field, Input, PageHeader, SplitLayout, Table, Textarea, THead, TBody, Tr, Th, Td, EmptyRow, type BadgeTone } from "@/components/ui"
import { getProjects, createProject, updateProjectStatus, deleteProject } from "@/app/ops-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function ProjectsPage() {
  const projects = await getProjects()
  const { dict } = await getDictionary()

  const statusMap: Record<string, { label: string; tone: BadgeTone }> = {
    PLANNING:  { label: dict.ops.statusPlanning,  tone: 'info' },
    ACTIVE:    { label: dict.ops.statusActive,    tone: 'success' },
    COMPLETED: { label: dict.ops.statusCompleted, tone: 'neutral' },
  }

  return (
    <div>
      <PageHeader title={dict.ops.projectsTitle} subtitle={dict.ops.projectsSubtitle} />

      <SplitLayout
        asideWidth="320px"
        aside={
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">{dict.ops.newProject}</h2>
            <form action={createProject}>
              <Field label={dict.ops.formName} htmlFor="pj-name">
                <Input id="pj-name" type="text" name="name" placeholder={dict.ops.namePlaceholder} required />
              </Field>
              <Field label={dict.ops.formDesc} htmlFor="pj-desc">
                <Textarea id="pj-desc" name="description" rows={3} placeholder={dict.ops.descPlaceholder} className="resize-y" />
              </Field>
              <Button type="submit" className="w-full">{dict.ops.btnSubmit}</Button>
            </form>
          </Card>
        }
      >
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">{dict.ops.projectsCount} ({projects.length})</h2>
          <Table>
            <THead>
              <tr>
                <Th>{dict.ops.tableName}</Th>
                <Th>{dict.ops.tableStatus}</Th>
                <Th>{dict.ops.tableTasks}</Th>
                <Th>{dict.ops.tableActions}</Th>
              </tr>
            </THead>
            <TBody>
              {projects.map(p => {
                const s = statusMap[p.status] || { label: p.status, tone: 'neutral' as const }
                return (
                  <Tr key={p.id}>
                    <Td>
                      <div className="font-semibold">{p.name}</div>
                      {p.description && <div className="mt-0.5 text-[0.8rem] text-muted">{p.description}</div>}
                    </Td>
                    <Td><Badge tone={s.tone}>{s.label}</Badge></Td>
                    <Td><Badge tone="info" className="whitespace-nowrap">{p.tasks?.length || 0} {dict.ops.tasksCount}</Badge></Td>
                    <Td>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {p.status === 'PLANNING' && (
                          <form action={async () => { "use server"; await updateProjectStatus(p.id, 'ACTIVE') }}>
                            <Button type="submit" variant="success-soft" size="sm">{dict.ops.btnStart}</Button>
                          </form>
                        )}
                        {p.status === 'ACTIVE' && (
                          <form action={async () => { "use server"; await updateProjectStatus(p.id, 'COMPLETED') }}>
                            <Button type="submit" variant="secondary" size="sm">{dict.ops.btnClose}</Button>
                          </form>
                        )}
                        <form action={async () => { "use server"; await deleteProject(p.id) }}>
                          <Button type="submit" variant="danger-ghost" size="sm">{dict.ops.btnDelete}</Button>
                        </form>
                      </div>
                    </Td>
                  </Tr>
                )
              })}
              {projects.length === 0 && <EmptyRow colSpan={4}>{dict.ops.noProjects}</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
