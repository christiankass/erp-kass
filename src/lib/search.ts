/** Texte comparable : minuscules, sans accents ni espaces superflus. */
export function normalizeSearch(value: string | null | undefined) {
  return (value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim()
}

/**
 * Vrai si chaque mot de la recherche se trouve dans l'un des champs (nom, téléphone, e-mail…).
 * Les numéros se comparent sans espaces ni tirets, et « 0812 » trouve « +243 812-345-678 ».
 */
export function matchesSearch(query: string | null | undefined, fields: (string | null | undefined)[]) {
  const words = normalizeSearch(query).split(" ").filter(Boolean)
  if (words.length === 0) return true
  const haystack = fields.map(normalizeSearch).join(" ")
  const digits = haystack.replace(/[\s().+-]/g, "")
  return words.every(word => {
    if (haystack.includes(word)) return true
    const wordDigits = word.replace(/[\s().+-]/g, "")
    if (!/^\d+$/.test(wordDigits)) return false
    if (digits.includes(wordDigits)) return true
    // Numéro saisi à la congolaise (0812…) contre un numéro enregistré avec l'indicatif (+243 812…)
    return /^0[1-9]\d{2,}$/.test(wordDigits) && digits.includes(wordDigits.slice(1))
  })
}
