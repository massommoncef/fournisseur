# Manuel d'utilisation — Fichier fournisseurs V1

Version 1.0 — décembre 2026

L'application Fichier fournisseurs rassemble en un seul endroit les fiches des fournisseurs de l'ENCC, leurs documents administratifs, leurs domaines de travail (lots) et l'historique des bons de commande, consultations et marchés passés avec eux. Elle s'utilise depuis un navigateur web (Chrome, Edge ou Firefox), sans installation.

## Accès et profils

### Se connecter

1. Ouvrez dans votre navigateur l'adresse de l'application communiquée par l'administrateur.
2. Saisissez votre **adresse e-mail** professionnelle et votre **mot de passe**.
3. Cochez « Se souvenir de moi » uniquement sur votre poste personnel.
4. Cliquez sur **Se connecter**.

Les comptes sont créés par l'administrateur : il n'existe pas d'inscription libre. Mot de passe oublié : contactez l'administrateur, qui vous en attribue un nouveau. Le lien « Mot de passe oublié ? » de la page de connexion n'est pas utilisé dans l'entreprise.

Pour quitter l'application, cliquez sur votre nom ou votre avatar (menu utilisateur), puis sur **Se déconnecter**.

### Le menu

Le menu de gauche donne accès aux pages. Chaque utilisateur ne voit que les pages autorisées par son profil.

- **Tableau de bord** : chiffres clés et alertes.
- **Fichier fournisseurs** : liste et fiches des fournisseurs.
- **Commandes & marchés** : suivi de tous les engagements.
- **Lots** : domaines de travail et lots.
- **Journal des actions** et **Comptes** : réservés à l'administrateur.

### Qui peut faire quoi

Chaque compte a un profil, choisi par l'administrateur. Deux directions utilisent l'application : la DCA et la DUS ont chacune leurs comptes Responsable (Responsable DCA, Responsable DUS) et Agent (Agent DCA, Agent DUS), avec les mêmes droits.

| Action | Responsable | Agent | Direction | Administrateur |
| --- | --- | --- | --- | --- |
| Consulter les fournisseurs, engagements et lots | Oui | Oui | Oui | Oui |
| Voir le tableau de bord | Oui | Non | Oui | Oui |
| Créer et modifier une fiche fournisseur | Oui | Oui | Non | Non |
| Ajouter des documents et des engagements | Oui | Oui | Non | Non |
| Réceptionner un engagement | Oui | Oui | Non | Non |
| Changer le statut d'un fournisseur (valider, suspendre, archiver) | Oui | Non | Non | Non |
| Enregistrer une présélection | Oui | Non | Non | Non |
| Gérer les lots, supprimer un fournisseur | Oui | Non | Non | Non |
| Créer les comptes, consulter le journal des actions | Non | Non | Non | Oui |

En résumé : l'**Agent** saisit, le **Responsable** saisit et décide, la **Direction** consulte, l'**Administrateur** gère les comptes sans rien saisir. Un bouton absent de votre écran signifie que votre profil ne permet pas cette action.

## Tableau de bord

Le tableau de bord montre en un coup d'œil ce qui demande une action. Il est réservé aux profils Responsable, Direction et Administrateur.

- **Chiffres clés** : nombre de fournisseurs actifs, fournisseurs en attente de validation, documents expirés et montant total des engagements (en DZD).
- **Engagements avec les fournisseurs** : nombre et montant des bons de commande, consultations et marchés, plus les engagements **en retard, à relancer** (date prévue d'achèvement dépassée sans réception).
- **Documents à renouveler** : les pièces administratives expirées ou qui expirent dans les **30 jours**. Cliquez sur le nom d'un fournisseur pour ouvrir sa fiche et ajouter le document à jour.

Le tableau de bord se met à jour automatiquement à chaque saisie : il n'y a rien à calculer à la main.

## Fichier fournisseurs

La page **Fichier fournisseurs** liste tous les fournisseurs. On y cherche un fournisseur, on ouvre sa fiche et on en crée de nouveaux.

### Rechercher un fournisseur

Tapez dans la barre de recherche : la liste se met à jour pendant la saisie. La recherche porte sur le nom, le numéro fournisseur, le NIF, le NIS, le registre de commerce, le contact, le domaine et la wilaya.

Pour affiner, utilisez les filtres sous la barre :

- **Domaine de travail** : travaux, services et études, ou fournitures.
- **Lot** : un lot précis.
- **Wilaya**.
- **Documents** : « À renouveler » (documents expirés ou bientôt expirés) ou « À jour ».
- **Statut** : En attente, Actif, Suspendu ou Archivé.
- **Trier par** : raison sociale, numéro fournisseur, montant des engagements ou ajout récent.

Les filtres actifs s'affichent au-dessus de la liste ; cliquez sur la croix d'un filtre pour le retirer.

### Créer une fiche fournisseur

Réservé aux profils Responsable et Agent.

1. Cliquez sur **Nouveau fournisseur**.
2. Remplissez le formulaire. Seuls la **raison sociale** et le **pays** sont obligatoires ; la raison sociale doit être unique.
    - **Entreprise** : raison sociale, numéro fournisseur, forme juridique, date de création, domaine d'activité.
    - **Domaines de travail et lots** : cochez les lots dans lesquels le fournisseur pourra être consulté (lots 1 à 14 : travaux ; 15 à 34 : services et études ; 35 à 60 : fournitures).
    - **Identifiants légaux** : NIF, NIS, registre de commerce, article d'imposition.
    - **Coordonnées** de l'entreprise et **personne à contacter**.
    - **Capacités (préqualification)** : classe de qualification, moyens humains et matériels, capital social, chiffre d'affaires. Ces données alimentent le barème de présélection.
    - **Observation** : remarque libre.
3. Cliquez sur **Enregistrer**.

Une nouvelle fiche est créée au statut **En attente**. Elle le reste jusqu'à sa validation par un Responsable.

### Modifier ou supprimer une fiche

Sur la fiche du fournisseur, cliquez sur **Modifier**, corrigez les champs, puis enregistrez. Chaque modification est inscrite dans l'historique de la fiche.

Seul un Responsable peut supprimer une fiche, et uniquement si elle est encore **en attente**, sans document ni engagement. Dans les autres cas, **archivez** le fournisseur (voir « Statut du fournisseur ») : son historique est ainsi conservé.

## La fiche fournisseur

La fiche réunit tout ce qui concerne un fournisseur : identité, documents, décisions et engagements. Ouvrez-la en cliquant sur son nom dans la liste.

En haut, quatre chiffres résument la situation : montant des engagements, nombre de commandes et marchés, documents à renouveler et documents manquants. Les onglets **Identité**, **Coordonnées**, **Sélection**, **Documents** et **Commandes & marchés** permettent d'aller directement à une partie de la fiche.

### Documents administratifs

Cinq pièces sont obligatoires pour un dossier complet : **registre de commerce, carte NIF, attestation CNAS, attestation CASNOS et extrait de rôle**. Les pièces manquantes sont signalées en rouge.

Pour ajouter un document (Responsable et Agent) :

1. Dans la partie **Documents administratifs**, cliquez sur **Ajouter un document**.
2. Choisissez le **type de document** et le **fichier** (PDF, JPG ou PNG, 10 Mo maximum).
3. Indiquez la **date d'émission** et, si le document en a une, la **date d'expiration**.
4. Cliquez sur **Enregistrer**.

Chaque document porte un indicateur de validité : **valide**, **expire bientôt** (dans les 30 jours) ou **expiré**. Pour renouveler une pièce, ajoutez simplement la nouvelle version. Cliquez sur un document pour le télécharger ; chaque téléchargement est enregistré dans le journal.

### Statut du fournisseur

Un fournisseur a l'un des quatre statuts suivants :

| Statut | Signification |
| --- | --- |
| En attente | Fiche créée, pas encore validée |
| Actif | Fournisseur validé, peut être consulté |
| Suspendu | Temporairement écarté |
| Archivé | Ne travaille plus avec l'ENCC ; son historique est conservé |

Seul un **Responsable** peut changer le statut : bouton **Changer le statut** en haut de la fiche, choix du nouveau statut, puis saisie obligatoire du **motif**.

### Sélection et présélection

La partie **Sélection** rappelle les domaines de travail et les lots du fournisseur, son ancienneté et les critères du cahier des charges. Un fournisseur est consulté automatiquement dans chacun des lots cochés sur sa fiche.

La présélection est **facultative**. Pour l'enregistrer (Responsable uniquement), saisissez la **date de la décision**, la **référence du procès-verbal** et la **note technique sur 100**. Une note inférieure à **30/100** n'est pas retenue. Une présélection reste valable **deux ans** ; la fiche signale ensuite qu'une nouvelle décision est nécessaire.

### Commandes & marchés du fournisseur

C'est ici que l'on enregistre ce que le fournisseur a obtenu : bon de commande, consultation ou marché.

1. Dans la partie **Commandes & marchés** de la fiche, cliquez sur **Ajouter un engagement**.
2. Remplissez le formulaire :
    - **Type d'engagement** : bon de commande (petits achats), consultation (achat après factures proforma) ou marché (achat important par appel d'offres).
    - **État** : en cours, attribuée, terminée ou annulée.
    - **Référence** (numéro du bon, de la consultation ou du marché) et **objet** : obligatoires.
    - **Montant** en DZD, **date de l'engagement** et **date prévue d'achèvement**.
    - **Pièce jointe** : bon de commande signé, contrat, PV… (PDF, JPG ou PNG, 10 Mo maximum).
3. Cliquez sur **Enregistrer**.

Pour corriger un engagement, cliquez sur **Modifier** sur sa ligne. Un nouveau fichier joint remplace l'ancien.

### Réceptionner un engagement

À la livraison ou à la fin des travaux, cliquez sur **Réceptionner** sur la ligne de l'engagement :

1. Saisissez la date réelle d'achèvement (**Achevée le**), qui ne peut pas être dans le futur.
2. Donnez une **appréciation** de 1 à 5 étoiles.
3. Ajoutez si besoin une **observation** (réserves, retard justifié…), puis enregistrez.

L'engagement passe à l'état **Terminée**. La fiche calcule alors le respect des délais et la qualité moyenne du fournisseur. Une erreur se corrige avec le bouton **Corriger**. Un engagement annulé ne peut pas être réceptionné.

## Lots

La page **Lots** présente les lots regroupés par domaine de travail : **travaux** (lots 1 à 14), **services et études** (lots 15 à 34) et **fournitures** (lots 35 à 60). Pour chaque lot, elle indique le nombre de fournisseurs rattachés. Cliquez sur ce nombre pour voir la liste de ces fournisseurs.

Un fournisseur peut avoir plusieurs lots. Les lots d'un fournisseur se cochent dans sa fiche, avec le bouton **Modifier**.

Seul un **Responsable** peut créer un lot (bouton **Nouveau lot**) ou le modifier (bouton **Modifier** sur sa ligne). Un lot comporte une référence, un domaine de travail obligatoire (à choisir parmi travaux, services et études, fournitures), un nom unique et une description facultative. Les domaines sont fixes : ce ne sont pas des lots.

## Commandes & marchés

La page **Commandes & marchés** réunit les bons de commande, consultations et marchés de **tous** les fournisseurs. Elle sert à les rechercher, à suivre leur exécution et à les réceptionner.

**Important :** un engagement se crée depuis la **fiche du fournisseur** qui l'a obtenu (voir « Commandes & marchés du fournisseur »). C'est ainsi que l'application sait quel fournisseur a pris quel marché. Il apparaît ensuite automatiquement sur cette page.

### Rechercher et filtrer

- La **barre de recherche** porte sur la référence, l'objet et le nom du fournisseur.
- Le filtre **Exécution** affiche les engagements **en cours**, **en retard** (date prévue dépassée) ou **achevés**.
- Le filtre **Type** affiche les bons de commande, les consultations ou les marchés.

Les engagements en retard sont surlignés en orange. Cliquez sur le nom d'un fournisseur pour ouvrir sa fiche.

### Lire une ligne

Chaque ligne indique la référence, le type, l'objet et la date de l'engagement, le fournisseur, l'état d'exécution (délai, retard éventuel), l'appréciation de qualité (étoiles) et le montant en DZD.

### Réceptionner depuis cette page

Les profils Responsable et Agent disposent du bouton **Réceptionner** sur chaque ligne. Il fonctionne comme sur la fiche du fournisseur : date d'achèvement, appréciation de 1 à 5 étoiles, observation facultative.

## Administration : journal et comptes

Ces deux pages sont réservées à l'**Administrateur**.

### Journal des actions

Le journal enregistre automatiquement chaque action importante : connexions, créations et modifications de fiches, téléchargements de documents, créations, modifications et suppressions de comptes. Chaque ligne indique la date et l'heure, l'utilisateur, l'action, l'élément concerné et le détail des champs modifiés (ancienne valeur → nouvelle valeur).

Le journal se consulte uniquement : ses lignes ne peuvent pas être modifiées ni supprimées depuis l'application. L'administrateur voit aussi la partie **Historique de la fiche** en bas de chaque fiche fournisseur.

### Comptes utilisateurs

La page **Comptes** liste les utilisateurs et leur profil.

- **Créer un compte** : saisissez le nom et prénom, l'adresse e-mail, le profil (Responsable DCA, Responsable DUS, Agent DCA, Agent DUS, Direction ou Administrateur), puis le mot de passe et sa confirmation. Transmettez ensuite ses identifiants à l'utilisateur.
- **Modifier un compte** : bouton **Modifier** sur sa ligne, pour changer le nom, l'e-mail ou le profil. Remplissez le champ **Nouveau mot de passe** seulement pour le réinitialiser.
- **Supprimer un compte** : bouton **Supprimer** sur sa ligne, puis confirmation. La personne ne peut plus se connecter ; les fiches, documents et engagements qu'elle a saisis sont conservés. L'administrateur ne peut pas supprimer son propre compte, et les utilisateurs ne peuvent pas supprimer le leur.

Chaque création, modification ou suppression de compte est inscrite au journal des actions.

## Paramètres du compte

Chaque utilisateur gère son propre compte : cliquez sur votre nom ou votre avatar, puis sur **Paramètres**.

| Onglet | Ce qu'on y fait |
| --- | --- |
| Profil | Modifier son nom (l'adresse e-mail est modifiée par l'administrateur) |
| Sécurité | Changer son mot de passe (« Modifier le mot de passe ») |
| Apparence | Choisir l'affichage clair, sombre ou celui de l'ordinateur (Système) |

En ouvrant Sécurité, l'application vous redemande d'abord votre mot de passe (« Confirmer le mot de passe »). Saisissez ensuite le mot de passe actuel, puis le nouveau deux fois (8 caractères minimum). Choisissez un mot de passe long et ne le communiquez à personne.

Un compte ne peut pas être supprimé par son utilisateur : seul l'administrateur supprime un compte.

## Questions fréquentes

**Je ne vois pas un bouton décrit dans ce manuel.** Votre profil ne permet pas cette action (voir « Qui peut faire quoi »). Demandez à l'administrateur si votre profil doit changer.

**Où saisir un marché ou un bon de commande ?** Sur la fiche du fournisseur qui l'a obtenu, partie Commandes & marchés, bouton **Ajouter un engagement**. Il apparaît ensuite sur la page Commandes & marchés.

**Mon fichier est refusé.** Seuls les formats PDF, JPG et PNG sont acceptés, jusqu'à 10 Mo. Réduisez ou convertissez le fichier, puis réessayez.

**Je ne peux pas supprimer un fournisseur.** Une fiche ne se supprime que si elle est en attente, sans document ni engagement. Sinon, un Responsable l'archive.

**Un document apparaît « expiré » alors que le fournisseur l'a renouvelé.** Ajoutez la nouvelle version du document sur sa fiche, avec sa nouvelle date d'expiration.

**La page ne s'affiche pas correctement.** Rechargez-la avec **Ctrl + F5**. Si le problème continue, contactez l'administrateur.

**J'ai oublié mon mot de passe.** Demandez à l'administrateur de le réinitialiser : il vous communique un nouveau mot de passe, que vous pouvez ensuite changer dans Paramètres > Sécurité.

## Assistance

Pour toute question, demande de compte ou anomalie, contactez l'administrateur de l'application. Décrivez la page concernée, l'action tentée et le message affiché ; une capture d'écran aide beaucoup.
