# Exo Docker — Angular · NestJS · PostgreSQL

Application de base (une liste de tâches) composée de trois briques :

| Brique     | Techno        | Dossier     | Port par défaut |
| ---------- | ------------- | ----------- | --------------- |
| Front      | Angular 22    | `frontend/` | 4200 (dev)      |
| API        | NestJS 12     | `backend/`  | 3000            |
| Base       | PostgreSQL 17 | —           | 5432            |

Le code applicatif est complet et fonctionnel. L'exercice consiste à écrire
les fichiers Docker ; une correction est fournie dans ce dépôt (voir
[Correction](#correction) en bas de page).

## Comment l'application fonctionne

```
Navigateur ──> Front (Angular) ──/api/*──> API (NestJS) ──> PostgreSQL
```

- Le front appelle toujours l'API en **chemin relatif** : `/api/tasks`,
  `/api/health`. Il ne connaît jamais l'adresse du backend.
  - En dev, le serveur Angular fait proxy de `/api` vers le backend
    (`frontend/proxy.conf.js`). La cible se règle avec la variable
    d'environnement `API_URL` (défaut : `http://localhost:3000`).
  - En prod, il n'y a plus de serveur Angular : le build produit des
    fichiers statiques dans `frontend/dist/frontend/browser`. À vous de les
    servir et d'acheminer `/api` vers le backend.
- L'API écoute sur `PORT` (défaut `3000`) et préfixe toutes ses routes par
  `/api`. Les tables sont créées automatiquement au démarrage.
- `GET /api/health` répond `{"status":"ok","database":"up",...}` quand l'API
  **et** la base sont joignables : pratique pour vérifier votre travail.

### Variables d'environnement du backend

| Variable      | Défaut      | Rôle                         |
| ------------- | ----------- | ---------------------------- |
| `PORT`        | `3000`      | Port d'écoute de l'API       |
| `DB_HOST`     | `localhost` | Hôte PostgreSQL              |
| `DB_PORT`     | `5432`      | Port PostgreSQL              |
| `DB_USER`     | `postgres`  | Utilisateur                  |
| `DB_PASSWORD` | `postgres`  | Mot de passe                 |
| `DB_NAME`     | `app`       | Nom de la base               |
| `NODE_ENV`    | —           | `production` en prod         |

### Commandes utiles

| Dossier     | Commande            | Effet                                     |
| ----------- | ------------------- | ----------------------------------------- |
| `backend/`  | `npm ci`            | Installe les dépendances                  |
| `backend/`  | `npm run start:dev` | API avec redémarrage à chaque changement  |
| `backend/`  | `npm run build`     | Compile dans `dist/`                      |
| `backend/`  | `node dist/main.js` | Lance l'API compilée                      |
| `frontend/` | `npm ci`            | Installe les dépendances                  |
| `frontend/` | `npm start`         | Serveur de dev (`ng serve`) sur le 4200   |
| `frontend/` | `npm run build`     | Build de prod dans `dist/frontend/browser`|

Version de Node utilisée : 24.

## L'exercice

### 1. Environnement de développement

Un `docker compose` qui lance les trois services, pour qu'un nouveau
développeur n'ait besoin que de Docker sur sa machine.

- [ ] Le front est accessible sur http://localhost:4200 et affiche
      « API : ok » et « Base de données : up ».
- [ ] On peut ajouter une tâche et elle est toujours là après un
      redémarrage des conteneurs.
- [ ] Modifier un fichier du front **ou** du back sur sa machine se
      répercute dans le conteneur sans reconstruire l'image.
- [ ] Le backend ne démarre qu'une fois la base prête.

### 2. Environnement de production

Un second `docker compose`, avec des images autonomes prêtes à être
déployées.

- [ ] Aucun code source monté : tout est dans les images.
- [ ] Les images finales ne contiennent ni les sources TypeScript ni les
      dépendances de développement (build multi-étapes).
- [ ] Le front est servi sous forme de fichiers statiques par un serveur
      web, qui achemine aussi `/api` vers le backend.
- [ ] Un seul port est publié sur la machine hôte ; la base et l'API ne
      sont pas accessibles directement de l'extérieur.
- [ ] Aucun mot de passe en dur dans les fichiers.
- [ ] Les conteneurs ne tournent pas en `root` quand c'est évitable et
      redémarrent seuls en cas de crash.

### Pour aller plus loin

- Comparer la taille des images de dev et de prod, et expliquer l'écart.
- Ajouter des `healthcheck` sur chaque service.
- Rafraîchir la page sur une route Angular inexistante côté serveur
  (ex. `/une/route`) ne doit pas renvoyer de 404.

## Correction

Le premier commit du dépôt contient l'énoncé seul, sans fichier Docker.
La correction ajoute :

| Fichier                                         | Rôle                                         |
| ----------------------------------------------- | -------------------------------------------- |
| `docker-compose.dev.yml`                        | Les trois services en dev, code monté        |
| `backend/Dockerfile.dev`, `frontend/Dockerfile.dev` | Images de dev                            |
| `docker-compose.prod.yml`                       | Les trois services en prod                   |
| `backend/Dockerfile`, `frontend/Dockerfile`     | Images de prod multi-étapes                  |
| `frontend/nginx.conf`                           | Fichiers statiques + reverse proxy `/api`    |
| `backend/.dockerignore`, `frontend/.dockerignore` | Fichiers exclus du contexte de build     |

```bash
# Dev : http://localhost:4200
docker compose -f docker-compose.dev.yml up --build

# Prod : http://localhost:8080 (le mot de passe de la base est obligatoire)
DB_PASSWORD=un-vrai-mot-de-passe docker compose -f docker-compose.prod.yml up --build -d
```
