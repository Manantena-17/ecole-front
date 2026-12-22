# API École de Formation

API REST (Laravel + MySQL + Sanctum) pour la gestion d'une école de formation en ligne :
étudiants, formateurs, cours, inscriptions, génération de description par IA et webhook de paiement.

## Installation en 5 étapes

**Prérequis** : PHP 8.2+, Composer, MySQL 8 (extensions PHP `pdo_mysql`, `mbstring`, `openssl`).

1. Installer les dépendances : `composer install`
2. Créer la configuration : `cp .env.example .env` puis `php artisan key:generate`
3. Créer une base MySQL vide nommée `ecole`, puis renseigner `DB_USERNAME` et `DB_PASSWORD` dans `.env`
4. Créer les tables et les données de test : `php artisan migrate --seed`
5. Lancer le serveur : `php artisan serve` → l'API répond sur http://127.0.0.1:8000

## Compte de test

| Email | Mot de passe |
|---|---|
| `admin@ecole.test` | `password123` |

Obtenir un token : `POST /api/v1/auth/login`, puis l'envoyer dans l'en-tête `Authorization: Bearer <token>`.

Les seeders créent 3 formateurs, 5 cours, 4 étudiants, 6 inscriptions et ce compte.

## Configuration (`.env`)

| Variable | Rôle |
|---|---|
| `DB_*` | Connexion MySQL |
| `OPENAI_API_KEY` | Clé du fournisseur d'IA. **À renseigner pour la génération de description** (sans clé valide, l'API répond 503) |
| `OPENAI_BASE_URL` | URL du fournisseur (par défaut Groq : `https://api.groq.com/openai/v1`) |
| `OPENAI_MODEL` | Nom du modèle (par défaut `openai/gpt-oss-20b`) |
| `WEBHOOK_SECRET` | Secret de signature du webhook (`secret_examen_2027` pour les tests) |

Changer de fournisseur d'IA (Groq, Google AI Studio, OpenRouter, OpenAI) ne demande que de modifier ces trois variables `OPENAI_*`, sans toucher au code.
Après toute modification de `.env` : `php artisan config:clear`.

## Documentation Swagger

- Swagger UI : http://127.0.0.1:8000/api/documentation
- Spécification : `openapi.yaml` (à la racine du projet)
- Pour tester les routes protégées : appeler `POST /auth/login`, copier `data.token`, cliquer sur **Authorize** et coller le token (sans le mot « Bearer »).

## Tests Postman

1. Importer `collection_ecole_[NomPrenom].json` et `env_dev_[NomPrenom].json`.
2. Sélectionner l'environnement **env_dev** (en haut à droite).
3. Après un `php artisan migrate:fresh --seed`, lancer le **Collection Runner** : les tests doivent tous être verts.

Le dossier **IA** appelle réellement le fournisseur : une clé valide dans `.env` est nécessaire pour qu'il soit vert.

## Endpoints

Préfixe : `/api/v1`. Toutes les réponses suivent le format `{ success, data, message }`.

| Méthode | Endpoint | Auth |
|---|---|---|
| POST | `/auth/login` | Non |
| GET | `/students` (pagination, filtre `name`) | Oui |
| POST | `/students` | Oui |
| GET / PUT / DELETE | `/students/{id}` | Oui |
| GET | `/courses` (filtre `instructor_id`, tri `sort` / `direction`) | Non |
| POST | `/courses` | Oui |
| GET | `/courses/{id}` | Non |
| PUT / DELETE | `/courses/{id}` | Oui |
| GET | `/instructors` | Non |
| POST | `/instructors` | Oui |
| GET | `/enrollments` (filtres `status`, `payment_status`) | Oui |
| POST | `/enrollments` (409 si doublon) | Oui |
| PATCH | `/enrollments/{id}/complete` | Oui |
| POST | `/courses/{id}/generate-description` | Oui |
| GET | `/courses/{id}/description` | Non |
| POST | `/webhooks/payment` | Signature |

Codes utilisés : 200, 201, 204, 401, 404, 409, 422, 503.
Pagination : `?page=1&per_page=15` (la réponse contient `meta.total`, `current_page`, `last_page`, `per_page`).

## Webhook de paiement

`POST /api/v1/webhooks/payment` vérifie l'en-tête `X-Webhook-Signature: sha256=<hmac>`,
calculé en HMAC-SHA256 sur le **corps brut** de la requête avec `WEBHOOK_SECRET`, comparé en temps constant (`hash_equals`).

| Cas | Réponse |
|---|---|
| Signature absente ou invalide | 401 `Signature invalide` |
| `payment.succeeded` pour une inscription inexistante | 404 |
| `payment.succeeded` valide | 200 `{ "success": true, "received": true }`, l'inscription passe à `payment_status = paid` et `status = active` |

## Bonus réalisé

- `DELETE /courses/{id}` renvoie **409** avec un message explicatif si le cours a des inscriptions actives.
