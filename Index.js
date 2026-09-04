

// url de la API.
// Antes se llamaba directo a la PokeAPI (https://pokeapi.co/api/v2/pokemon/).
// Ahora se llama a nuestra propia API (backend/app.js), que hace de proxy
// documentado con Swagger y devuelve exactamente el mismo JSON.
const URL_BASE = "/api/pokemon/";


// Traemos los elementos del HTML para poder modificarlos desde JS.
const formularioPokemon = document.getElementById("formularioPokemon");
const inputPokemon = document.getElementById("inputPokemon");


const loading = document.getElementById("loading");
const error = document.getElementById("error");
const resultado = document.getElementById("resultado");


const nombrePokemon = document.getElementById("nombrePokemon");
const imagenPokemon = document.getElementById("imagenPokemon");
const tiposPokemon = document.getElementById("tiposPokemon");
const pesoPokemon = document.getElementById("pesoPokemon");
const alturaPokemon = document.getElementById("alturaPokemon");






// Muestra el cartel de carga


function mostrarLoading() {
    loading.classList.remove("oculto");
}






// no muestra el cartel de carga


function ocultarLoading() {
    loading.classList.add("oculto");
}




// muestra un mensaje de error


function mostrarError(mensaje) {
    error.textContent = mensaje;
    error.classList.remove("oculto");
}




// no muestra el mensaje de error


function ocultarError() {
    error.textContent = "";
    error.classList.add("oculto");
}






// muestra los resultados


function mostrarResultado() {
    resultado.classList.remove("oculto");
}






// Oculta los datos del Pokémon


function ocultarResultado() {
    resultado.classList.add("oculto");
}






// Limpia errores y resultados


function limpiarPantalla() {
    ocultarError();
    ocultarResultado();
}






// valida que el usuario haya escrito algo


function validarInput(valor) {
    const texto = valor.trim();


    // Si está vacío, mostramos error y devolvemos un false
    if (texto === "") {
        mostrarError("Por favor, escribí el nombre de un Pokémon.");
        return false;
    }


    return true;
}






// pasa el texto a minúscula y saca espacios


function normalizarNombre(nombre) {
    return nombre.trim().toLowerCase();
}




// convierte el array de tipos en un string
function obtenerTipos(arrayTipos) {
    return arrayTipos.map(function(item) {
        return item.type.name;
    }).join(", ");
}




// la API devuelve el peso en otra medida de peso
// lo pasamos a kilos para mostrarlo mejor
function convertirPeso(peso) {
    return (peso / 10) + " kg";
}




// la API devuelve la altura en otra medida de altura
// lo pasamos a metros para mostrarlo mejor
function convertirAltura(altura) {
    return (altura / 10) + " m";
}




// muestra los datos del pokemon en el HTML
function mostrarPokemon(data) {
    // nombre
    nombrePokemon.textContent = data.name;


    // foto
    imagenPokemon.src =
        data.sprites.other["official-artwork"].front_default ||
        data.sprites.front_default;


    imagenPokemon.alt = "Imagen de " + data.name;


    // tipos
    tiposPokemon.textContent = obtenerTipos(data.types);


    // peso y altura
    pesoPokemon.textContent = convertirPeso(data.weight);
    alturaPokemon.textContent = convertirAltura(data.height);


    // mostramos la tarjeta del pokemón
    mostrarResultado();
}




// Hace la petición a la API con fetch y busca al pokemon
async function buscarPokemon(nombre) {
    // Armamos la URL final
    const url = URL_BASE + nombre;


    try {
        // mostramos el cartel de carga
        mostrarLoading();


        // hacemos la petición
        const response = await fetch(url);


        // si la respuesta da error, mostramos un error
        if (!response.ok) {
            throw new Error("No se encontró el Pokémon ingresado.");
        }


        // convertimos la respuesta a JSON
        const data = await response.json();


        // mostramos los datos
        mostrarPokemon(data);
    } catch (e) {
        // si algo sale mal, mostramos el error
        mostrarError(e.message);
    } finally {
        // ocultamos loading para que el usuario no lo vea
        ocultarLoading();
    }
}


// EVENTO DEL FORMULARIO
// Se ejecuta al hacer submit
formularioPokemon.addEventListener("submit", function(event) {
    // evitamos que se recargue la página
    event.preventDefault();


    // limpiamos pantalla antes de cada búsqueda
    limpiarPantalla();


    // tomamos el valor del input
    const valorIngresado = inputPokemon.value;


    // validamos el input
    if (!validarInput(valorIngresado)) {
        return;
    }


    // normalizamos el nombre
    const nombreNormalizado = normalizarNombre(valorIngresado);


    // buscamos el Pokémon
    buscarPokemon(nombreNormalizado);
});

