# TaskManager

Application REST de gestion des tâches développée avec **Node.js** et **Express**, intégrant un processus CI/CD basé sur **Git, GitHub, Jenkins et Docker**.

## 1. Présentation du projet

TaskManager est une API REST qui permet de consulter la liste des tâches, récupérer une tâche par son identifiant et ajouter de nouvelles tâches.

Le projet met en pratique les principes DevOps à travers l'intégration continue, les tests automatisés et la conteneurisation avec Docker.

## 2. Technologies utilisées

- **Node.js** : environnement d'exécution JavaScript.
- **Express.js** : framework pour développer l'API REST.
- **Git et GitHub** : gestion du code source et des versions.
- **Jenkins** : automatisation du pipeline CI/CD.
- **Docker** : conteneurisation de l'application.

## 3. Structure du projet

```text
TaskManager/
├── src/
├── tests/
│   └── smoke-test.js
├── artifacts/                 # Généré automatiquement par Jenkins
│   ├── smoke-test.txt
│   └── pipeline-report.txt
├── Dockerfile
├── .dockerignore
├── .gitignore
├── Jenkinsfile
├── package.json
├── package-lock.json
└── README.md
```

**Remarque :** Le dossier `artifacts/` est créé automatiquement pendant l'exécution du pipeline Jenkins. Il contient les résultats du Smoke Test et le rapport du pipeline. Ces fichiers sont archivés comme artefacts Jenkins.

## 4. Installation et lancement

Cloner le dépôt :

```bash
git clone https://github.com/mahaklii/TaskManager.git
cd TaskManager
```

Installer les dépendances :

```bash
npm ci
```

Lancer l'application :

```bash
npm start
```

Pour le mode développement :

```bash
npm run dev
```

L'application utilise le port `3000` par défaut.

## 5. Endpoints de l'API

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/health` | Vérifier l'état de l'application |
| GET | `/api/tasks` | Consulter la liste des tâches |
| GET | `/api/tasks/:id` | Récupérer une tâche par son identifiant |
| POST | `/api/tasks` | Ajouter une nouvelle tâche |

Exemple de données JSON pour ajouter une tâche :

```json
{
  "title": "Test CI/CD",
  "status": "To Do"
}
```

## 6. Tests automatisés

Exécuter les tests :

```bash
npm test
```

Le Smoke Test vérifie le bon fonctionnement de l'application en envoyant une requête HTTP `GET` vers l'endpoint `/health`.

Il vérifie notamment :

- Le code de réponse HTTP `200`.
- La présence du statut `"Passed"` dans la réponse JSON.

Si les vérifications réussissent, le résultat affiché est :

```text
SMOKE TEST: PASSED
```

## 7. Docker

Construire l'image Docker :

```bash
docker build -t task-manager:test .
```

Lancer un conteneur :

```bash
docker run -d --name task-manager-test -p 3005:3000 task-manager:test
```

Tester l'endpoint `/health` :

```text
http://localhost:3005/health
```

Arrêter et supprimer le conteneur :

```bash
docker rm -f task-manager-test
```

## 8. Intégration et déploiement continus (CI/CD)

Le projet utilise Jenkins pour automatiser les processus CI/CD à travers trois types de pipelines :

### 8.1 Pipeline Pull Request vers dev

Exécuté dans le contexte d'une Pull Request proposant des modifications vers la branche `dev`.

Objectifs :

- Récupérer le code source.
- Installer les dépendances.
- Construire les images Docker avec Node.js 22 et Node.js 24 en parallèle.
- Lancer le conteneur Docker.
- Exécuter le Smoke Test sur `/health`.
- Archiver les artefacts et nettoyer le conteneur.

### 8.2 Pipeline Push sur dev

Exécuté lors d'un Push sur la branche `dev`.

Il exécute les étapes de vérification, de construction Docker, de Smoke Test, d'archivage des artefacts et de nettoyage.

### 8.3 Pipeline Release par Tag vX.Y.Z

Exécuté lors de la création d'un Tag de version, par exemple `v1.0.0`.

Il exécute les étapes de validation, de construction des images Docker, de Smoke Test, d'archivage des résultats et de nettoyage.

### Étapes communes du pipeline

1. Checkout
2. Setup
3. Parallel Builds (Node.js 22 et Node.js 24)
4. Run Docker
5. Smoke Test
6. Archive Artifacts
7. Cleanup

Le fichier `Jenkinsfile` contient la définition du pipeline Jenkins.

## 9. Objectif du projet

Ce projet a pour objectif de mettre en pratique les outils DevOps, de comprendre le fonctionnement de l'intégration continue et du déploiement continu, et d'automatiser les tests et la conteneurisation d'une API REST.
