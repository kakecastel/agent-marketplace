# Agent Marketplace

Marketplace GitHub Copilot minimal contenant un seul plugin : `code-reviewer`.
Ce custom agent examine du code et des changements sans modifier les fichiers.

## Contenu

```text
.
├── .github/
│   ├── plugin/
│   │   └── marketplace.json
│   └── workflows/
│       └── validate-marketplace.yml
├── plugins/
│   └── code-reviewer/
│       ├── plugin.json
│       └── com.github.copilot/
│           └── agents/
│               └── code-reviewer.agent.md
└── scripts/
    └── validate-marketplace.mjs
```

## Installer le custom agent

Avec GitHub Copilot CLI :

```bash
copilot plugin marketplace add kakecastel/agent-marketplace
copilot plugin marketplace browse agent-marketplace
copilot plugin install code-reviewer@agent-marketplace
```

Dans VS Code, utilisez **Chat: Install Plugin from Source** et indiquez
`kakecastel/agent-marketplace`. L'agent devient disponible après installation
du plugin et démarrage d'une nouvelle session Copilot.

## Utiliser l'agent

Demandez à Copilot de faire une revue de code, par exemple :

> Examine les changements en cours et signale uniquement les problèmes concrets.

L'agent classe ses constats par gravité et inclut le fichier, la ligne, le risque
et une correction suggérée. Il ne modifie aucun fichier.

## Valider localement

Node.js 20 ou plus récent est nécessaire pour lancer le validateur :

```bash
node scripts/validate-marketplace.mjs
```

La même validation s'exécute automatiquement lors des push et des pull requests.

## Ajouter un plugin

1. Créez un dossier dans `plugins/` avec un `plugin.json`.
2. Pour un custom agent Copilot, ajoutez son fichier `.agent.md` dans
   `com.github.copilot/agents/` du plugin.
3. Ajoutez une entrée correspondante dans `.github/plugin/marketplace.json`.
4. Lancez le validateur et augmentez la version du plugin lors d'une publication.
