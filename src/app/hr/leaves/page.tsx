import { Badge, Button, Card, Field, FieldGrid, Input, PageHeader, Select, SplitLayout, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { getLeaveRequests, createLeaveRequest, updateLeaveRequestStatus, getEmployees } from "@/app/hr-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function LeaveRequestsPage() {
  const leaves = await getLeaveRequests()
  const employees = await getEmployees()
  const { dict } = await getDictionary()
  
  const typeLabels: Record<string, string> = {
    PAID: dict.hr.paidLeave, SICK: dict.hr.sickLeave, UNPAID: dict.hr.unpaidLeave
  }

  return (
    <div>
      <PageHeader title={dict.hr.leavesTitle} subtitle={dict.hr.leavesSubtitle} />

      <SplitLayout
        asideWidth="360px"
        aside={
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">{dict.hr.newRequest}</h2>
            {employees.length === 0 ? (
              <p className="text-[0.9rem] text-muted">{dict.hr.noEmployeesFound}</p>
            ) : (
              <form action={createLeaveRequest}>
                <Field label={dict.hr.employeeRequired} htmlFor="lv-emp">
                  <Select id="lv-emp" name="employeeId" required>
                    <option value="">{dict.hr.selectEmployee}</option>
                    {employees.map(e => (
                      <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>
                    ))}
                  </Select>
                </Field>
                <Field label={dict.hr.leaveType} htmlFor="lv-type">
                  <Select id="lv-type" name="type" required>
                    <option value="PAID">{dict.hr.paidLeave}</option>
                    <option value="SICK">{dict.hr.sickLeave}</option>
                    <option value="UNPAID">{dict.hr.unpaidLeave}</option>
                  </Select>
                </Field>
                <FieldGrid className="gap-x-3">
                  <Field label={dict.hr.startDate} htmlFor="lv-start">
                    <Input id="lv-start" type="date" name="startDate" required />
                  </Field>
                  <Field label={dict.hr.endDate} htmlFor="lv-end">
                    <Input id="lv-end" type="date" name="endDate" required />
                  </Field>
                </FieldGrid>
                <Button type="submit" className="w-full">{dict.hr.btnSubmitRequest}</Button>
              </form>
            )}
          </Card>
        }
      >
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">{dict.hr.leavesRequests}</h2>
          <Table>
            <THead>
              <tr>
                <Th>{dict.hr.tableEmployee}</Th>
                <Th>{dict.hr.tableType}</Th>
                <Th>{dict.hr.tableDates}</Th>
                <Th>{dict.hr.tableStatus}</Th>
                <Th>{dict.hr.tableDecision}</Th>
              </tr>
            </THead>
            <TBody>
              {leaves.map(leave => (
                <Tr key={leave.id}>
                  <Td className="font-semibold">{leave.employee.firstName} {leave.employee.lastName}</Td>
                  <Td className="text-[0.9rem]">{typeLabels[leave.type] || leave.type}</Td>
                  <Td className="text-[0.85rem] whitespace-nowrap text-muted">
                    {new Date(leave.startDate).toLocaleDateString('fr-FR')} → {new Date(leave.endDate).toLocaleDateString('fr-FR')}
                  </Td>
                  <Td>
                    <Badge tone={leave.status === 'APPROVED' ? 'success' : leave.status === 'REJECTED' ? 'danger' : 'warning'}>
                      {leave.status === 'PENDING' ? dict.hr.statusPending : leave.status === 'APPROVED' ? dict.hr.statusApproved : dict.hr.statusRejected}
                    </Badge>
                  </Td>
                  <Td>
                    {leave.status === 'PENDING' && (
                      <div className="flex gap-2">
                        <form action={async () => { "use server"; await updateLeaveRequestStatus(leave.id, 'APPROVED') }}>
                          <Button type="submit" variant="success-soft" size="sm">{dict.hr.btnApprove}</Button>
                        </form>
                        <form action={async () => { "use server"; await updateLeaveRequestStatus(leave.id, 'REJECTED') }}>
                          <Button type="submit" variant="danger-soft" size="sm">{dict.hr.btnReject}</Button>
                        </form>
                      </div>
                    )}
                  </Td>
                </Tr>
              ))}
              {leaves.length === 0 && <EmptyRow colSpan={5}>{dict.hr.noLeaves}</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
