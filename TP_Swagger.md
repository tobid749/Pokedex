# Trabajo Práctico: Documentación de una API con Swagger

## 1. Selección y análisis de la API

**Proyecto seleccionado:** Mini Pokédex (TP anterior de la materia).

**Descripción:** aplicación web que permite buscar un Pokémon por nombre y muestra su
imagen, tipo(s), peso y altura. Originalmente el frontend (`Index.html` + `Index.js`)
llamaba directo a la API externa **PokeAPI** (`https://pokeapi.co/api/v2/`) con `fetch`.

**Tipo de API:** para este TP se construyó una **API propia** (`/backend`, Node.js +
Express) que:

- actúa como **proxy documentado** sobre los endpoints de PokeAPI que ya usaba el
  proyecto (búsqueda por nombre/ID, listado paginado, info de tipos), y
- agrega un **CRUD propio** en memoria para gestionar una lista de Pokémon favoritos
  (necesario para poder mostrar operaciones POST/PUT/DELETE reales, algo que la sola
  consulta de solo-lectura a PokeAPI no permitía).

El frontend se actualizó para llamar a esta API propia en lugar de pokeapi.co
directamente (mismo formato de respuesta, cero cambios de lógica en `Index.js` salvo
la URL base).

**URL base de la API (propia):** `http://localhost:3000/api`

### Listado de endpoints documentados

| Método | Endpoint                     | Descripción                                                    |
|--------|-------------------------------|-----------------------------------------------------------------|
| GET    | `/api/pokemon/:nombreOrId`   | Obtiene un Pokémon por nombre o ID (proxy sobre PokeAPI)         |
| GET    | `/api/pokemon`               | Lista Pokémon de forma paginada (`limit`, `offset`)              |
| GET    | `/api/tipo/:nombre`          | Obtiene información de un tipo de Pokémon                        |
| GET    | `/api/favoritos`             | Lista los Pokémon marcados como favoritos                       |
| POST   | `/api/favoritos`             | Agrega un Pokémon a favoritos (valida que exista en PokeAPI)     |
| PUT    | `/api/favoritos/:nombre`     | Actualiza la nota de un favorito existente                      |
| DELETE | `/api/favoritos/:nombre`     | Elimina un Pokémon de la lista de favoritos                     |

## 2. Justificación de la API elegida

Se reutilizó el TP de la Pokédex porque ya tenía una integración real con una API
externa (PokeAPI) y una necesidad concreta de mostrar datos (nombre, imagen, tipos,
peso, altura). Para cumplir con la consigna de Swagger —que requiere código Express
real para que `swagger-autogen` pueda escanear las rutas— se envolvió esa
funcionalidad en una API propia, y se sumó el módulo de favoritos para tener
operaciones de escritura (POST/PUT/DELETE) que la Pokédex original no tenía.

## 3. Implementación de Swagger

- **Librerías:** `swagger-autogen` (generación de la spec) y `swagger-ui-express`
  (interfaz interactiva), tal como se vio en clase.
- **`backend/app.js`:** servidor Express con las 7 rutas de la tabla anterior. Cada
  ruta tiene comentarios `#swagger.*` (tags, description, parameters, responses) que
  `swagger-autogen` lee para enriquecer la documentación generada.
- **`backend/swagger.js`:** script de configuración (`info`, `host`, `tags`,
  `definitions` de los modelos `Favorito`, `NuevoFavorito` y `Error`). Al ejecutarse
  genera `swagger_output.json` y luego levanta el servidor (mismo patrón que el
  ejemplo de la cátedra).
- **Ruta de documentación:** `app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerFile))`.
- El servidor además sirve el frontend original (`Index.html`, `Styles.css`,
  `Index.js`) con `express.static`, de forma que todo el proyecto (app + API +
  documentación) corre con un solo `node app.js`.

### Modelos documentados

**Favorito** (respuesta de GET/POST/PUT `/api/favoritos`):

```json
{
  "nombre": "pikachu",
  "nota": "Mi Pokémon inicial",
  "fechaAgregado": "2026-09-04T12:00:00.000Z"
}
```

| Propiedad      | Tipo   | Descripción                                      |
|----------------|--------|---------------------------------------------------|
| `nombre`       | string | Nombre del Pokémon (clave del favorito)            |
| `nota`         | string | Comentario opcional del usuario sobre el favorito  |
| `fechaAgregado`| string (date-time) | Fecha en que se agregó a favoritos     |

**NuevoFavorito** (body esperado por POST `/api/favoritos`):

```json
{
  "nombre": "pikachu",
  "nota": "Mi Pokémon inicial"
}
```

**Error** (respuesta de error genérica):

```json
{ "error": "Descripción del error ocurrido" }
```

## 4. Códigos de respuesta documentados

| Código | Cuándo ocurre                                                            |
|--------|---------------------------------------------------------------------------|
| 200    | Operación exitosa (GET, PUT, DELETE)                                       |
| 201    | Favorito creado (POST `/api/favoritos`)                                    |
| 400    | Body inválido (POST sin `nombre`)                                          |
| 404    | Pokémon/tipo inexistente en PokeAPI, o favorito inexistente (PUT/DELETE)   |
| 409    | El Pokémon ya estaba en la lista de favoritos (POST duplicado)             |
| 500    | Error al consultar PokeAPI o error interno del servidor                    |

## 5. Problemas encontrados y solución

- **`swagger-autogen` necesita rutas Express reales para escanear.** El proyecto
  original no tenía backend (llamaba a pokeapi.co directo desde el navegador). Se
  resolvió creando `/backend` con un servidor Express que expone y documenta los
  endpoints.
- **Conflicto de nombres de archivo en Windows.** El frontend ya tenía un
  `Index.js` en la raíz; el patrón de las slides usa `index.js` como entry point del
  backend. Para evitar la colisión (Windows es case-insensitive) se puso el backend
  en su propia carpeta (`/backend/app.js`), separado del frontend.
- **No había operaciones de escritura para probar POST/PUT/DELETE.** Se agregó el
  CRUD de favoritos en memoria, con validación de que el Pokémon exista de verdad en
  PokeAPI antes de guardarlo (evita favoritos "inválidos").
- **Mantener el frontend funcionando sin reescribirlo.** Los endpoints GET de
  proxy devuelven el JSON de PokeAPI *sin modificar*, así que sólo hubo que cambiar
  la constante `URL_BASE` en `Index.js` (de `https://pokeapi.co/api/v2/pokemon/` a
  `/api/pokemon/`); el resto de la lógica (parseo de tipos, peso, altura, manejo de
  errores) no cambió.

## 6. Evidencia de pruebas realizadas

Pruebas ejecutadas contra el servidor local (`http://localhost:3000`) antes de la
entrega. Adjuntar además capturas de pantalla de `http://localhost:3000/api-docs`
mostrando: la interfaz principal, cada endpoint expandido, y el resultado de
"Try it out" para completar la evidencia visual pedida en el punto 7 de la consigna.

**GET simple** — `GET /api/pokemon/pikachu` → `200 OK`, devuelve el JSON completo del
Pokémon (name, sprites, types, weight, height, etc.).

**GET con parámetro inválido (404)** — `GET /api/pokemon/no-existe` →
```json
{"error":"No se encontró el Pokémon \"no-existe\"."}
```
`status: 404`

**GET con query params** — `GET /api/pokemon?limit=3&offset=0` → `200 OK`:
```json
{"count":1351,"next":"https://pokeapi.co/api/v2/pokemon?offset=3&limit=3","previous":null,
 "results":[{"name":"bulbasaur","url":"..."},{"name":"ivysaur","url":"..."},{"name":"venusaur","url":"..."}]}
```

**GET tipo** — `GET /api/tipo/electric` → `200 OK`, devuelve el detalle del tipo.

**POST (crear favorito)** — `POST /api/favoritos` con body
`{"nombre":"pikachu","nota":"mi inicial"}` →
```json
{"nombre":"pikachu","nota":"mi inicial","fechaAgregado":"2026-09-04T12:44:31.241Z"}
```
`status: 201`

**POST duplicado** → `409` — `{"error":"\"pikachu\" ya está en favoritos."}`

**POST sin nombre** → `400` — `{"error":"El campo \"nombre\" es obligatorio."}`

**POST con Pokémon inexistente** → `404` —
`{"error":"No se encontró el Pokémon \"no-existe-pokemon\"."}`

**GET favoritos** — `GET /api/favoritos` → `200 OK`,
`[{"nombre":"pikachu","nota":"mi inicial","fechaAgregado":"..."}]`

**PUT (actualizar nota)** — `PUT /api/favoritos/pikachu` con body `{"nota":"actualizado"}` →
`200 OK`, `{"nombre":"pikachu","nota":"actualizado","fechaAgregado":"..."}`

**PUT sobre favorito inexistente** → `404` —
`{"error":"\"no-existe\" no está en la lista de favoritos."}`

**DELETE** — `DELETE /api/favoritos/pikachu` → `200 OK`,
`{"mensaje":"Favorito eliminado.","favorito":{...}}`

**DELETE repetido (ya eliminado)** → `404` —
`{"error":"\"pikachu\" no está en la lista de favoritos."}`

Todas las solicitudes se ejecutaron correctamente, los datos enviados fueron los
esperados y los códigos HTTP devueltos coinciden con lo documentado en Swagger.

## 7. Acceso al proyecto

```bash
cd backend
npm install
npm run generate-docs   # regenera swagger_output.json y levanta el servidor
# o, si ya existe swagger_output.json:
npm start
```

- Frontend (Pokédex): `http://localhost:3000/`
- API propia: `http://localhost:3000/api/...`
- Documentación Swagger (interactiva, "Try it out"): **`http://localhost:3000/api-docs`**

## 8. Desafío adicional realizado

Del punto 9 (opcional) se implementó:

- **Organización de endpoints mediante tags** (`Pokemon`, `Tipos`, `Favoritos`).
- **Documentación de distintas respuestas según el resultado** de la operación (200,
  201, 400, 404, 409, 500 según corresponda a cada endpoint).
- **Documentación de modelos** (`Favorito`, `NuevoFavorito`, `Error`) vía
  `definitions` en `swagger.js`.
