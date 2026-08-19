# Singinvoice

Singinvoice was developed as a course project for the Internet Technologies and Web Services course at Singidunum University. It is a lightweight application for managing customers, products, services, and itemized invoices, with support for company settings, PDF downloads, and printing.

## Run with Docker

Docker is the recommended way to run the complete application.

```bash
docker compose up --build -d
```

Open the application at <http://localhost:3000>.

The services use these ports:

- Frontend: `3000`
- Backend API: `4000`
- MySQL: `3306`

Stop the application without deleting database data:

```bash
docker compose down
```

Reset the database and import the included SQL dump again:

```bash
docker compose down -v
docker compose up --build -d
```

The reset command permanently deletes the Docker database volume.

## Local development

Requirements:

- Node.js 20.9 or newer
- npm 10 or newer
- MySQL 8

Install dependencies:

```bash
npm install
```

Create the environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Import the database dump and start both applications:

```bash
mysql -u root -p < database/invoice_management_dump.sql
npm run db:generate
npm run dev
```

Useful commands:

```bash
npm run build
npm test
npm run db:seed
```

## License

Singinvoice is licensed under the MIT License. See [LICENSE](LICENSE).
