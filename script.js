// Script principal de la aplicación
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar todos los gráficos
    const ctxEcuacion = document.getElementById('grafico-ecuacion');
    const ctxInterpolacion = document.getElementById('grafico-interpolacion');
    const ctxIntegracion = document.getElementById('grafico-integracion');
    
    let graficoEcuacion, graficoInterpolacion, graficoIntegracion;
    
    // Datos iniciales para interpolación
    let datosTemperatura = generarDatosTemperatura();
    
    // Datos iniciales para integración
    let tipoTerreno = 'valle';
    
    // Botón para volver arriba
    const btnTop = document.getElementById('btn-top');
    
    // Mostrar/ocultar botón de volver arriba
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            btnTop.style.display = 'block';
        } else {
            btnTop.style.display = 'none';
        }
    });
    
    // Función para volver arriba
    btnTop.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    // Botón para descargar código
    document.getElementById('descargar-codigo').addEventListener('click', function() {
        // Crear un archivo ZIP simulado
        const element = document.createElement('a');
        const content = `
# Aplicación Web: Análisis Numérico Aplicado

## Contenido del proyecto:
- index.html (archivo principal)
- style.css (estilos personalizados)
- script.js (lógica de la aplicación)
- methods.js (métodos numéricos)
- README.md (documentación)

## Para usar:
1. Descarga todos los archivos
2. Abre index.html en tu navegador
3. ¡Listo! La aplicación funcionará sin servidor

## Enlaces:
- GitHub: https://github.com/NickyNicoleP/analisis-numerico-web
- GitHub Pages: https://nickynicolep.github.io/analisis-numerico-web/
        `;
        const file = new Blob([content], {type: 'text/plain'});
        element.href = URL.createObjectURL(file);
        element.download = 'analisis-numerico-codigo.txt';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        
        // Mostrar mensaje
        alert('Se ha descargado un archivo con información del código fuente. En una implementación real, se descargaría un archivo ZIP.');
    });
    
    // ========== MÉTODO 1: SOLUCIÓN DE ECUACIONES ==========
    
    // Actualizar valores de los sliders
    document.getElementById('inversion').addEventListener('input', function() {
        document.getElementById('inversion-value').textContent = this.value;
    });
    
    document.getElementById('objetivo').addEventListener('input', function() {
        document.getElementById('objetivo-value').textContent = this.value;
    });
    
    document.getElementById('tiempo').addEventListener('input', function() {
        document.getElementById('tiempo-value').textContent = this.value;
    });
    
    // Calcular con método de bisección
    document.getElementById('calcular-biseccion').addEventListener('click', function() {
        const inversion = parseFloat(document.getElementById('inversion').value);
        const objetivo = parseFloat(document.getElementById('objetivo').value);
        const tiempo = parseFloat(document.getElementById('tiempo').value);
        
        // Definir la función: f(r) = inversion * (1+r)^tiempo - objetivo = 0
        const f = r => inversion * Math.pow(1 + r, tiempo) - objetivo;
        
        // Método de bisección
        const resultado = biseccion(f, 0, 0.5, 0.0001, 100);
        
        // Mostrar resultados
        const tasaPorcentaje = (resultado.raiz * 100).toFixed(2);
        const montoFinal = inversion * Math.pow(1 + resultado.raiz, tiempo);
        
        document.getElementById('resultado-ecuacion').innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <div class="alert alert-primary">
                        <h5><i class="bi bi-percent"></i> Tasa de interés requerida</h5>
                        <h2 class="display-6">${tasaPorcentaje}% anual</h2>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="alert alert-info">
                        <h5><i class="bi bi-calendar-check"></i> Detalles del cálculo</h5>
                        <p><strong>Inversión:</strong> $${inversion.toFixed(2)}</p>
                        <p><strong>Monto final:</strong> $${montoFinal.toFixed(2)}</p>
                        <p><strong>Objetivo:</strong> $${objetivo.toFixed(2)}</p>
                        <p><strong>Iteraciones:</strong> ${resultado.iteraciones}</p>
                        <p><strong>Error:</strong> ${(resultado.error * 100).toFixed(4)}%</p>
                    </div>
                </div>
            </div>
        `;
        
        // Mostrar iteraciones
        if (resultado.iteracionesDetalle && resultado.iteracionesDetalle.length > 0) {
            const iteracionesHTML = resultado.iteracionesDetalle.map((iter, index) => {
                return `<div class="border-bottom pb-1 mb-1">${iter}</div>`;
            }).join('');
            document.getElementById('iteraciones').innerHTML = iteracionesHTML;
        } else {
            document.getElementById('iteraciones').innerHTML = '<p class="text-muted">No hay detalles de iteraciones disponibles.</p>';
        }
        
        // Actualizar gráfico
        actualizarGraficoEcuacion(inversion, objetivo, tiempo, resultado.raiz, 'Bisección');
    });
    
    // Calcular con método de Newton-Raphson
    document.getElementById('calcular-newton').addEventListener('click', function() {
        const inversion = parseFloat(document.getElementById('inversion').value);
        const objetivo = parseFloat(document.getElementById('objetivo').value);
        const tiempo = parseFloat(document.getElementById('tiempo').value);
        
        // Definir la función: f(r) = inversion * (1+r)^tiempo - objetivo = 0
        const f = r => inversion * Math.pow(1 + r, tiempo) - objetivo;
        
        // Derivada: f'(r) = inversion * tiempo * (1+r)^(tiempo-1)
        const df = r => inversion * tiempo * Math.pow(1 + r, tiempo - 1);
        
        // Método de Newton-Raphson
        const resultado = newtonRaphson(f, df, 0.1, 0.0001, 100);
        
        // Mostrar resultados
        const tasaPorcentaje = (resultado.raiz * 100).toFixed(2);
        const montoFinal = inversion * Math.pow(1 + resultado.raiz, tiempo);
        
        document.getElementById('resultado-ecuacion').innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <div class="alert alert-success">
                        <h5><i class="bi bi-percent"></i> Tasa de interés requerida</h5>
                        <h2 class="display-6">${tasaPorcentaje}% anual</h2>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="alert alert-info">
                        <h5><i class="bi bi-calendar-check"></i> Detalles del cálculo</h5>
                        <p><strong>Inversión:</strong> $${inversion.toFixed(2)}</p>
                        <p><strong>Monto final:</strong> $${montoFinal.toFixed(2)}</p>
                        <p><strong>Objetivo:</strong> $${objetivo.toFixed(2)}</p>
                        <p><strong>Iteraciones:</strong> ${resultado.iteraciones}</p>
                        <p><strong>Error:</strong> ${(resultado.error * 100).toFixed(6)}%</p>
                    </div>
                </div>
            </div>
        `;
        
        // Mostrar iteraciones
        if (resultado.iteracionesDetalle && resultado.iteracionesDetalle.length > 0) {
            const iteracionesHTML = resultado.iteracionesDetalle.map((iter, index) => {
                return `<div class="border-bottom pb-1 mb-1">${iter}</div>`;
            }).join('');
            document.getElementById('iteraciones').innerHTML = iteracionesHTML;
        } else {
            document.getElementById('iteraciones').innerHTML = '<p class="text-muted">No hay detalles de iteraciones disponibles.</p>';
        }
        
        // Actualizar gráfico
        actualizarGraficoEcuacion(inversion, objetivo, tiempo, resultado.raiz, 'Newton-Raphson');
    });
    
    // ========== MÉTODO 2: INTERPOLACIÓN ==========
    
    // Actualizar valor del slider de interpolación
    document.getElementById('hora-interpolacion').addEventListener('input', function() {
        document.getElementById('hora-interpolacion-value').textContent = this.value;
    });
    
    // Generar nuevos datos de temperatura
    document.getElementById('generar-datos').addEventListener('click', function() {
        datosTemperatura = generarDatosTemperatura();
        actualizarTablaTemperaturas();
        actualizarGraficoInterpolacion();
        document.getElementById('resultado-interpolacion').innerHTML = `
            <div class="text-center text-muted">
                <i class="bi bi-thermometer display-4"></i>
                <p class="mt-2">Datos actualizados. Selecciona una hora y haz clic en "Calcular Temperatura".</p>
            </div>
        `;
    });
    
    // Calcular interpolación
    document.getElementById('calcular-interpolacion').addEventListener('click', function() {
        const hora = parseFloat(document.getElementById('hora-interpolacion').value);
        
        // Extraer datos de temperatura
        const horas = datosTemperatura.map(dato => dato.hora);
        const temperaturas = datosTemperatura.map(dato => dato.temperatura);
        
        // Interpolación de Lagrange
        const temperaturaInterpolada = lagrange(horas, temperaturas, hora);
        
        // Mostrar resultados
        document.getElementById('resultado-interpolacion').innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <div class="alert alert-success text-center">
                        <h5><i class="bi bi-clock"></i> Hora seleccionada</h5>
                        <h2 class="display-6">${hora.toFixed(1)} h</h2>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="alert alert-info text-center">
                        <h5><i class="bi bi-thermometer-high"></i> Temperatura interpolada</h5>
                        <h2 class="display-6">${temperaturaInterpolada.toFixed(2)}°C</h2>
                    </div>
                </div>
            </div>
            <div class="mt-3">
                <p><strong>Datos usados:</strong> ${horas.length} puntos de medición</p>
                <p><strong>Hora más cercana:</strong> ${encontrarHoraMasCercana(hora, horas)} h (${encontrarTempMasCercana(hora, datosTemperatura).toFixed(2)}°C)</p>
            </div>
        `;
        
        // Mostrar polinomio interpolador simplificado
        const polinomioSimplificado = obtenerPolinomioLagrangeSimplificado(horas, temperaturas);
        document.getElementById('polinomio').innerHTML = `
            <div class="alert alert-light">
                <h6><i class="bi bi-file-earmark-code"></i> Polinomio interpolador</h6>
                <code class="d-block mt-2 p-2 bg-dark text-white rounded">${polinomioSimplificado}</code>
                <p class="mt-2 mb-0"><strong>Evaluación en x = ${hora.toFixed(2)}:</strong> P(${hora.toFixed(2)}) = ${temperaturaInterpolada.toFixed(4)}°C</p>
            </div>
        `;
        
        // Actualizar gráfico
        actualizarGraficoInterpolacion(hora, temperaturaInterpolada);
    });
    
    // ========== MÉTODO 3: INTEGRACIÓN NUMÉRICA ==========
    
    // Actualizar valor del slider de intervalos
    document.getElementById('intervalos').addEventListener('input', function() {
        document.getElementById('intervalos-value').textContent = this.value;
    });
    
    // Cambiar tipo de terreno
    document.querySelectorAll('input[name="terreno"]').forEach(radio => {
        radio.addEventListener('change', function() {
            tipoTerreno = this.value;
            actualizarGraficoIntegracion();
            // Limpiar resultados y tabla de comparación
            document.getElementById('resultado-integracion').innerHTML = `
                <div class="text-center text-muted">
                    <i class="bi bi-rulers display-4"></i>
                    <p class="mt-2">Terreno cambiado. Selecciona un método para calcular el área.</p>
                </div>
            `;
            document.getElementById('datos-comparacion').innerHTML = '';
        });
    });
    
    // Calcular con regla del trapecio
    document.getElementById('calcular-trapecio').addEventListener('click', function() {
        const n = parseInt(document.getElementById('intervalos').value);
        const resultado = calcularIntegracion('trapecio', n);
        mostrarResultadoIntegracion(resultado, 'Regla del Trapecio');
        actualizarTablaComparacion(resultado);
    });
    
    // Calcular con regla de Simpson
    document.getElementById('calcular-simpson').addEventListener('click', function() {
        const n = parseInt(document.getElementById('intervalos').value);
        const resultado = calcularIntegracion('simpson', n);
        mostrarResultadoIntegracion(resultado, 'Regla de Simpson');
        actualizarTablaComparacion(resultado);
    });
    
    // ========== FUNCIONES AUXILIARES ==========
    
    // Generar datos de temperatura aleatorios
    function generarDatosTemperatura() {
        const datos = [];
        // Temperatura sigue un patrón sinusoidal más variación aleatoria
        for (let hora = 6; hora <= 20; hora += 2) {
            // Temperatura base: más alta al medio día
            const tempBase = 15 + 10 * Math.sin((hora - 6) * Math.PI / 14);
            // Variación aleatoria
            const variacion = (Math.random() - 0.5) * 4;
            const temperatura = tempBase + variacion;
            
            datos.push({
                hora: hora,
                temperatura: temperatura
            });
        }
        return datos;
    }
    
    // Actualizar tabla de temperaturas
    function actualizarTablaTemperaturas() {
        const tabla = document.getElementById('datos-temperatura');
        tabla.innerHTML = '';
        
        datosTemperatura.forEach(dato => {
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td class="fw-bold">${dato.hora}:00</td>
                <td><span class="badge bg-success">${dato.temperatura.toFixed(2)}°C</span></td>
            `;
            tabla.appendChild(fila);
        });
    }
    
    // Encontrar temperatura más cercana
    function encontrarHoraMasCercana(hora, horas) {
        let masCercana = horas[0];
        let diferenciaMin = Math.abs(hora - horas[0]);
        
        for (let i = 1; i < horas.length; i++) {
            const diferencia = Math.abs(hora - horas[i]);
            if (diferencia < diferenciaMin) {
                diferenciaMin = diferencia;
                masCercana = horas[i];
            }
        }
        
        return masCercana;
    }
    
    function encontrarTempMasCercana(hora, datos) {
        let masCercana = datos[0].temperatura;
        let diferenciaMin = Math.abs(hora - datos[0].hora);
        
        for (let i = 1; i < datos.length; i++) {
            const diferencia = Math.abs(hora - datos[i].hora);
            if (diferencia < diferenciaMin) {
                diferenciaMin = diferencia;
                masCercana = datos[i].temperatura;
            }
        }
        
        return masCercana;
    }
    
    // Calcular integración
    function calcularIntegracion(metodo, n) {
        // Definir límites de integración (ancho del terreno en metros)
        const a = 0;
        const b = 100;
        
        // Definir función según tipo de terreno
        let f;
        let nombreTerreno;
        let colorTerreno;
        
        switch(tipoTerreno) {
            case 'valle':
                f = x => 30 + 0.01 * Math.pow(x - 50, 2); // Parábola
                nombreTerreno = "Valle (cuadrático)";
                colorTerreno = "primary";
                break;
            case 'colina':
                f = x => 40 + 10 * Math.sin(x * 0.1); // Sinusoidal
                nombreTerreno = "Colina (sinusoidal)";
                colorTerreno = "success";
                break;
            case 'irregular':
                f = x => 35 + 5 * Math.sin(x * 0.05) + 0.005 * Math.pow(x - 70, 2); // Combinada
                nombreTerreno = "Terreno irregular";
                colorTerreno = "warning";
                break;
        }
        
        // Calcular área según método
        let area, error;
        
        if (metodo === 'trapecio') {
            area = trapecio(f, a, b, n);
            // Para error, comparamos con un valor más preciso
            const areaPrecisa = trapecio(f, a, b, n * 10);
            error = Math.abs((area - areaPrecisa) / areaPrecisa) * 100;
        } else {
            // Simpson requiere n par
            const nPar = (n % 2 === 0) ? n : n + 1;
            area = simpson(f, a, b, nPar);
            const areaPrecisa = simpson(f, a, b, nPar * 10);
            error = Math.abs((area - areaPrecisa) / areaPrecisa) * 100;
        }
        
        return {
            metodo: metodo,
            area: area,
            error: error,
            n: (metodo === 'simpson' && n % 2 !== 0) ? n + 1 : n,
            nombreTerreno: nombreTerreno,
            colorTerreno: colorTerreno,
            f: f
        };
    }
    
    // Mostrar resultado de integración
    function mostrarResultadoIntegracion(resultado, nombreMetodo) {
        document.getElementById('resultado-integracion').innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <div class="alert alert-${resultado.colorTerreno}">
                        <h5><i class="bi bi-pentagon"></i> ${resultado.nombreTerreno}</h5>
                        <p class="mb-1"><strong>Método:</strong> ${nombreMetodo}</p>
                        <p class="mb-1"><strong>Intervalos:</strong> ${resultado.n}</p>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="alert alert-dark text-center">
                        <h5><i class="bi bi-rulers"></i> Área calculada</h5>
                        <h2 class="display-6">${resultado.area.toFixed(2)} m²</h2>
                    </div>
                </div>
            </div>
            <div class="mt-3">
                <div class="alert alert-light">
                    <h6><i class="bi bi-info-circle"></i> Interpretación</h6>
                    <p class="mb-0">Esta sería el área de un terreno de 100 metros de ancho con el perfil seleccionado. El error relativo estimado es del ${resultado.error.toFixed(4)}%.</p>
                </div>
            </div>
        `;
        
        // Actualizar gráfico
        actualizarGraficoIntegracion(resultado.f, resultado.n, resultado.metodo);
    }
    
    // Actualizar tabla de comparación
    function actualizarTablaComparacion(resultado) {
        const tabla = document.getElementById('datos-comparacion');
        
        // Buscar si ya existe una fila para este método
        let filaExistente = null;
        const filas = tabla.querySelectorAll('tr');
        
        for (let i = 0; i < filas.length; i++) {
            const primeraCelda = filas[i].cells[0];
            if (primeraCelda && primeraCelda.textContent.includes(resultado.metodo === 'trapecio' ? 'Trapecio' : 'Simpson')) {
                filaExistente = filas[i];
                break;
            }
        }
        
        const colorError = resultado.error < 1 ? 'success' : resultado.error < 5 ? 'warning' : 'danger';
        
        if (filaExistente) {
            // Actualizar fila existente
            filaExistente.cells[1].innerHTML = `<span class="badge bg-dark">${resultado.area.toFixed(2)} m²</span>`;
            filaExistente.cells[2].innerHTML = `<span class="badge bg-${colorError}">${resultado.error.toFixed(4)}%</span>`;
        } else {
            // Agregar nueva fila
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td class="fw-bold">${resultado.metodo === 'trapecio' ? 'Regla del Trapecio' : 'Regla de Simpson'}</td>
                <td><span class="badge bg-dark">${resultado.area.toFixed(2)} m²</span></td>
                <td><span class="badge bg-${colorError}">${resultado.error.toFixed(4)}%</span></td>
            `;
            tabla.appendChild(fila);
        }
    }
    
    // ========== FUNCIONES DE GRÁFICOS ==========
    
    // Gráfico para solución de ecuaciones
    function actualizarGraficoEcuacion(inversion, objetivo, tiempo, tasa, metodo) {
        // Preparar datos
        const tasas = [];
        const valores = [];
        
        for (let r = 0; r <= 0.5; r += 0.01) {
            tasas.push((r * 100).toFixed(0));
            valores.push(inversion * Math.pow(1 + r, tiempo) - objetivo);
        }
        
        // Destruir gráfico anterior si existe
        if (graficoEcuacion) {
            graficoEcuacion.destroy();
        }
        
        // Crear nuevo gráfico
        graficoEcuacion = new Chart(ctxEcuacion, {
            type: 'line',
            data: {
                labels: tasas,
                datasets: [{
                    label: `f(r) = ${inversion}×(1+r)^${tiempo} - ${objetivo}`,
                    data: valores,
                    borderColor: '#0d6efd',
                    backgroundColor: 'rgba(13, 110, 253, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0
                },
                {
                    label: 'f(r) = 0',
                    data: Array(tasas.length).fill(0),
                    borderColor: '#dc3545',
                    borderWidth: 1,
                    borderDash: [5, 5],
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: `Método: ${metodo} | Tasa encontrada: ${(tasa * 100).toFixed(2)}%`,
                        font: {
                            size: 16
                        }
                    },
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Tasa de interés (%)',
                            font: {
                                weight: 'bold'
                            }
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'f(r) = Valor futuro - Objetivo ($)',
                            font: {
                                weight: 'bold'
                            }
                        },
                        beginAtZero: true
                    }
                }
            }
        });
    }
    
    // Gráfico para interpolación
    function actualizarGraficoInterpolacion(horaInterpolada = null, tempInterpolada = null) {
        // Preparar datos para puntos medidos
        const horasMedidas = datosTemperatura.map(d => d.hora);
        const tempsMedidas = datosTemperatura.map(d => d.temperatura);
        
        // Preparar datos para curva interpolada
        const horasCurva = [];
        const tempsCurva = [];
        
        for (let hora = 6; hora <= 20; hora += 0.5) {
            horasCurva.push(hora);
            const temps = datosTemperatura.map(d => d.temperatura);
            const horas = datosTemperatura.map(d => d.hora);
            tempsCurva.push(lagrange(horas, temps, hora));
        }
        
        // Destruir gráfico anterior si existe
        if (graficoInterpolacion) {
            graficoInterpolacion.destroy();
        }
        
        // Crear datasets
        const datasets = [
            {
                label: 'Temperaturas medidas',
                data: horasMedidas.map((hora, i) => ({x: hora, y: tempsMedidas[i]})),
                borderColor: '#198754',
                backgroundColor: '#198754',
                borderWidth: 0,
                pointRadius: 6,
                pointHoverRadius: 10,
                showLine: false
            },
            {
                label: 'Polinomio interpolador',
                data: horasCurva.map((hora, i) => ({x: hora, y: tempsCurva[i]})),
                borderColor: '#0d6efd',
                backgroundColor: 'rgba(13, 110, 253, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 0
            }
        ];
        
        // Añadir punto interpolado si existe
        if (horaInterpolada !== null && tempInterpolada !== null) {
            datasets.push({
                label: 'Punto interpolado',
                data: [{x: horaInterpolada, y: tempInterpolada}],
                borderColor: '#dc3545',
                backgroundColor: '#dc3545',
                borderWidth: 2,
                pointRadius: 8,
                pointHoverRadius: 12
            });
        }
        
        // Crear nuevo gráfico
        graficoInterpolacion = new Chart(ctxInterpolacion, {
            type: 'scatter',
            data: {
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Interpolación de temperatura - Polinomio de Lagrange',
                        font: {
                            size: 16
                        }
                    },
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom',
                        title: {
                            display: true,
                            text: 'Hora del día',
                            font: {
                                weight: 'bold'
                            }
                        },
                        min: 6,
                        max: 20
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Temperatura (°C)',
                            font: {
                                weight: 'bold'
                            }
                        },
                        min: 10,
                        max: 30
                    }
                }
            }
        });
    }
    
    // Gráfico para integración
    function actualizarGraficoIntegracion(f = null, n = 8, metodo = 'trapecio') {
        // Si no se proporciona función, usar la actual según tipoTerreno
        if (!f) {
            switch(tipoTerreno) {
                case 'valle':
                    f = x => 30 + 0.01 * Math.pow(x - 50, 2);
                    break;
                case 'colina':
                    f = x => 40 + 10 * Math.sin(x * 0.1);
                    break;
                case 'irregular':
                    f = x => 35 + 5 * Math.sin(x * 0.05) + 0.005 * Math.pow(x - 70, 2);
                    break;
            }
        }
        
        // Preparar datos
        const a = 0, b = 100;
        const puntos = [];
        const areaPuntos = [];
        
        // Calcular puntos para la curva
        for (let x = a; x <= b; x += 0.5) {
            const y = f(x);
            puntos.push({x: x, y: y});
        }
        
        // Calcular puntos para el área sombreada
        const h = (b - a) / n;
        for (let i = 0; i < n; i++) {
            const x0 = a + i * h;
            const x1 = x0 + h;
            const y0 = f(x0);
            const y1 = f(x1);
            
            // Añadir puntos para el área (trapecio)
            areaPuntos.push({x: x0, y: 0});
            areaPuntos.push({x: x0, y: y0});
            areaPuntos.push({x: x1, y: y1});
            areaPuntos.push({x: x1, y: 0});
        }
        
        // Destruir gráfico anterior si existe
        if (graficoIntegracion) {
            graficoIntegracion.destroy();
        }
        
        // Crear nuevo gráfico
        graficoIntegracion = new Chart(ctxIntegracion, {
            type: 'line',
            data: {
                datasets: [
                    {
                        label: 'Perfil del terreno',
                        data: puntos,
                        borderColor: '#212529',
                        backgroundColor: 'rgba(33, 37, 41, 0.1)',
                        borderWidth: 3,
                        fill: false,
                        tension: 0.2,
                        pointRadius: 0
                    },
                    {
                        label: 'Área calculada',
                        data: areaPuntos,
                        borderColor: '#ffc107',
                        backgroundColor: 'rgba(255, 193, 7, 0.3)',
                        borderWidth: 1,
                        fill: true,
                        tension: 0,
                        pointRadius: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: `Cálculo de área - ${metodo === 'trapecio' ? 'Regla del Trapecio' : 'Regla de Simpson'} (n=${n})`,
                        font: {
                            size: 16
                        }
                    },
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom',
                        title: {
                            display: true,
                            text: 'Distancia (metros)',
                            font: {
                                weight: 'bold'
                            }
                        },
                        min: a,
                        max: b
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Altura (metros)',
                            font: {
                                weight: 'bold'
                            }
                        },
                        min: 0,
                        suggestedMax: 60
                    }
                }
            }
        });
    }
    
    // Función para obtener polinomio interpolador simplificado
    function obtenerPolinomioLagrangeSimplificado(x, y) {
        const n = x.length;
        if (n > 4) {
            return `P(x) = Polinomio de grado ${n-1} con ${n} términos`;
        }
        
        let polinomio = "P(x) = ";
        
        for (let i = 0; i < n; i++) {
            if (i > 0) polinomio += " + ";
            polinomio += `${y[i].toFixed(2)}`;
            
            for (let j = 0; j < n; j++) {
                if (i !== j) {
                    polinomio += `·(x-${x[j].toFixed(1)})/(${(x[i] - x[j]).toFixed(1)})`;
                }
            }
        }
        
        return polinomio;
    }
    
    // ========== INICIALIZACIÓN ==========
    
    // Inicializar gráficos y tablas
    actualizarTablaTemperaturas();
    actualizarGraficoInterpolacion();
    actualizarGraficoIntegracion();
    
    // Configurar gráfico inicial para ecuaciones
    const inversionInicial = parseFloat(document.getElementById('inversion').value);
    const objetivoInicial = parseFloat(document.getElementById('objetivo').value);
    const tiempoInicial = parseFloat(document.getElementById('tiempo').value);
    
    // Calcular tasa aproximada para gráfico inicial
    const tasaInicial = Math.pow(objetivoInicial / inversionInicial, 1 / tiempoInicial) - 1;
    actualizarGraficoEcuacion(inversionInicial, objetivoInicial, tiempoInicial, tasaInicial, 'Selecciona un método');
});