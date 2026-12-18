# CRUD de Productos con Docker Compose y MariaDB (Primary + Réplica)

## Pasos para ejecutar

1. Levantar los cuatro contenedores y esperar a que las bases estén saludables:
```sh
docker compose up -d --wait
```

2. Crear el esquema de la base de datos:
```sh
docker compose exec db-primary mariadb -u app -psecret appdb -e "source /db/schema.sql"
```

3. Abrir la interfaz web en el navegador:
`http://localhost:3000`

## API

| Método | Ruta | Cuerpo (ejemplo) | Respuesta |
|---|---|---|---|
| POST | `/products` | `{"name": "Teclado", "price": 25.5, "stock": 10}` | `201` + producto creado |
| GET | `/products` | --- | `200` + lista de productos |
| GET | `/products/1` | --- | `200` + producto |
| PUT | `/products/1` | `{"name": "Teclado Mecánico", "price": 45, "stock": 8}` | `200` + producto actualizado |
| DELETE | `/products/1` | --- | `200` + `{"deleted": true, "id": 1}` |

## Verificar datos en la base principal

```sh
docker compose exec db-primary mariadb -u app -psecret appdb -e "SELECT * FROM products;"
```

## Verificar datos en la réplica

```sh
docker compose exec db-replica mariadb -u app -psecret appdb -e "SELECT * FROM products;"
```

## Arquitectura

| Contenedor | Imagen | Tecnología | Puerto |
|---|---|---|---|
| frontend | imagen propia (`nginx:alpine`) | HTML / Vanilla JS | 3000 |
| backend | imagen propia (`node:22-alpine`) | Node.js + Express | 8080 |
| db-primary | `mariadb:11` | MariaDB (primaria) | 3306 |
| db-replica | `mariadb:11` | MariaDB (réplica) | 3307 |