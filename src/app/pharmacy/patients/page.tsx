import { getPatients, createPatient } from "@/app/pharmacy-actions"
import Link from "next/link"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { Button, ButtonLink, Card, Field, FieldGrid, Input, PageHeader, Select, SplitLayout, Table, Textarea, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"

export default async function PatientsPage() {
  const patients = await getPatients()
  const { dict } = await getDictionary()

  return (
    <div>
      <PageHeader title={dict.pharmacy.patientsTitle} subtitle={dict.pharmacy.patientsSubtitle} />

      <SplitLayout
        asideWidth="350px"
        aside={
          <Card>
            <h2 className="mb-4 text-xl font-semibold">{dict.pharmacy.newPatient}</h2>
            <form action={createPatient}>
              <Field label={dict.pharmacy.formFullName} htmlFor="pt-name">
                <Input id="pt-name" type="text" name="name" placeholder={dict.pharmacy.phFullName} required />
              </Field>
              <FieldGrid>
                <Field label={dict.pharmacy.formPhone} htmlFor="pt-phone">
                  <Input id="pt-phone" type="tel" name="phone" placeholder={dict.pharmacy.phPhone} />
                </Field>
                <Field label={dict.pharmacy.formGender} htmlFor="pt-gender">
                  <Select id="pt-gender" name="gender">
                    <option value="">{dict.pharmacy.unspecified}</option>
                    <option value="M">{dict.pharmacy.genderMale}</option>
                    <option value="F">{dict.pharmacy.genderFemale}</option>
                  </Select>
                </Field>
              </FieldGrid>
              <Field label={dict.pharmacy.formEmail} htmlFor="pt-email">
                <Input id="pt-email" type="email" name="email" placeholder={dict.pharmacy.phEmail} />
              </Field>
              <Field label={dict.pharmacy.formBirthDate} htmlFor="pt-birth">
                <Input id="pt-birth" type="date" name="birthDate" />
              </Field>

              <h3 className="mt-6 mb-2 text-base font-semibold text-primary-dark">{dict.pharmacy.medicalRecord}</h3>

              <Field label={dict.pharmacy.formAllergies} htmlFor="pt-allergies">
                <Input id="pt-allergies" type="text" name="allergies" placeholder={dict.pharmacy.phAllergies} />
              </Field>
              <Field label={dict.pharmacy.formDiseases} htmlFor="pt-diseases">
                <Textarea id="pt-diseases" name="chronicDiseases" placeholder={dict.pharmacy.phDiseases} rows={2} />
              </Field>

              <Button type="submit" className="mt-4 w-full">{dict.pharmacy.btnCreateRecord}</Button>
            </form>
          </Card>
        }
      >
        <Card>
          <h2 className="mb-4 text-xl font-semibold">{dict.pharmacy.patientsList}</h2>
          <Table>
            <THead>
              <tr>
                <Th>{dict.pharmacy.tableNameGender}</Th>
                <Th>{dict.pharmacy.tableContact}</Th>
                <Th>{dict.pharmacy.tableAgeBirth}</Th>
                <Th>{dict.pharmacy.tableAllergies}</Th>
                <Th>{dict.pharmacy.tablePathologies}</Th>
                <Th>{dict.pharmacy.tableAction}</Th>
              </tr>
            </THead>
            <TBody>
              {patients.map(patient => (
                <Tr key={patient.id}>
                  <Td>
                    <Link href={`/pharmacy/patients/${patient.id}`} className="font-semibold text-ink hover:text-primary-dark">{patient.name}</Link>
                    <div className="text-[0.8rem] text-muted">{patient.gender === 'M' ? dict.pharmacy.genderMale : patient.gender === 'F' ? dict.pharmacy.genderFemale : '-'}</div>
                  </Td>
                  <Td>
                    <div className="whitespace-nowrap">{patient.phone || '-'}</div>
                    <div className="text-[0.8rem] text-muted">{patient.email || ''}</div>
                  </Td>
                  <Td className="whitespace-nowrap">{patient.birthDate ? new Date(patient.birthDate).toLocaleDateString('fr-FR') : '-'}</Td>
                  <Td className="text-[0.9rem]">{patient.allergies ? <span className="text-red-700">⚠️ {patient.allergies}</span> : <span className="text-muted">{dict.pharmacy.none}</span>}</Td>
                  <Td className="text-[0.9rem]">{patient.chronicDiseases ? <span className="text-primary-dark">{patient.chronicDiseases}</span> : <span className="text-muted">{dict.pharmacy.none}</span>}</Td>
                  <Td>
                    <ButtonLink href={`/pharmacy/patients/${patient.id}/prescriptions/new`} size="sm" className="whitespace-nowrap">{dict.pharmacy.btnPrescription}</ButtonLink>
                  </Td>
                </Tr>
              ))}
              {patients.length === 0 && <EmptyRow colSpan={6}>{dict.pharmacy.noPatients}</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
