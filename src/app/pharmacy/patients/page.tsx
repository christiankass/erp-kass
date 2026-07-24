import { getPatients, createPatient } from "@/app/pharmacy-actions"
import Link from "next/link"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function PatientsPage() {
  const patients = await getPatients()
  const { dict } = await getDictionary()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.pharmacy.patientsTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.pharmacy.patientsSubtitle}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
        
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{dict.pharmacy.patientsList}</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>{dict.pharmacy.tableNameGender}</th>
                  <th>{dict.pharmacy.tableContact}</th>
                  <th>{dict.pharmacy.tableAgeBirth}</th>
                  <th>{dict.pharmacy.tableAllergies}</th>
                  <th>{dict.pharmacy.tablePathologies}</th>
                  <th>{dict.pharmacy.tableAction}</th>
                </tr>
              </thead>
              <tbody>
                {patients.map(patient => (
                  <tr key={patient.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{patient.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{patient.gender === 'M' ? dict.pharmacy.genderMale : patient.gender === 'F' ? dict.pharmacy.genderFemale : '-'}</div>
                    </td>
                    <td>
                      <div>{patient.phone || '-'}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{patient.email || ''}</div>
                    </td>
                    <td>{patient.birthDate ? new Date(patient.birthDate).toLocaleDateString('fr-FR') : '-'}</td>
                    <td>{patient.allergies ? <span style={{ color: '#b91c1c', fontSize: '0.9rem' }}>⚠️ {patient.allergies}</span> : <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{dict.pharmacy.none}</span>}</td>
                    <td>{patient.chronicDiseases ? <span style={{ color: '#0369a1', fontSize: '0.9rem' }}>{patient.chronicDiseases}</span> : <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{dict.pharmacy.none}</span>}</td>
                    <td>
                      <Link href={`/pharmacy/patients/${patient.id}/prescriptions/new`} className="btn btn-primary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.85rem' }}>{dict.pharmacy.btnPrescription}</Link>
                    </td>
                  </tr>
                ))}
                {patients.length === 0 && (
                  <tr><td colSpan={6} style={{textAlign: 'center', padding: '2rem'}}>{dict.pharmacy.noPatients}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{dict.pharmacy.newPatient}</h2>
          <form action={createPatient}>
            <div className="form-group">
              <label className="form-label">{dict.pharmacy.formFullName}</label>
              <input type="text" name="name" className="form-input" placeholder={dict.pharmacy.phFullName} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">{dict.pharmacy.formPhone}</label>
                <input type="tel" name="phone" className="form-input" placeholder={dict.pharmacy.phPhone} />
              </div>
              <div className="form-group">
                <label className="form-label">{dict.pharmacy.formGender}</label>
                <select name="gender" className="form-select">
                  <option value="">{dict.pharmacy.unspecified}</option>
                  <option value="M">{dict.pharmacy.genderMale}</option>
                  <option value="F">{dict.pharmacy.genderFemale}</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">{dict.pharmacy.formEmail}</label>
              <input type="email" name="email" className="form-input" placeholder={dict.pharmacy.phEmail} />
            </div>
            <div className="form-group">
              <label className="form-label">{dict.pharmacy.formBirthDate}</label>
              <input type="date" name="birthDate" className="form-input" />
            </div>
            
            <h3 style={{ fontSize: '1rem', marginTop: '1.5rem', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--primary-dark)' }}>{dict.pharmacy.medicalRecord}</h3>
            
            <div className="form-group">
              <label className="form-label">{dict.pharmacy.formAllergies}</label>
              <input type="text" name="allergies" className="form-input" placeholder={dict.pharmacy.phAllergies} />
            </div>
            <div className="form-group">
              <label className="form-label">{dict.pharmacy.formDiseases}</label>
              <textarea name="chronicDiseases" className="form-input" placeholder={dict.pharmacy.phDiseases} rows={2}></textarea>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>{dict.pharmacy.btnCreateRecord}</button>
          </form>
        </div>

      </div>
    </div>
  )
}
