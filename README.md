📌 Ce qu’est Clyro
	•	Clyro est une application web de gestion de factures et de dépenses (type outil comptable simplifié mais moderne).
	•	Elle s’adresse aux freelances, indépendants et petites structures qui veulent suivre leurs revenus et dépenses de façon claire.
	•	L’app propose un dashboard clair et design, inspiré des apps modernes comme Notion, Linear, Revolut.
	•	L’objectif est de rendre la gestion simple, agréable et intelligente, avec des features d’IA pour automatiser certaines tâches (catégorisation, suggestions fiscales, rapports financiers intelligents).

⸻

⚙️ Stack technique

Frontend
	•	Next.js 15 avec App Router (React Server Components + Server Actions).
	•	TypeScript partout.
	•	TailwindCSS pour le design UI.
	•	Auth gérée via un client custom (auth-client.ts) qui communique avec le backend via fetch.
	•	Proxy Next → Core (/api/core/[...path]) pour unifier les appels backend avec cookies/session.

Backend (Core)
	•	Express.js (Node.js, TypeScript).
	•	BetterAuth pour l’authentification (avec fallback express handler).
	•	Prisma ORM connecté à PostgreSQL.
	•	Redis prévu pour la gestion de sessions/cache.
	•	API REST exposée sur http://localhost:4000.

Database
	•	PostgreSQL (local et Neon.tech pour prod).
	•	Prisma migrations organisées (prisma/migrations).
	•	Schéma avec entités principales :
	•	User
	•	Account
	•	Credential
	•	Invoice
	•	Expense
