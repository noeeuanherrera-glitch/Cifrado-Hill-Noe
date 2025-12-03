const mensaje = document.getElementById('mensaje');
const charCount = document.querySelector('.char-count');
const matrizMensaje = document.getElementById('matrizMensaje');
const k11 = document.getElementById('k11');
const k12 = document.getElementById('k12');
const k21 = document.getElementById('k21');
const k22 = document.getElementById('k22');
const btnEncriptar = document.getElementById('encriptar');
const btnDesencriptar = document.getElementById('desencriptar');
const resultado = document.getElementById('resultado');

// Actualizar contador de caracteres
mensaje.addEventListener('input', () => {
    const len = mensaje.value.length;
    charCount.textContent = `${len}/30`;
    mostrarMatrizMensaje();
});

// Mostrar matriz del mensaje (sin mostrar el padding)
function mostrarMatrizMensaje() {
    const texto = mensaje.value.toUpperCase().replace(/[^A-Z]/g, '');
    
    if (texto.length === 0) {
        matrizMensaje.textContent = 'Escribe un mensaje primero...';
        return;
    }
    
    const valores = texto.split('').map(char => char.charCodeAt(0) - 65);
    
    let matriz = '[';
    for (let i = 0; i < valores.length; i += 2) {
        if (i > 0) matriz += ' ';
        matriz += '[' + valores[i];
        if (i + 1 < valores.length) {
            matriz += ', ' + valores[i + 1];
        } else {
            // Mostrar que se agregará padding sin mostrarlo aún
            matriz += ', ?';
        }
        matriz += ']';
    }
    matriz += ']';
    
    matrizMensaje.textContent = matriz;
}

// Calcular el inverso modular usando el algoritmo extendido de Euclides
function modInverso(a, m) {
    a = ((a % m) + m) % m;
    
    if (a === 0) return null;
    
    // Algoritmo extendido de Euclides
    let m0 = m;
    let x0 = 0, x1 = 1;
    
    while (a > 1) {
        if (m === 0) return null;
        
        const q = Math.floor(a / m);
        let t = m;
        
        m = a % m;
        a = t;
        t = x0;
        
        x0 = x1 - q * x0;
        x1 = t;
    }
    
    if (x1 < 0) x1 += m0;
    
    return x1;
}

// Calcular matriz inversa mod 26
function matrizInversa(key) {
    // Calcular determinante
    const det = key[0][0] * key[1][1] - key[0][1] * key[1][0];
    let detMod = det % 26;
    if (detMod < 0) detMod += 26;
    
    // Verificar si el determinante tiene inverso
    const detInv = modInverso(detMod, 26);
    
    if (detInv === null) {
        return null;
    }
    
    // Matriz adjunta (con signos intercambiados)
    const adj = [
        [key[1][1], -key[0][1]],
        [-key[1][0], key[0][0]]
    ];
    
    // Multiplicar adjunta por inverso del determinante mod 26
    const inv = [
        [
            (((adj[0][0] * detInv) % 26) + 26) % 26,
            (((adj[0][1] * detInv) % 26) + 26) % 26
        ],
        [
            (((adj[1][0] * detInv) % 26) + 26) % 26,
            (((adj[1][1] * detInv) % 26) + 26) % 26
        ]
    ];
    
    return inv;
}

// Función de encriptación
btnEncriptar.addEventListener('click', () => {
    const key = [
        [parseInt(k11.value) || 0, parseInt(k12.value) || 0],
        [parseInt(k21.value) || 0, parseInt(k22.value) || 0]
    ];
    
    if (key[0][0] === 0 && key[0][1] === 0 && key[1][0] === 0 && key[1][1] === 0) {
        resultado.textContent = '❌ Error: Ingresa una matriz clave válida';
        resultado.className = 'resultado-box error';
        return;
    }
    
    const textoOriginal = mensaje.value.toUpperCase();
    
    if (textoOriginal.length === 0) {
        resultado.textContent = '❌ Error: Ingresa un mensaje';
        resultado.className = 'resultado-box error';
        return;
    }
    
    // Guardar posiciones de espacios y otros caracteres no alfabéticos
    const espaciosYPosiciones = [];
    for (let i = 0; i < textoOriginal.length; i++) {
        if (!/[A-Z]/.test(textoOriginal[i])) {
            espaciosYPosiciones.push({pos: i, char: textoOriginal[i]});
        }
    }
    
    const texto = textoOriginal.replace(/[^A-Z]/g, '');
    
    // Verificar que la matriz sea invertible
    const det = key[0][0] * key[1][1] - key[0][1] * key[1][0];
    let detMod = det % 26;
    if (detMod < 0) detMod += 26;
    
    if (modInverso(detMod, 26) === null) {
        resultado.textContent = `❌ Error: La matriz no es invertible (det mod 26 = ${detMod}). Prueba con otra matriz.`;
        resultado.className = 'resultado-box error';
        return;
    }
    
    let numeros = texto.split('').map(char => char.charCodeAt(0) - 65);
    const tienePadding = numeros.length % 2 !== 0;
    
    // Añadir padding si es necesario
    if (tienePadding) {
        numeros.push(23); // 'X'
    }
    
    let encriptado = '';
    for (let i = 0; i < numeros.length; i += 2) {
        const v1 = numeros[i];
        const v2 = numeros[i + 1];
        
        // Multiplicación matricial: [k11 k12] * [v1]
        //                           [k21 k22]   [v2]
        let c1 = (key[0][0] * v1 + key[0][1] * v2) % 26;
        let c2 = (key[1][0] * v1 + key[1][1] * v2) % 26;
        
        // Asegurar valores positivos
        if (c1 < 0) c1 += 26;
        if (c2 < 0) c2 += 26;
        
        encriptado += String.fromCharCode(65 + c1);
        encriptado += String.fromCharCode(65 + c2);
    }
    
    // Restaurar espacios en sus posiciones originales
    let resultado_final = encriptado;
    for (let i = espaciosYPosiciones.length - 1; i >= 0; i--) {
        const {pos, char} = espaciosYPosiciones[i];
        resultado_final = resultado_final.slice(0, pos) + char + resultado_final.slice(pos);
    }
    
    // Agregar indicador de padding al final del mensaje encriptado
    if (tienePadding) {
        resultado_final += '*'; // Marcador de que se usó padding
    }
    
    resultado.className = 'resultado-box success';
    resultado.textContent = `🔒 ${resultado_final}`;
});

// Función de desencriptación
btnDesencriptar.addEventListener('click', () => {
    const key = [
        [parseInt(k11.value) || 0, parseInt(k12.value) || 0],
        [parseInt(k21.value) || 0, parseInt(k22.value) || 0]
    ];
    
    if (key[0][0] === 0 && key[0][1] === 0 && key[1][0] === 0 && key[1][1] === 0) {
        resultado.textContent = '❌ Error: Ingresa una matriz clave válida';
        resultado.className = 'resultado-box error';
        return;
    }
    
    const textoOriginal = mensaje.value.toUpperCase();
    
    if (textoOriginal.length === 0) {
        resultado.textContent = '❌ Error: Ingresa un mensaje';
        resultado.className = 'resultado-box error';
        return;
    }
    
    // Verificar si el mensaje tiene el marcador de padding
    const tieneMarcadorPadding = textoOriginal.endsWith('*');
    const textoConEspacios = tieneMarcadorPadding ? textoOriginal.slice(0, -1) : textoOriginal;
    
    // Guardar posiciones de espacios y otros caracteres no alfabéticos
    const espaciosYPosiciones = [];
    for (let i = 0; i < textoConEspacios.length; i++) {
        if (!/[A-Z]/.test(textoConEspacios[i])) {
            espaciosYPosiciones.push({pos: i, char: textoConEspacios[i]});
        }
    }
    
    const texto = textoConEspacios.replace(/[^A-Z]/g, '');
    
    // Calcular matriz inversa
    const keyInv = matrizInversa(key);
    
    if (keyInv === null) {
        resultado.textContent = '❌ Error: La matriz no es invertible. No se puede desencriptar.';
        resultado.className = 'resultado-box error';
        return;
    }
    
    let numeros = texto.split('').map(char => char.charCodeAt(0) - 65);
    
    // Añadir padding si es necesario
    if (numeros.length % 2 !== 0) {
        numeros.push(23);
    }
    
    let desencriptado = '';
    for (let i = 0; i < numeros.length; i += 2) {
        const v1 = numeros[i];
        const v2 = numeros[i + 1];
        
        // Multiplicación con matriz inversa
        let p1 = (keyInv[0][0] * v1 + keyInv[0][1] * v2) % 26;
        let p2 = (keyInv[1][0] * v1 + keyInv[1][1] * v2) % 26;
        
        // Asegurar valores positivos
        if (p1 < 0) p1 += 26;
        if (p2 < 0) p2 += 26;
        
        desencriptado += String.fromCharCode(65 + p1);
        desencriptado += String.fromCharCode(65 + p2);
    }
    
    // Si había marcador de padding, remover el último carácter
    if (tieneMarcadorPadding && desencriptado.length > 0) {
        desencriptado = desencriptado.slice(0, -1);
    }
    
    // Restaurar espacios en sus posiciones originales
    let resultado_final = desencriptado;
    for (let i = espaciosYPosiciones.length - 1; i >= 0; i--) {
        const {pos, char} = espaciosYPosiciones[i];
        resultado_final = resultado_final.slice(0, pos) + char + resultado_final.slice(pos);
    }
    
    resultado.className = 'resultado-box success';
    resultado.textContent = `🔓 ${resultado_final}`;
});
```

---

## 📁 Estructura de archivos en Visual Studio Code:
```
tu-proyecto/
│
├── index.html
├── style.css
└── script.js