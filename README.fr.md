# CivSwitchLDN

> [!IMPORTANT]
> **[CivSwitch](https://github.com/Gezine/CivSwitch) est un exploit de [Gezine](https://github.com/Gezine).** Ce projet le délivre via le sans-fil local (LDN) :heart:.

> [!NOTE]
> Flux minimal : bascule réseau + injection LDN + livraison dans le lobby Civilization VII. Pas d'installateur persistant, pas de transfert UDP d'installateur, pas d'attente ni de découverte du loader.


https://github.com/user-attachments/assets/c096736b-77be-4f6f-958a-2359e724835a


[English](README.md) | **Français**

## Prérequis

- **L'édition physique Switch 1 de Civilization VII, version 1.0.0**. Voir [CivSwitch](https://github.com/Gezine/CivSwitch#readme) pour la compatibilité avec le firmware de la console.
- Un **vrai système Linux** (*WSL n'est pas pris en charge pour l'instant*).
- Node.js 18+, Python 3.12+ avec `venv`, et `setcap` (`libcap2-bin` sur Debian/Ubuntu).
- Une Switch 2, **sur le même réseau Wi-Fi que le système Linux**.
- **Vos propres `prod.keys`, dumpées depuis votre propre Switch 1.** Placez le fichier à la racine du dépôt avant de lancer.

## Utilisation

### 1. Installer les dépendances une fois

```sh
npm install
```

L'installation peut demander `sudo` pour accorder les permissions réseau à l'assistant Python.

### 2. Préparer le jeu

Sur la Switch, ouvrez Civilization VII puis :
1. Allez dans **MULTIPLAYER**
2. Choisissez **WIRELESS**
3. Créez une partie *(appui sur le stick droit)*
4. Hébergez un lobby *(bouton +)*

### 3. Lancer

> [!IMPORTANT]
> NetworkManager désactive temporairement toutes les connexions gérées pendant que le payload transite par LDN. Une fois la livraison terminée, le script ferme LDN et restaure la connexion Wi-Fi précédente. Reconnectez le Wi-Fi manuellement s'il ne revient pas.

Laissez le lobby ouvert, puis lancez :

```sh
npm start
```

Votre mot de passe `sudo` peut être demandé pour contrôler NetworkManager si votre session sudo a expiré.

La sortie affiche les étapes de connexion et de livraison, avec des avertissements et erreurs si besoin. Pour les traces de paquets et le diagnostic : `npm start -- --verbose`.

### Envoyer des payloads JS (optionnel)

Une fois le Remote JS Loader actif sur la console (`Awaiting payload` affiché à l'écran, port TCP `9026`), vous pouvez envoyer un fichier JS à l'IP affichée par la console :

```sh
node send_payload.js <ip-console> payloads/helloworld.js
```

Le fichier JS est optionnel (par défaut : `payloads/helloworld.js`), tout comme le troisième argument pour le port (par défaut : `9026`).

## Fonctionnement

[run.js](run.js) gère la séquence :

1. Compresse [payloads/core.js](payloads/core.js) en messages de chat via [compress.js](compress.js).
2. Libère temporairement le Wi-Fi pour LDN, scanne les réseaux LDN à proximité, se connecte à l'hôte choisi, rejoint le lobby Civilization VII et envoie les messages.
3. Ferme LDN et restaure le réseau.

## Options

```text
--keys <fichier>       Votre fichier prod.keys (par défaut : ./prod.keys)
--phy <radio>          Radio Wi-Fi (détectée automatiquement s'il n'y en a qu'une)
--ifname <nom>         Interface LDN temporaire (par défaut : civ7-ldn)
--host <mac>           MAC de l'hôte LDN si plusieurs réseaux sont trouvés
--chat-delay <ms>      Délai entre les messages de chat en ms (par défaut : 10)
--handshake-scale <n>  Multiplie les délais du handshake par n (par défaut : 1.0)
--verbose              Affiche les traces de paquets et les diagnostics
--help                 Affiche un résumé des options
```

## Dépannage

Utilisez `--verbose` pour voir la trace horodatée de tous les paquets échangés avec le lobby :

```sh
npm start -- --verbose
```

Si l'exploit échoue sur votre matériel, essayez de ralentir le handshake avec `--handshake-scale` (par défaut : 1.0). Par exemple, `3` triple les délais entre les messages de registration :

```sh
npm start -- --handshake-scale 3
```

Vous pouvez ajuster le délai entre les messages de chat (par défaut : 10 ms) :

```sh
npm start -- --chat-delay 50
```

## Structure du projet

```text
run.js                   # Flux principal (préparation, bascule réseau, injection LDN)
compress.js              # Compression du payload pour le chat
send_payload.js          # Envoi manuel optionnel d'un payload JS
bash/                    # Scripts Linux (setup, réseau...)
payloads/                # Exploit de Gezine et payload d'exemple
ldn/                     # Client LDN, protocole et transport du jeu
LICENSES/                # Licences originales des composants amont
THIRD_PARTY_NOTICES.md   # Origines des fichiers réutilisés et périmètre des licences
```

## Licences

CivSwitchLDN en tant qu'application combinée, ainsi que le code original contribué par ItsNerisma, sont sous **GNU GPL version 3 uniquement (`GPL-3.0-only`)**. Voir [LICENSE](LICENSE). Copyright (c) 2026 ItsNerisma.

Les fichiers réutilisés de CivSwitch conservent **la licence MIT et le copyright de Gezine** ; ils restent disponibles séparément sous MIT. La **bibliothèque LDN de Kinnay (Yannik Marchand)** est une dépendance GPLv3. Voir [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) pour les origines, adaptations et avis amont conservés.

Lors d'une redistribution, incluez sa licence et les avis tiers. Les distributions binaires ou groupées doivent également fournir l'accès au code source complet correspondant selon les termes GPLv3, y compris les dépendances GPL incluses et les scripts nécessaires à la compilation et à l'installation. Le logiciel est fourni sans garantie ; voir les textes de licence pour les détails.

## Crédits

- **[Gezine](https://github.com/Gezine)** pour [CivSwitch](https://github.com/Gezine/CivSwitch), l'exploit et le Remote JS Loader. Les fichiers réutilisés renvoient à [leur version source](https://github.com/Gezine/CivSwitch/tree/3238a3e3340fd19a9dbd5cde56f3b50f9bc5d97f).
- **[Kinnay](https://github.com/kinnay)** pour la [bibliothèque LDN](https://github.com/kinnay/LDN), utilisée comme dépendance Python sous GPL-3.0.
