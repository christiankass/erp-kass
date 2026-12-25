import { Alert, Badge, Button, Card, Field, Input, PageHeader, Select, SplitLayout, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { getTasks, createTask, updateTaskStatus, getProjects } from "@/app/ops-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function TasksPage() {
  const tasks = await getTasks()
  const projects = await getProjects()
  const { dict } = await getDictionary()

  return (
    <div>
      <PageHeader title={dict.ops.tasksTitle} subtitle={dict.ops.tasksSubtitle} />

      <SplitLayout
        asideWidth="320px"
        aside={
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">{dict.ops.newTask}</h2>
            {projects.length === 0 ? (
              <Alert tone="warning">
                {dict.ops.warnCreateProjectFirst} <strong>{dict.ops.projectsWord}</strong> {dict.ops.warnCreateProjectSecond}
              </Alert>
            ) : (
              <form action={createTask}>
                <Field label={dict.ops.formTaskTitleRequired} htmlFor="tk-title">
                  <Input id="tk-title" type="text" name="title" placeholder={dict.ops.phTaskTitle} required />
                </Field>
                <Field label={dict.ops.formProjectRequired} htmlFor="tk-project">
                  <Select id="tk-project" name="projectId" required>
                    <option value="">{dict.ops.selectProject}</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </Select>
                </Field>
                <Button type="submit" className="w-full">{dict.ops.btnCreateTask}</Button>
              </form>
            )}
          </Card>
        }
      >
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">{dict.ops.tasksBoard} ({tasks.length})</h2>
          <Table>
            <THead>
              <tr>
                <Th>{dict.ops.tableProject}</Th>
                <Th>{dict.ops.tableTask}</Th>
                <Th>{dict.ops.tableStatus}</Th>
                <Th>{dict.ops.tableAction}</Th>
              </tr>
            </THead>
            <TBody>
              {tasks.map(task => (
                <Tr key={task.id}>
                  <Td className="text-[0.85rem] text-muted">{task.project.name}</Td>
                  <Td className="font-semibold">{task.title}</Td>
                  <Td>
                    <Badge tone={task.status === 'DONE' ? 'success' : task.status === 'IN_PROGRESS' ? 'warning' : 'neutral'} className="whitespace-nowrap">
                      {task.status === 'TODO' ? dict.ops.statusTodo : task.status === 'IN_PROGRESS' ? dict.ops.statusInProgress : dict.ops.statusDone}
                    </Badge>
                  </Td>
                  <Td>
                    <div className="flex gap-1.5">
                      {task.status === 'TODO' && (
                        <form action={async () => { "use server"; await updateTaskStatus(task.id, 'IN_PROGRESS') }}>
                          <Button type="submit" size="sm" className="bg-amber-100 text-amber-800 shadow-none hover:bg-amber-200">{dict.ops.btnStartTask}</Button>
                        </form>
                      )}
                      {task.status === 'IN_PROGRESS' && (
                        <form action={async () => { "use server"; await updateTaskStatus(task.id, 'DONE') }}>
                          <Button type="submit" variant="success-soft" size="sm">{dict.ops.btnValidateTask}</Button>
                        </form>
                      )}
                      {task.status === 'DONE' && (
                        <form action={async () => { "use server"; await updateTaskStatus(task.id, 'TODO') }}>
                          <Button type="submit" variant="secondary" size="sm">{dict.ops.btnReopenTask}</Button>
                        </form>
                      )}
                    </div>
                  </Td>
                </Tr>
              ))}
              {tasks.length === 0 && <EmptyRow colSpan={4}>{dict.ops.noTasks}</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
