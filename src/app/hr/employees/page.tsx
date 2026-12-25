import { Avatar, Badge, Button, Card, Field, FieldGrid, Input, PageHeader, Select, SplitLayout, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import Link from "next/link"
import { getEmployees, createEmployee, deleteEmployee } from "@/app/hr-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { formatMoney } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"

export default async function EmployeesPage() {
  const currency = await getCompanyCurrency()
  const employees = await getEmployees()
  const { dict } = await getDictionary()

  return (
    <div>
      <PageHeader title={dict.hr.employeesTitle} subtitle={dict.hr.employeesSubtitle} />

      <SplitLayout
        asideWidth="320px"
        aside={
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">{dict.hr.newEmployee}</h2>
            <form action={createEmployee}>
              <FieldGrid className="gap-x-3">
                <Field label={dict.hr.firstName} htmlFor="emp-first">
                  <Input id="emp-first" type="text" name="firstName" placeholder="Jean" required />
                </Field>
                <Field label={dict.hr.lastName} htmlFor="emp-last">
                  <Input id="emp-last" type="text" name="lastName" placeholder="Martin" required />
                </Field>
              </FieldGrid>
              <Field label={dict.hr.proEmail} htmlFor="emp-email">
                <Input id="emp-email" type="email" name="email" placeholder="jean.martin@entreprise.com" />
              </Field>
              <Field label={dict.hr.function} htmlFor="emp-position">
                <Input id="emp-position" type="text" name="position" placeholder="Directeur Commercial" />
              </Field>
              <FieldGrid className="gap-x-3">
                <Field label={dict.hr.contractType} htmlFor="emp-contract">
                  <Select id="emp-contract" name="contractType">
                    <option value="CDI">CDI</option>
                    <option value="CDD">CDD</option>
                    <option value="STAGE">Stage</option>
                    <option value="INTERIM">Intérim</option>
                    <option value="FREELANCE">Freelance</option>
                  </Select>
                </Field>
                <Field label={dict.hr.hireDate} htmlFor="emp-hire">
                  <Input id="emp-hire" type="date" name="hireDate" defaultValue={new Date().toISOString().split('T')[0]} />
                </Field>
              </FieldGrid>
              <Field label={dict.hr.monthlySalary} htmlFor="emp-salary">
                <div className="flex items-center gap-2">
                  <Input id="emp-salary" type="number" name="baseSalary" placeholder="2500" min="0" step="100" className="flex-1" />
                  <span className="font-semibold text-muted">{currency}</span>
                </div>
              </Field>
              <Button type="submit" className="w-full">{dict.hr.btnSaveEmployee}</Button>
            </form>
          </Card>
        }
      >
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">{dict.hr.headcount} ({employees.length})</h2>
          <Table>
            <THead>
              <tr>
                <Th>{dict.hr.tableEmployee}</Th>
                <Th>{dict.hr.tableEmail}</Th>
                <Th>{dict.hr.tablePosition}</Th>
                <Th>{dict.hr.tableDepartment}</Th>
                <Th>{dict.hr.tableContract}</Th>
                <Th>{dict.hr.tableBaseSalary}</Th>
                <Th>{dict.hr.tableAction}</Th>
              </tr>
            </THead>
            <TBody>
              {employees.map(e => (
                <Tr key={e.id}>
                  <Td className="font-semibold">
                    <div className="flex items-center gap-3">
                      <Avatar name={`${e.firstName[0]}${e.lastName[0]}`} className="size-9 text-[0.85rem]" />
                      {e.firstName} {e.lastName}
                    </div>
                  </Td>
                  <Td className="text-muted">{e.email || '—'}</Td>
                  <Td>{e.position || '—'}</Td>
                  <Td><Badge tone="info">{e.department?.name || 'Général'}</Badge></Td>
                  <Td>
                    <Badge tone={e.contractType === 'CDI' ? 'success' : 'warning'}>{e.contractType || 'CDI'}</Badge>
                  </Td>
                  <Td className="font-medium whitespace-nowrap">
                    {formatMoney(e.baseSalary || 0, currency, 0)}
                  </Td>
                  <Td>
                    <div className="flex items-center gap-3 text-[0.85rem] font-semibold">
                      <Link href={`/hr/employees/${e.id}`} className="text-blue-500 hover:text-blue-600">
                        {dict.hr.btnEdit}
                      </Link>
                      <form action={async () => { "use server"; await deleteEmployee(e.id) }}>
                        <button type="submit" className="cursor-pointer text-red-500 hover:text-red-600">
                          {dict.hr.btnRemove}
                        </button>
                      </form>
                    </div>
                  </Td>
                </Tr>
              ))}
              {employees.length === 0 && <EmptyRow colSpan={7}>{dict.hr.noEmployees}</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
