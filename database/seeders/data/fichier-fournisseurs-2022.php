<?php

/**
 * Fichier fournisseurs central de l'ENCC (2022) — « Fourniture du matériel, matières et biens d'équipement ».
 * Source : document transmis par la DCA (M. SLAMANI Chihab). Données internes et confidentielles
 * (article 15 du cahier des charges) : ce fichier est exclu du dépôt Git.
 *
 * Saisie fidèle au document, avec correction des seules erreurs évidentes de numérisation (« yahoo,fr », « gmaiI »,
 * « siémens »...). Les numéros de lots sont ceux du cahier des charges 2026 ; « source » rappelle le lot de 2022.
 * Un fournisseur cité dans plusieurs lots de 2022 n'apparaît qu'une fois, avec tous ses lots.
 *
 * Lots 2022 sans fournisseur (déclarés infructueux) : 06 étalonnage, 12 étanchéité et calorifugeage, 20 Oil and Gas.
 *
 * Champs : name, legal_form, address, wilaya, country, phones (le premier va dans « téléphone », le second
 * dans le téléphone du contact, les suivants dans l'observation), fax, emails (idem), contact, lots (2026), source (lots 2022).
 */
return [
    // ---- Lot 2022 n° 01 : produits sidérurgiques -> lot 35
    ['name' => 'LAD TRADE SA', 'legal_form' => 'SA', 'address' => 'A-One Business Centre, Z.A. La Pièce 1-A5, 1180 Rolle', 'wilaya' => null, 'country' => 'Suisse',
        'phones' => ['0041 21 822 08 08'], 'fax' => '0041 21 826 10 28', 'emails' => ['lad@ladtrade.com'], 'contact' => 'FANNY Rosset', 'lots' => [35], 'source' => 'lot 01'],
    ['name' => 'SARL FLUIDEX EQUIPEMENTS & SERVICES', 'legal_form' => 'SARL', 'address' => 'Lot Benadjel, Boudouaou', 'wilaya' => 'Boumerdès', 'country' => 'Algérie',
        'phones' => ['024 74 93 05/48', '06 61 66 79 79'], 'fax' => '024 74 99 87', 'emails' => ['commercial@fluidex-dz.com'], 'contact' => 'HAMDAD Chabane', 'lots' => [35], 'source' => 'lot 01'],
    ['name' => 'SARL GENIE HYDRAULIQUE ET HYDROCARBURE', 'legal_form' => 'SARL', 'address' => 'Coop. immob. El Saada, ZHUN Aissat Mustapha, Reghaïa', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['023 84 24 01/02'], 'fax' => '023 94 24 04', 'emails' => ['contact@geniehydraulique.com'], 'contact' => 'GUERGUIT Saddel', 'lots' => [35], 'source' => 'lot 01'],
    ['name' => 'NATRA INTERNATIONAL SPA', 'legal_form' => 'SPA', 'address' => 'Route de wilaya n° 222, Boudouaou', 'wilaya' => 'Boumerdès', 'country' => 'Algérie',
        'phones' => ['024 74 27 33'], 'fax' => '024 74 27 37', 'emails' => ['s.boudjou@natra-int.com'], 'contact' => 'BOUDJOU Salima', 'lots' => [35], 'source' => 'lot 01'],
    ['name' => 'EPE ANABIB SPA', 'legal_form' => 'SPA', 'address' => 'BP 131, route de la Gare, Reghaïa', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['023 85 10 95'], 'fax' => '023 85 10 97', 'emails' => ['secretariatpdg@anabib.com'], 'contact' => 'ARIS Tahar', 'lots' => [35], 'source' => 'lot 01'],
    ['name' => 'PRIMEX STEEL TRADING GMBH', 'legal_form' => 'GmbH', 'address' => 'Königsallee 60D, 40212 Düsseldorf', 'wilaya' => null, 'country' => 'Allemagne',
        'phones' => ['+49 211 86684-0'], 'fax' => '+49 211 86684-90', 'emails' => ['gcahut@primex-steel.de', 'wbelfdil@primex-steel.de', 'primexalger@ymail.com'], 'contact' => 'Gregory CAHUT, Wafa BELFDIL, Fatma MESSAD', 'lots' => [35], 'source' => 'lot 01'],
    ['name' => 'HYDRO-INDUSTRIE SARL', 'legal_form' => 'SARL', 'address' => 'Aïn Mellal, Aïn Soltane', 'wilaya' => 'Aïn Defla', 'country' => 'Algérie',
        'phones' => ['023 84 24 05', '0555 62 01 08/03'], 'fax' => '023 84 24 05', 'emails' => ['contact@hydro-industrie.dz'], 'contact' => 'KHERIFI Yassine', 'lots' => [35], 'source' => 'lot 01'],
    ['name' => 'METALLIUM BF', 'legal_form' => null, 'address' => '1, rue du Capitaine Scott, 75015 Paris', 'wilaya' => null, 'country' => 'France',
        'phones' => ['044 02 31 94'], 'fax' => '044 02 31 94', 'emails' => ['be.clin@orange.fr', 'ghiles.abdelli@orange.fr', 'na.benterkia@gmail.com'], 'contact' => 'CLIN Bertrand', 'lots' => [35], 'source' => 'lot 01'],
    ['name' => 'TUXOR SPA', 'legal_form' => 'SpA', 'address' => 'Via della Rocca n° 04, 10123 Turin', 'wilaya' => null, 'country' => 'Italie',
        'phones' => ['+39 011 88 07'], 'fax' => '+39 011 812 9000', 'emails' => ['tuxor@tuxor.it'], 'contact' => 'FERRERO Giuseppe, ALEARDI Ilaria', 'lots' => [35], 'source' => 'lot 01'],
    ['name' => 'VAN LEEUWEN TUBES SAS', 'legal_form' => 'SAS', 'address' => '02, avenue des Pays-Bas, 69330 Meyzieu', 'wilaya' => null, 'country' => 'France',
        'phones' => ['+33 4 72 45 15 15'], 'fax' => '+33 4 72 45 07 05', 'emails' => ['fmekaoussi@vanleeuwen.fr', 'vtassigny@vanleeuwen.fr'], 'contact' => 'TASSIGNY Virgile, MEKAOUSSI Farid', 'lots' => [35], 'source' => 'lot 01'],
    ['name' => 'TROUVAY ET CAUVIN SPA', 'legal_form' => 'SPA', 'address' => '76, zone industrielle Oued Smar', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['023 93 57 93/94/95'], 'fax' => '023 93 57 92', 'emails' => ['ammi@tcalgerie.com'], 'contact' => 'AMMI Adnan', 'lots' => [35, 36, 37, 39, 44], 'source' => 'lots 01, 02, 03, 05 et 10'],
    ['name' => 'TUBE AND FITTING INTERNATIONAL GMBH', 'legal_form' => 'GmbH', 'address' => 'Breitscheider Weg 117, 40885 Ratingen', 'wilaya' => null, 'country' => 'Allemagne',
        'phones' => ['0049 2161 30851 10'], 'fax' => '0049 2161 20851 29', 'emails' => ['stephan.roeger@tf-ame.com'], 'contact' => 'ROEGER Stephan', 'lots' => [35], 'source' => 'lot 01'],
    ['name' => 'COMMERCIALE TUBI ACCIAIO SPA', 'legal_form' => 'SpA', 'address' => 'Viale Lidice 38/40/42, 10095 Grugliasco (Turin)', 'wilaya' => null, 'country' => 'Italie',
        'phones' => ['+39 011 314 5111'], 'fax' => '+39 011 314 5140', 'emails' => ['info@ctspa.com'], 'contact' => 'BOUZID Lyes', 'lots' => [35], 'source' => 'lot 01'],
    ['name' => 'SARL PRO-DISTRIBUTEUR', 'legal_form' => 'SARL', 'address' => 'BP 61F, échangeur Boufarik Nord, 09400', 'wilaya' => 'Blida', 'country' => 'Algérie',
        'phones' => ['025 28 39 12', '025 28 39 13'], 'fax' => '025 28 39 14', 'emails' => ['info@pro-dist.com'], 'contact' => 'CHIBANI Mohamed', 'lots' => [35, 50], 'source' => 'lots 01 et 16'],

    // ---- Lot 2022 n° 02 : stockage du GPL -> lot 36
    ['name' => 'KSB ALGERIE EURL', 'legal_form' => 'EURL', 'address' => 'N° 49, zone industrielle El Alia, Bab Ezzouar, 16025', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['+213 23 83 00 53'], 'fax' => '+213 23 83 02 64', 'emails' => ['service.clients@ksb.com'], 'contact' => 'HADADI Mohamed', 'lots' => [36, 42, 44], 'source' => 'lots 02, 08 et 10'],
    ['name' => 'ARMATURY GROUP AS', 'legal_form' => 'a.s.', 'address' => 'Nádražní 129, Dolní Benešov', 'wilaya' => null, 'country' => 'République tchèque',
        'phones' => ['+420 553 680 111', '+420 770 177 096', '0661 40 04 94'], 'fax' => '+420 553 680 333', 'emails' => ['agroup@agroup.cz'], 'contact' => 'KONECNY Ondrej', 'lots' => [36, 37], 'source' => 'lots 02 et 03'],
    ['name' => 'PETROLAND POMPA SANAYI VE TIC AS', 'legal_form' => 'A.Ş.', 'address' => 'Aydınlı Mah., İstanbul Anadolu Yakası Org. San. Bölg. 1 Sok. n° 7, 34953 Tuzla, Istanbul', 'wilaya' => null, 'country' => 'Turquie',
        'phones' => ['+90 216 593 46 60'], 'fax' => '+90 216 593 46 66', 'emails' => ['sales@petroland.com.tr'], 'contact' => 'AITOURAB Kamal', 'lots' => [36], 'source' => 'lot 02'],
    ['name' => 'PIERO FIORENTINI', 'legal_form' => null, 'address' => 'Via Enrico Fermi 8/10, 36057 Arcugnano (VI)', 'wilaya' => null, 'country' => 'Italie',
        'phones' => ['+213 24 36 78 83', '+213 661 69 16 29'], 'fax' => '+213 24 36 78 84', 'emails' => ['commercial@fiorentini.dz', 'mohand.maamri@fiorentini.dz'], 'contact' => 'BELDJILALI Larbi Rezig', 'lots' => [36, 37, 38], 'source' => 'lots 02, 03 et 04'],

    // ---- Lot 2022 n° 03 : stockage des hydrocarbures -> lot 37
    ['name' => 'HMT RUBBAGLAS LTD', 'legal_form' => 'Ltd', 'address' => 'Nexus House, 2 Cray Road, Sidcup, Kent DA14 5DA', 'wilaya' => null, 'country' => 'Royaume-Uni',
        'phones' => ['+44 20 8464 7888'], 'fax' => '+44 20 8302 3834', 'emails' => ['vickydw@hmttank.com'], 'contact' => 'DICKSON WRIGHT Vicky', 'lots' => [37], 'source' => 'lot 03'],
    ['name' => 'ALPHAS POMPES', 'legal_form' => null, 'address' => 'Cité 112 logements, bât. n° 3 et 4, quartier Seghir, BP 488 Liberté', 'wilaya' => 'Béjaïa', 'country' => 'Algérie',
        'phones' => ['034 12 50 54/12/60/55'], 'fax' => '034 12 60 53', 'emails' => ['contact@alphaspompes.com'], 'contact' => 'OUFELLA Nadir', 'lots' => [37], 'source' => 'lot 03'],
    ['name' => 'KC PROSUPPLY', 'legal_form' => null, 'address' => 'Avenida Fontes Pereira de Melo n° 242, 4100-259 Porto', 'wilaya' => null, 'country' => 'Portugal',
        'phones' => ['+351 220 938 677/700'], 'fax' => '+351 229 960 645', 'emails' => ['kccpi@makeenenergy.com'], 'contact' => 'PINTO Filipe', 'lots' => [37], 'source' => 'lot 03'],
    ['name' => 'PROFOAM INTERNATIONAL', 'legal_form' => null, 'address' => '22, avenue René Coty, 75014 Paris', 'wilaya' => null, 'country' => 'France',
        'phones' => ['+33 1 44 08 66 56'], 'fax' => '+33 1 44 08 66 53', 'emails' => ['profoam@profoam.fr'], 'contact' => 'BERTIN Mojgan', 'lots' => [37], 'source' => 'lot 03'],
    ['name' => 'ISOIL IMPIANTI', 'legal_form' => 'SpA', 'address' => '74, via Madonna delle Rose, 24061 Albano Sant’Alessandro (BG)', 'wilaya' => null, 'country' => 'Italie',
        'phones' => ['+39 035 4239 011'], 'fax' => '+39 035 582 078', 'emails' => ['albano@isoil-impianti.it'], 'contact' => 'BLUMER Marco', 'lots' => [37, 39], 'source' => 'lots 03 et 05'],

    // ---- Lot 2022 n° 04 : automatisation de procédés industriels -> lot 38
    ['name' => 'EURL EL AHRASSIA GRANDS TRAVAUX ET CARRIERES', 'legal_form' => 'EURL', 'address' => '66, rue Ali Haddad n° 112, El Mouradia', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['023 62 05 96'], 'fax' => '023 62 05 96', 'emails' => ['eurl-elahrassia@hotmail.com'], 'contact' => 'BOUCHERIKA Badie', 'lots' => [38, 42], 'source' => 'lots 04 et 08'],
    ['name' => 'SIEMENS SPA', 'legal_form' => 'SPA', 'address' => 'Lotissement El Kadous, lot n° 10, Moutchaychou, 16035 Haut Site, Hydra', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['023 37 57 93'], 'fax' => '023 57 58 47', 'emails' => ['lounes.tamoum@siemens.com', 'abdelkader.laker@siemens.com'], 'contact' => 'TAMOUM Lounes, LAKER Abdelkader', 'lots' => [38], 'source' => 'lot 04'],
    ['name' => 'SARL STC CO', 'legal_form' => 'SARL', 'address' => 'N° 79, lots rue des Vergers, 16005 Bir Mourad Raïs', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['023 52 52 41/43'], 'fax' => '023 52 50 48', 'emails' => ['info@stcco-dz.com'], 'contact' => 'CHOUCHAR Toufik', 'lots' => [38, 39, 41, 44], 'source' => 'lots 04, 05, 07 et 10'],

    // ---- Lot 2022 n° 05 : instrumentation et contrôle -> lot 39
    ['name' => 'SOFLU-TECH', 'legal_form' => null, 'address' => '78, avenue de l’Europe, 69140 Rillieux-la-Pape', 'wilaya' => null, 'country' => 'France',
        'phones' => ['+33 9 73 23 18 46'], 'fax' => null, 'emails' => ['contact@soflu-tech.com'], 'contact' => 'PIOT Mathias', 'lots' => [39], 'source' => 'lot 05'],
    ['name' => 'SEGITEC PROCESS AUTOMATION', 'legal_form' => null, 'address' => '07, coopérative Adnane Moustapha, 4e étage, ZHUN USTO, Bir El Djir', 'wilaya' => 'Oran', 'country' => 'Algérie',
        'phones' => ['041 83 84 55'], 'fax' => '041 83 84 55', 'emails' => ['dalila.behadada@segitec.net'], 'contact' => 'BEHADADA Dalila', 'lots' => [39], 'source' => 'lot 05'],

    // ---- Lot 2022 n° 09 : solutions et équipements pour le BTP (concasseur, centrale à béton) -> lot 43
    ['name' => 'LIEBHERR EXPORT AG', 'legal_form' => 'AG', 'address' => 'General Guisan-Strasse 14, 5415 Nussbaumen AG', 'wilaya' => null, 'country' => 'Suisse',
        'phones' => ['0770 14 05 57'], 'fax' => '023 53 81 65', 'emails' => ['sidali.benmelah@liebherr.com'], 'contact' => 'BENMELAH Sidali', 'lots' => [43], 'source' => 'lot 09'],
    ['name' => 'SARL PI MAKINA', 'legal_form' => null, 'address' => 'G.O.P. Mah. 79/1 Sok. n° 6, PK 10-11, 06831 Gölbaşı, Ankara', 'wilaya' => null, 'country' => 'Turquie',
        'phones' => ['+90 312 484 08 00'], 'fax' => '+90 312 484 14 36', 'emails' => ['sales@pimakina.com.tr'], 'contact' => 'GUNDOGDU Engin', 'lots' => [43], 'source' => 'lot 09'],

    // ---- Lot 2022 n° 07 : détection feu et gaz -> lot 41
    ['name' => 'EURL LAKELEC', 'legal_form' => 'EURL', 'address' => 'Centre d’affaires Al Qods, BU 8-15, n° 1046, Chéraga', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['023 13 56 92/94', '0550 55 20 32/31/37'], 'fax' => '023 13 56 93', 'emails' => ['a.lakli@lakelec.com', 'f.lakli@lakelec.com'], 'contact' => 'LAKLI Farouk', 'lots' => [41], 'source' => 'lot 07'],
    ['name' => 'MATEX SERVICES SA', 'legal_form' => 'SA', 'address' => '07, route d’Esch, L-1470 Luxembourg', 'wilaya' => null, 'country' => 'Luxembourg',
        'phones' => ['+352 26 64 92 77'], 'fax' => null, 'emails' => ['matex@matex.lu'], 'contact' => 'VERGEZ Jean', 'lots' => [41], 'source' => 'lot 07'],
    ['name' => 'INDUSTRIE SERVICES INTERNATIONAL (I.S.I)', 'legal_form' => null, 'address' => '28, route de Parchy, 02130 Fère-en-Tardenois', 'wilaya' => null, 'country' => 'France',
        'phones' => ['0 953 141 124'], 'fax' => null, 'emails' => ['isi.isi02@gmail.com'], 'contact' => 'DEVILLIERS Jean-François', 'lots' => [41], 'source' => 'lot 07'],
    ['name' => 'INPROTEC SRL', 'legal_form' => 'Srl', 'address' => 'Via Bizet 44B, 20092 Cinisello Balsamo (MI)', 'wilaya' => null, 'country' => 'Italie',
        'phones' => ['+39 02 6608 111'], 'fax' => '+39 02 6604 1334', 'emails' => ['info@inprotec.it'], 'contact' => null, 'lots' => [41], 'source' => 'lot 07'],

    // ---- Lot 2022 n° 10 : produits hydrauliques -> lot 44
    ['name' => 'SARL AQUA CONFORTHERM', 'legal_form' => 'SARL', 'address' => 'Cité 160 logements, bât. B2 n° 11', 'wilaya' => 'Mostaganem', 'country' => 'Algérie',
        'phones' => ['045 43 44 71', '0560 95 00 70/62', '045 43 46 98'], 'fax' => '045 43 44 71', 'emails' => ['aqua_confortherm@yahoo.fr'], 'contact' => 'CHOUIREF Mansour', 'lots' => [44, 49, 50], 'source' => 'lots 10, 15 et 16'],

    // ---- Lot 2022 n° 11 : bardage et couverture -> lot 45
    ['name' => 'SARL SOUIPANEL', 'legal_form' => 'SARL', 'address' => 'Zone industrielle de Sidi Khettab, lot n° 32, 48029 Sidi Khettab', 'wilaya' => 'Relizane', 'country' => 'Algérie',
        'phones' => ['046 80 29 22/24'], 'fax' => '046 80 29 19', 'emails' => ['commercial@souipanel.com'], 'contact' => 'SOUIAH Ahmed', 'lots' => [45], 'source' => 'lot 11'],
    ['name' => 'BATI COMPOS SPA', 'legal_form' => 'SPA', 'address' => 'Section 23, îlot 11, Beni Mansour, commune de Boudjellil', 'wilaya' => 'Béjaïa', 'country' => 'Algérie',
        'phones' => ['034 31 51 73/77', '0770 32 16 93'], 'fax' => '034 31 52 40', 'emails' => ['commercial@baticompos.dz'], 'contact' => 'TAZARART Faroudja', 'lots' => [45], 'source' => 'lot 11'],

    // ---- Lot 2022 n° 13 : levage et manutention -> lot 47
    ['name' => 'EURL DMAA', 'legal_form' => 'EURL', 'address' => '43, zone industrielle élargie, Oued Smar', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['0770 70 76 84'], 'fax' => '0982 40 15 47', 'emails' => ['resa.mekerri@gbh.fr'], 'contact' => 'CHERIFI Okba', 'lots' => [47], 'source' => 'lot 13'],
    ['name' => 'SARL LES FRERES FARAH', 'legal_form' => 'SARL', 'address' => 'Cité Ali Sadek n° 07, groupe 9, Bordj El Kiffan', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['0770 91 81 81', '0550 07 45 48'], 'fax' => null, 'emails' => ['amorfarah1@gmail.com', 'redhwane.kahlerras@gmail.com'], 'contact' => 'FARAH Amor', 'lots' => [47], 'source' => 'lot 13'],
    ['name' => 'BOAT LIFT S.R.L', 'legal_form' => 'Srl', 'address' => 'Via Alba-Narzole 19, 12055 Diano d’Alba', 'wilaya' => null, 'country' => 'Italie',
        'phones' => ['+39 0173 500 357'], 'fax' => null, 'emails' => ['info@boatlift.it', 'matteo.scarafiotti@boatlift.it'], 'contact' => 'SCARAFIOTTI Matteo', 'lots' => [47], 'source' => 'lot 13'],
    ['name' => 'BIETMI', 'legal_form' => null, 'address' => 'Cité 138 logements, route de Larbaâ, Bougara', 'wilaya' => 'Blida', 'country' => 'Algérie',
        'phones' => ['025 30 37 53'], 'fax' => '025 30 37 53', 'emails' => ['bietmi@hotmail.com'], 'contact' => 'GUICHENITI Abdelouahab', 'lots' => [47], 'source' => 'lot 13'],
    ['name' => 'INDUSTRIAS ELECTROMECANICAS GH S.A', 'legal_form' => 'SA', 'address' => 'Bº Salbatore s/n, 20200 Beasain (Gipuzkoa)', 'wilaya' => null, 'country' => 'Espagne',
        'phones' => ['+34 943 805 660'], 'fax' => '+34 943 888 721', 'emails' => ['dbabadji@ghcranes.com'], 'contact' => 'BABADJI Djamel', 'lots' => [47], 'source' => 'lot 13'],
    ['name' => 'SARL SAYAL CRANE SYSTEME', 'legal_form' => null, 'address' => 'Ahi Evran Organize Bölgesi, Oğuz Mah. n° 41, Sincan, Ankara', 'wilaya' => null, 'country' => 'Turquie',
        'phones' => ['+90 312 267 58 58'], 'fax' => '+90 312 254 58 69', 'emails' => ['info@sayalvinc.com'], 'contact' => 'TEKIRDAG Sabit', 'lots' => [47], 'source' => 'lot 13'],

    // ---- Lot 2022 n° 14 : soudage -> lot 48
    ['name' => 'MAISON SOUDAGE', 'legal_form' => null, 'address' => 'Cité EPLF 75 logements, locaux 4A, 5A et 6A, pavillon 1, Rouiba', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['023 86 26 46/47', '0555 61 94 95'], 'fax' => '023 86 26 51', 'emails' => ['msoudage@yahoo.fr'], 'contact' => 'CHEMMAA Ahmed', 'lots' => [48], 'source' => 'lot 14'],
    ['name' => 'EURL HOSNA KAMEL', 'legal_form' => 'EURL', 'address' => 'Cité Les Rosiers, groupe B, lot 21, SNTP El Hamiz, Dar El Beïda', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['023 85 95 70', '0558 66 86 26'], 'fax' => '023 85 95 70', 'emails' => ['chawkib@hosnasoudage.com'], 'contact' => 'BESSERIANI Chawki', 'lots' => [48], 'source' => 'lot 14'],

    // ---- Lot 2022 n° 15 : EPI -> lot 49
    ['name' => 'AFRICA PROTECTION', 'legal_form' => null, 'address' => 'Zone d’activité lot n° 03, route de Batna, BP 143 bis, 19000', 'wilaya' => 'Sétif', 'country' => 'Algérie',
        'phones' => ['036 82 24 02/397'], 'fax' => '036 82 24 01', 'emails' => ['manager@africaprotection.com', 'africaprotection@gmail.com'], 'contact' => 'ZERARGA Med Amine', 'lots' => [49], 'source' => 'lot 15'],
    ['name' => 'SARL BATIVERT', 'legal_form' => 'SARL', 'address' => 'Rue des Frères Oudahmane, local 02, lot 08, axe nouveau lycée', 'wilaya' => 'Tizi Ouzou', 'country' => 'Algérie',
        'phones' => ['026 19 85 85'], 'fax' => '026 19 94 94', 'emails' => ['info@bativert-dz.com'], 'contact' => 'HAMDI Djamel', 'lots' => [49], 'source' => 'lot 15'],
    ['name' => 'FRIKAT CONFECTION ETS HAMROUZE', 'legal_form' => 'ETS', 'address' => 'Local n° 225 A, Frikat', 'wilaya' => 'Tizi Ouzou', 'country' => 'Algérie',
        'phones' => ['023 85 66 92'], 'fax' => null, 'emails' => ['frikathamiz@outlook.fr'], 'contact' => 'HAMROUZE Nadia', 'lots' => [49], 'source' => 'lot 15'],

    // ---- Lot 2022 n° 16 : quincaillerie et outillage -> lot 50
    ['name' => 'KALTENBACH SAS', 'legal_form' => 'SAS', 'address' => '06, rue de la Plaine d’Alsace, 68520 Burnhaupt-le-Haut', 'wilaya' => null, 'country' => 'France',
        'phones' => ['+33 3 89 48 99 89'], 'fax' => '+33 3 89 48 72 04', 'emails' => ['commercial@kaltenbach.fr'], 'contact' => 'BOURSALI Amine', 'lots' => [50, 52], 'source' => 'lots 16 et 18'],
    ['name' => 'EURL PPG ALGERIE PEINTURES ET REVETEMENTS', 'legal_form' => 'EURL', 'address' => 'Zone industrielle, extension d’Oued Smar, parcelle n° 51, Oued Smar', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['0770 95 68 70'], 'fax' => null, 'emails' => ['amaouz@ppg.com'], 'contact' => 'AMAOUZ Mohand', 'lots' => [50, 54], 'source' => 'lot 16'],

    // ---- Lot 2022 n° 19 : traitement des eaux et environnement -> lot 60 (pas d'équivalent exact en 2026)
    ['name' => 'ENVEX SPA', 'legal_form' => 'SPA', 'address' => 'Lot du Lycée n° 24 B, Rouiba', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => [], 'fax' => '023 71 72 92', 'emails' => ['envex@pms.es'], 'contact' => 'HABA Sofiane', 'lots' => [60], 'source' => 'lot 19'],
    ['name' => 'METITO OVERSEAS LIMITED', 'legal_form' => 'Ltd', 'address' => 'Cité Sily, coopérative immobilière Mohamed Boudiaf n° 17, Hydra, 16016', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['023 46 97 36'], 'fax' => '021 43 61 32', 'emails' => ['metito.algeria@metito.com'], 'contact' => 'GHOBASHY Ashraf', 'lots' => [60], 'source' => 'lot 19'],
    ['name' => 'SARL IONIX ALGERIE', 'legal_form' => 'SARL', 'address' => 'Rue Hamouda Ikhlef, Sidi Rached', 'wilaya' => 'Tipaza', 'country' => 'Algérie',
        'phones' => ['0661 48 52 67'], 'fax' => null, 'emails' => ['ionixalgerie@outlook.com'], 'contact' => 'NOUAR Zoubir', 'lots' => [60], 'source' => 'lot 19'],

    // ---- Lot 2022 n° 17 : bureautique et informatique -> lot 51
    ['name' => 'SARL ALGEMATIC', 'legal_form' => 'SARL', 'address' => 'Cité Ali Sadek, local n° 01, RN 145, Hamiz, Dar El Beïda', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['0560 98 66 56'], 'fax' => '023 97 44 48', 'emails' => ['info@algematic.com'], 'contact' => 'SMAILI Salim', 'lots' => [51], 'source' => 'lot 17'],
    ['name' => 'EURL SMART LINK IT SOLUTIONS', 'legal_form' => 'EURL', 'address' => '165, coop. El Amel, Kardouna, Bir Khadem, 16000', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['0560 96 62 04'], 'fax' => '023 59 70 31', 'emails' => ['contact@smartlink-dz.com'], 'contact' => 'BOULKARA Faycal', 'lots' => [51], 'source' => 'lot 17'],
    ['name' => 'PAPETERIE AN-NASR', 'legal_form' => null, 'address' => '18, rue Aissat Idir', 'wilaya' => 'Blida', 'country' => 'Algérie',
        'phones' => ['025 21 44 54/46'], 'fax' => '025 21 44 30/11', 'emails' => ['papeteriean-nasr@hotmail.com'], 'contact' => 'KRITLI Ouatik', 'lots' => [51], 'source' => 'lot 17'],

    // ---- Lot 2022 n° 18 : pièces de rechange -> lot 52
    ['name' => 'SARL TECHNIQUE ALGERIE SERVICE (TAS)', 'legal_form' => 'SARL', 'address' => '15, boulevard Menad, Boufarik, 09400', 'wilaya' => 'Blida', 'country' => 'Algérie',
        'phones' => ['+213 25 48 42 53'], 'fax' => '+213 25 48 42 52', 'emails' => ['commercial@sarl-tas.com', 'tasmoncef@yahoo.fr'], 'contact' => 'HASSEN KHODJA Moncef', 'lots' => [52], 'source' => 'lot 18'],
    ['name' => 'ETS YAZID MESSAOUD', 'legal_form' => 'ETS', 'address' => 'Cité Les Rosiers, groupe B n° 54, Dar El Beïda', 'wilaya' => 'Alger', 'country' => 'Algérie',
        'phones' => ['0541 92 49 49'], 'fax' => null, 'emails' => ['yazidmessaoud19@gmail.com'], 'contact' => 'YAZID Messaoud', 'lots' => [52], 'source' => 'lot 18'],
];
