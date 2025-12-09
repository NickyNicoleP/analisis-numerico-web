// Métodos numéricos implementados en JavaScript

// ========== MÉTODOS PARA SOLUCIÓN DE ECUACIONES ==========

/**
 * Método de bisección para encontrar raíces
 * @param {Function} f - Función a evaluar
 * @param {number} a - Límite inferior del intervalo
 * @param {number} b - Límite superior del intervalo
 * @param {number} tol - Tolerancia para el error
 * @param {number} maxIter - Número máximo de iteraciones
 * @returns {Object} Objeto con raíz, error, iteraciones y detalle
 */
function biseccion(f, a, b, tol = 0.0001, maxIter = 100) {
    // Verificar que haya cambio de signo en el intervalo
    if (f(a) * f(b) >= 0) {
        throw new Error("La función no cambia de signo en el intervalo [a, b]");
    }
    
    let c, error;
    let iteraciones = 0;
    const iteracionesDetalle = [];
    
    do {
        c = (a + b) / 2;
        error = Math.abs(b - a) / 2;
        
        iteracionesDetalle.push(`Iteración ${iteraciones + 1}: a=${a.toFixed(6)}, b=${b.toFixed(6)}, c=${c.toFixed(6)}, f(c)=${f(c).toFixed(6)}, error=${error.toFixed(6)}`);
        
        if (f(c) === 0) {
            break;
        }
        
        if (f(a) * f(c) < 0) {
            b = c;
        } else {
            a = c;
        }
        
        iteraciones++;
    } while (error > tol && iteraciones < maxIter);
    
    return {
        raiz: c,
        error: error,
        iteraciones: iteraciones,
        iteracionesDetalle: iteracionesDetalle
    };
}

/**
 * Método de Newton-Raphson para encontrar raíces
 * @param {Function} f - Función a evaluar
 * @param {Function} df - Derivada de la función
 * @param {number} x0 - Valor inicial
 * @param {number} tol - Tolerancia para el error
 * @param {number} maxIter - Número máximo de iteraciones
 * @returns {Object} Objeto con raíz, error, iteraciones y detalle
 */
function newtonRaphson(f, df, x0, tol = 0.0001, maxIter = 100) {
    let x = x0;
    let error = Infinity;
    let iteraciones = 0;
    const iteracionesDetalle = [];
    
    do {
        const fx = f(x);
        const dfx = df(x);
        
        if (dfx === 0) {
            throw new Error("La derivada es cero. No se puede continuar.");
        }
        
        const xNuevo = x - fx / dfx;
        error = Math.abs(xNuevo - x);
        
        iteracionesDetalle.push(`Iteración ${iteraciones + 1}: x=${x.toFixed(6)}, f(x)=${fx.toFixed(6)}, f'(x)=${dfx.toFixed(6)}, x_nuevo=${xNuevo.toFixed(6)}, error=${error.toFixed(6)}`);
        
        x = xNuevo;
        iteraciones++;
    } while (error > tol && iteraciones < maxIter);
    
    return {
        raiz: x,
        error: error,
        iteraciones: iteraciones,
        iteracionesDetalle: iteracionesDetalle
    };
}

// ========== MÉTODOS PARA INTERPOLACIÓN ==========

/**
 * Interpolación de Lagrange
 * @param {Array} x - Vector de valores x conocidos
 * @param {Array} y - Vector de valores y conocidos
 * @param {number} xVal - Valor x para interpolar
 * @returns {number} Valor interpolado y
 */
function lagrange(x, y, xVal) {
    let resultado = 0;
    const n = x.length;
    
    for (let i = 0; i < n; i++) {
        let termino = y[i];
        
        for (let j = 0; j < n; j++) {
            if (i !== j) {
                termino *= (xVal - x[j]) / (x[i] - x[j]);
            }
        }
        
        resultado += termino;
    }
    
    return resultado;
}

// ========== MÉTODOS PARA INTEGRACIÓN NUMÉRICA ==========

/**
 * Regla del trapecio para integración numérica
 * @param {Function} f - Función a integrar
 * @param {number} a - Límite inferior de integración
 * @param {number} b - Límite superior de integración
 * @param {number} n - Número de intervalos
 * @returns {number} Valor aproximado de la integral
 */
function trapecio(f, a, b, n) {
    const h = (b - a) / n;
    let suma = (f(a) + f(b)) / 2;
    
    for (let i = 1; i < n; i++) {
        suma += f(a + i * h);
    }
    
    return suma * h;
}

/**
 * Regla de Simpson para integración numérica
 * @param {Function} f - Función a integrar
 * @param {number} a - Límite inferior de integración
 * @param {number} b - Límite superior de integración
 * @param {number} n - Número de intervalos (debe ser par)
 * @returns {number} Valor aproximado de la integral
 */
function simpson(f, a, b, n) {
    if (n % 2 !== 0) {
        n = n + 1; // Asegurar que n sea par
    }
    
    const h = (b - a) / n;
    let suma = f(a) + f(b);
    
    // Suma de términos con coeficiente 4
    for (let i = 1; i < n; i += 2) {
        suma += 4 * f(a + i * h);
    }
    
    // Suma de términos con coeficiente 2
    for (let i = 2; i < n; i += 2) {
        suma += 2 * f(a + i * h);
    }
    
    return suma * h / 3;
}