import { getApiTokens, createApiToken, revokeApiToken } from "@/app/settings-actions"
import { Button, Card, Field, Input, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow, CreateDialog, FormActions } from "@/components/ui"

export default async function ApiSettingsPage() {
  const tokens = await getApiTokens()

  return (
    <div>
      <PageHeader
        title="Intégrations & API (Portails)" subtitle="Gérez vos clés d'accès API et Webhooks"
        actions={
          <CreateDialog label="Nouveau jeton" title="Générer un jeton d’API">
            <form action={createApiToken}>
              <Field label="Nom de l'intégration" htmlFor="name">
                <Input id="name" type="text" name="name" placeholder="ex: Application Mobile" required />
              </Field>
              <FormActions>
                <Button type="submit">Générer la Clé Sécurisée</Button>
              </FormActions>
            </form>
            <p className="mt-4 text-[0.8rem] text-muted">
              <strong>Note :</strong> La clé générée commencera par <code>sk_live_</code> et contiendra 48 caractères hexadécimaux aléatoires.
            </p>
          </CreateDialog>
        }
      />

      <Card>
        <h2 className="mb-4 text-xl font-bold">Jetons d&apos;API Actifs</h2>
        <Table>
          <THead>
            <tr>
              <Th>Nom de l&apos;application</Th>
              <Th>Jeton (Masqué)</Th>
              <Th>Créé le</Th>
              <Th>Action</Th>
            </tr>
          </THead>
          <TBody>
            {tokens.map(t => (
              <Tr key={t.id}>
                <Td className="font-medium">{t.name}</Td>
                <Td>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-muted">{t.token.substring(0, 12)}...</span>
                </Td>
                <Td className="whitespace-nowrap">{t.createdAt.toLocaleDateString('fr-FR')}</Td>
                <Td>
                  <form action={async () => { "use server"; await revokeApiToken(t.id); }}>
                    <Button type="submit" size="sm" variant="danger-soft">Révoquer</Button>
                  </form>
                </Td>
              </Tr>
            ))}
            {tokens.length === 0 && <EmptyRow colSpan={4}>Aucun jeton d&apos;API généré.</EmptyRow>}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
