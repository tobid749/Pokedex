Parte 1 investigacion y pruebas con postman

usamos la api "pokeapi"
url:
https://pokeapi.co/api/v2/

esta api es la que sirve para obtener informaciones de pokemones, tipos, habilidades, etc.


como se dedujo la estructura de las urls?

mirandolas nos dimos cuenta de que todas las urls empiezan con:
  https://pokeapi.co/api/v2/
y despues se agrega lo que se quiere buscar como por ejemplo
   "pokemon/"
   "type/"
 y despues de eso se puede poner:
  un nombre ejemplo: /pokemon/pikachu
  un id  ejemplo: /pokemon/25

tambien se pueden usar parametros como limit que limitan los resultados


 1.obtener un pokemon por nombre

url:
https://pokeapi.co/api/v2/pokemon/pikachu
metodo:
get
status:
200 ok
json:
devuelve un objeto con muchos datos como:
- id
- name
- height...
necesitamos mostrar:
- name
- imagen (sprites)
- types
- weight
- height
entonces consigue mostrar toda la info gracias al nombre

2. obtener un pokemon por id
url:
https://pokeapi.co/api/v2/pokemon/25
metodo:
get
status:
200 ok
json:
es igual al anterior, solo que se busca por numero en vez de nombre
devuelve un pokemon usando su id

3. obtener lista de pokemones
url:
https://pokeapi.co/api/v2/pokemon?limit=10&offset=0
metodo:
get
status:
200 ok
json:
devuelve:
- count
- next
- previous
- results
results tiene name y url y esto sirve para traer varios pokemones

4. obtener informacion de un tipo
url:
https://pokeapi.co/api/v2/type/electric
metodo:
get
status:
200 ok
json:
devuelve info del tipo por ejemplo:
- name
- pokemon
- damage
sirve para ver datos de un tipo y que pokemones son de ese tipo

5. error intencional

Url:
https://pokeapi.co/api/v2/pokemon/pokemon-inexistente
metodo:
get
status:
404 not found
esto pasa cuando el recurso no existe, en este caso la api no devuelve un pokemon valido y en la app hay que mostrar un error tipo:
"no se encontro el pokemon"

Conclusion

con esto se entendio que:
- la api es facil de usar
- las urls son simples
- se puede buscar por nombre o id
- devuelve todo en json
- hay que saber manejar errores como el 404