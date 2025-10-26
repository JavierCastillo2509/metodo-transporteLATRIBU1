
function resolver() {
  const texto = document.getElementById("matriz").value;
  const modo = document.getElementById("modo").value;
  const filas = texto.trim().split("\n").map(l => l.split(",").map(Number));
  let matriz = JSON.parse(JSON.stringify(filas));
  let pasos = [];

  if (modo === "max") {
    const maxVal = Math.max(...matriz.flat());
    matriz = matriz.map(row => row.map(val => maxVal - val));
    pasos.push("🔄 Convertimos a problema de minimización restando cada valor de " + maxVal);
  }

  pasos.push("📌 Matriz inicial:\n" + imprimirMatriz(matriz));

  // Paso 1: restar mínimos por fila
  for (let i = 0; i < matriz.length; i++) {
    const min = Math.min(...matriz[i]);
    for (let j = 0; j < matriz[i].length; j++) {
      matriz[i][j] -= min;
    }
  }
  pasos.push("➖ Restamos el mínimo de cada fila:\n" + imprimirMatriz(matriz));

  // Paso 2: restar mínimos por columna
  for (let j = 0; j < matriz[0].length; j++) {
    let col = matriz.map(row => row[j]);
    const min = Math.min(...col);
    for (let i = 0; i < matriz.length; i++) {
      matriz[i][j] -= min;
    }
  }
  pasos.push("➖ Restamos el mínimo de cada columna:\n" + imprimirMatriz(matriz));

  // Paso 3: cubrir todos los ceros con un número mínimo de líneas (simulado)
  pasos.push("📏 Paso 3: Simulamos cubrir todos los ceros con el menor número de líneas.");
  pasos.push("🔍 En una versión más completa, aquí aplicaríamos el algoritmo de cobertura con líneas.");

  // Paso 4: asignación óptima básica (marcar ceros no cubiertos)
  pasos.push("✅ Paso 4: Se haría la asignación óptima encontrando un cero por fila sin conflictos.");
  pasos.push("🧠 Puedes continuar implementando lógica de asignación exacta (como DFS, backtracking o matriz de marcas).");

  const resultado = pasos.join("\n\n");
  document.getElementById("resultado").textContent = resultado;
  localStorage.setItem("resultado", resultado);
}

function imprimirMatriz(m) {
  return m.map(row => row.join("\t")).join("\n");
}

function descargar() {
  const texto = localStorage.getItem("resultado") || "No hay resultado para descargar.";
  const blob = new Blob([texto], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "resultado_asignacion.txt";
  link.click();
}



// Paso 4: Asignación óptima automática
function encontrarAsignacionOptima(matriz) {
  const n = matriz.length;
  const asignacion = Array(n).fill(-1);
  const usados = Array(n).fill(false);

  function esAsignable(fila, col) {
    return matriz[fila][col] === 0 && !usados[col];
  }

  function backtrack(fila) {
    if (fila === n) return true;
    for (let col = 0; col < n; col++) {
      if (esAsignable(fila, col)) {
        asignacion[fila] = col;
        usados[col] = true;
        if (backtrack(fila + 1)) return true;
        asignacion[fila] = -1;
        usados[col] = false;
      }
    }
    return false;
  }

  backtrack(0);
  return asignacion;
}
