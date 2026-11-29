.PHONY: run test lint format seed stop

## Build and start the app + PostgreSQL (one command, see README).
run:
	docker compose up --build

## Stop and remove the containers (data volume is kept).
stop:
	docker compose down

## Lint, typecheck, and run the unit/integration test suite.
test:
	npm run lint && npm run typecheck && npm test

## Lint only.
lint:
	npm run lint

## Format every file with Prettier.
format:
	npm run format

## Create one admin account (prints its password once).
seed:
	npm run db:seed
