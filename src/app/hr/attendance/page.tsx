import { Badge, Button, Card, Input, Label, PageHeader, Select, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { cn } from "@/lib/cn"
import { getDailyAttendance, saveAttendance } from "@/app/hr-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function AttendancePage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const dateStr = resolvedSearchParams.d || new Date().toISOString().split('T')[0]
  
  const attendanceRecords = await getDailyAttendance(dateStr)
  const { dict } = await getDictionary()

  return (
    <div>
      <PageHeader title={dict.hr.attendanceTitle} subtitle={dict.hr.attendanceSubtitle} />

      <Card>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <form className="flex flex-wrap items-center gap-3">
            <Label htmlFor="att-date" className="mb-0">{dict.hr.attendanceDate}</Label>
            <Input id="att-date" type="date" name="d" defaultValue={dateStr} className="w-auto" />
            <Button type="submit">{dict.hr.btnConsult}</Button>
          </form>

          <div className="flex flex-wrap gap-3">
            <Badge tone="success" className="px-4 py-2">{dict.hr.presentCount} {attendanceRecords.filter(r => r.attendance?.status === 'PRESENT').length}</Badge>
            <Badge tone="warning" className="px-4 py-2">{dict.hr.absentCount} {attendanceRecords.filter(r => r.attendance?.status === 'ABSENT').length}</Badge>
          </div>
        </div>

        <Table>
          <THead>
            <tr>
              <Th>{dict.hr.tableEmployee}</Th>
              <Th>{dict.hr.tablePosition}</Th>
              <Th>{dict.hr.statusToday}</Th>
              <Th>{dict.hr.notesProof}</Th>
              <Th>{dict.hr.tableAction}</Th>
            </tr>
          </THead>
          <TBody>
            {attendanceRecords.map(record => (
              <Tr key={record.employee.id}>
                <Td className="font-semibold">{record.employee.firstName} {record.employee.lastName}</Td>
                <Td className="text-muted">{record.employee.position || '—'}</Td>

                {/* Formulaire en ligne pour mettre à jour la présence */}
                <Td colSpan={3} className="p-0">
                  <form action={async (formData) => {
                    "use server"
                    const status = formData.get('status') as string
                    const notes = formData.get('notes') as string
                    await saveAttendance(dateStr, record.employee.id, status, notes)
                  }} className="grid grid-cols-1 items-center gap-3 py-2 md:min-w-[520px] md:grid-cols-[1fr_1fr_auto] md:gap-4 md:px-4 md:py-3">
                    <Select
                      name="status"
                      aria-label={dict.hr.statusToday}
                      defaultValue={record.attendance?.status || 'PRESENT'}
                      className={cn(record.attendance?.status === 'ABSENT' && "bg-red-50", record.attendance?.status === 'PRESENT' && "bg-green-50")}
                    >
                      <option value="PRESENT">{dict.hr.statusPresent}</option>
                      <option value="ABSENT">{dict.hr.statusAbsent}</option>
                      <option value="LATE">{dict.hr.statusLate}</option>
                      <option value="HALF_DAY">{dict.hr.statusHalfDay}</option>
                    </Select>
                    <Input type="text" name="notes" aria-label={dict.hr.notesProof} placeholder={dict.hr.notesPlaceholder} defaultValue={record.attendance?.notes || ''} />
                    <Button type="submit" variant="outline" size="sm" className="justify-self-end">{dict.hr.btnSave}</Button>
                  </form>
                </Td>
              </Tr>
            ))}
            {attendanceRecords.length === 0 && <EmptyRow colSpan={5}>{dict.hr.noEmployeeFound}</EmptyRow>}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
