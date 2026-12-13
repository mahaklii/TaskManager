# TaskManager

Application de gestion des tâches développée avec **Node.js** et **Express**, avec une démarche CI/CD utilisant **Git, GitHub, Jenkins et Docker**.

## 1. Présentation du projet

TaskManager est une API REST permettant de gérer des tâches. Elle offre des fonctionnalités pour consulter les tâches, récupérer une tâche par son identifiant et ajouter de nouvelles tâches.

Le projet intègre également Docker pour la conteneurisation et Jenkins pour l'automatisation du processus CI/CD.

## 2. Technologies utilisées

- Node.js
- Express.js
- Git et GitHub
- Jenkins
- Docker
- JavaScript

## 3. Structure du projet

```text
TaskManager/
├── src/
├── tests/
├── Dockerfile
├── .dockerignore
├── .gitignore
├── Jenkinsfile
├── package.json
├── package-lock.json
└── README.md
```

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

L'API utilise le port `3000`.

## 5. Endpoints de l'API

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/health` | Vérifier l'état de l'API |
| GET | `/api/tasks` | Récupérer toutes les tâches |
| GET | `/api/tasks/:id` | Récupérer une tâche par ID |
| POST | `/api/tasks` | Ajouter une nouvelle tâche |

### Exemple de requête POST

```json
{
  "title": "Test CI/CD",
  "status": "To Do"
}
```

## 6. Tests

Exécuter les tests automatisés :

```bash
npm test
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

Tester l'API :

```text
http://localhost:3005/health
```

Supprimer le conteneur après le test :

```bash
docker rm -f task-manager-test
```

## 8. Intégration et déploiement continus (CI/CD)

Le projet utilise Jenkins pour automatiser les étapes du pipeline CI/CD, notamment :

- La récupération du code source depuis GitHub.
- L'exécution des tests.
- La construction de l'image Docker.
- La vérification de l'application.

Le fichier `Jenkinsfile` définit le pipeline d'automatisation.

## 9. Objectif du projet

Ce projet a pour objectif de mettre en pratique les outils DevOps et de comprendre l'intégration continue, les tests automatisés et la conteneurisation d'une application.
