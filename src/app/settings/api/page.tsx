import { getApiTokens, createApiToken, revokeApiToken } from "@/app/settings-actions"
import { Button, Card, Field, Input, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"

export default async function ApiSettingsPage() {
  const tokens = await getApiTokens()

  return (
    <div>
      <PageHeader title="Intégrations & API (Portails)" subtitle="Gérez vos clés d'accès API et Webhooks" />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_300px]">
        <Card className="min-w-0">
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

        <Card>
          <h2 className="mb-4 text-xl font-bold">Générer un Jeton</h2>
          <form action={createApiToken}>
            <Field label="Nom de l'intégration" htmlFor="name">
              <Input id="name" type="text" name="name" placeholder="ex: Application Mobile" required />
            </Field>
            <Button type="submit" className="w-full">Générer la Clé Sécurisée</Button>
          </form>
          <p className="mt-4 text-[0.8rem] text-muted">
            <strong>Note :</strong> La clé générée commencera par <code>sk_live_</code> et contiendra 48 caractères hexadécimaux aléatoires.
          </p>
        </Card>
      </div>
    </div>
  )
}
