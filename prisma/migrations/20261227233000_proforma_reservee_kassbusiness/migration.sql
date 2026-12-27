-- Le modèle de proforma « Bandeau et cachet » est réservé à kassBusiness :
-- activé pour elle, retiré à toute autre entreprise qui l'aurait choisi dans ses Paramètres.
-- Ensuite, seul le Super-Admin peut l'activer ou le retirer (fiche de l'entreprise).
UPDATE "Company"
SET "proformaTemplate" = CASE
  WHEN lower(replace("name", ' ', '')) = 'kassbusiness' THEN 'BANNER'
  ELSE 'CLASSIC'
END;
