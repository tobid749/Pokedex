
Descripción
esta pokedex permite buscar un pokemon por nombre gracias a la pokeapi, trae los datos y los muestra por pantalla

Endpoints

- get https://pokeapi.co/api/v2/pokemon/{nombre}  
  esta sirve para buscar un pokemon por el nombre

- get https://pokeapi.co/api/v2/pokemon/{id}  
  esta sirve para buscar un pokemon por el id

- get https://pokeapi.co/api/v2/pokemon?limit=10&offset=0  
  esta sirve para buscar una lista de pokemones

- Get https://pokeapi.co/api/v2/type/{nombre}  
  esta sirve para buscar información de un tipo de pokemones

estructura del proyecto
- index.html → estructura de la página  
- styles.css → estilos  
- index.js → lógica (fetch, validaciones, dom..)  
- postman_collection.json → pruebas de la API  

Decisiones tomadas

usamos JavaScript puro porque la consigna lo pedía y entendi mejor cómo funciona fetch
separamos el codigo en funciones para que sea mas claro
agregamos validación del input, loading y manejo de errores para que la app no se rompa


Dificultades 
lo mas dificil fue entender el json de la api y encontrar donde estaban los datos que necesitaba.
también tuvimos que manejar el caso en que el pokemon no existe para evitar errores.

---

Actualización (TP Swagger)

Se agregó una API propia en /backend (Node/Express) que documenta con Swagger los
endpoints usados por esta Pokédex, más un CRUD de favoritos. El frontend ahora
llama a esa API propia en vez de pokeapi.co directamente. Ver TP_Swagger.md para
el detalle completo y cómo levantar el proyecto (npm install + npm start en
/backend, doc en http://localhost:3000/api-docs).