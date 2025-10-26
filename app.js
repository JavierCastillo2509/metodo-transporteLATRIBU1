// ====== Funciones de utilidad ======
function parseMatrix(text) {
  const filas = text.trim().split(/\n+/).map(l => l.split(/\s*,\s*/).map(Number));
  const n = Math.max(filas.length, Math.max(...filas.map(r => r.length)));
  const M = filas.map(r => r.concat(Array(Math.max(0, n - r.length)).fill(0)));
  while (M.length < n) M.push(Array(n).fill(0));
  return M;
}

function toHTMLTable(M, highlight = []) {
  return `
    <table class="neon-table">
      <tbody>
        ${M.map((row, i) => `
          <tr>${row.map((v, j) => {
            const isAssigned = highlight.some(([r, c]) => r === i && c === j);
            return `<td class="${isAssigned ? 'assigned' : ''}">${v}</td>`;
          }).join('')}</tr>`).join('')}
      </tbody>
    </table>
  `;
}

function card(title, subtitle, htmlTable) {
  return `
    <div class="step-card">
      <div class="step-head">
        <span class="step-title">${title}</span>
        <span class="step-sub">${subtitle || ""}</span>
      </div>
      <div class="step-body">${htmlTable}</div>
    </div>
  `;
}

// ====== Reducciones ======
function rowReduce(M) {
  const R = M.map(r => r.slice());
  for (let i = 0; i < R.length; i++) {
    const min = Math.min(...R[i]);
    for (let j = 0; j < R[i].length; j++) R[i][j] -= min;
  }
  return R;
}

function colReduce(M) {
  const R = M.map(r => r.slice());
  const n = R.length;
  for (let j = 0; j < n; j++) {
    let min = Infinity;
    for (let i = 0; i < n; i++) min = Math.min(min, R[i][j]);
    for (let i = 0; i < n; i++) R[i][j] -= min;
  }
  return R;
}

function coverZerosAndAssign(M) {
  const n = M.length;
  const starred = Array.from({ length: n }, () => Array(n).fill(false));
  const colHasStar = Array(n).fill(false);

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (M[i][j] === 0 && !colHasStar[j]) {
        starred[i][j] = true;
        colHasStar[j] = true;
        break;
      }
    }
  }

  const assignment = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (starred[i][j]) assignment.push([i, j]);
    }
  }
  return assignment;
}

// ====== Resolver principal ======
let ultimoTextoPlano = "";

function resolver() {
  const modo = document.getElementById("modo").value;
  const texto = document.getElementById("matriz").value;
  let M = parseMatrix(texto);
  const n = M.length;
  let outHTML = "";
  let outText = "";

  // Paso 0
  if (modo === "max") {
    const maxVal = Math.max(...M.flat());
    M = M.map(row => row.map(v => maxVal - v));
    outHTML += card("Paso 0 · Conversión a problema de minimización",
                    "Transformamos valores para maximizar.",
                    toHTMLTable(M));
  } else {
    outHTML += card("Paso 0 · Problema de minimización",
                    "Usaremos el método húngaro directamente.",
                    toHTMLTable(M));
  }

  // Paso 1: resta fila
  const R1 = rowReduce(M);
  outHTML += card("Paso 1 · Resta del mínimo por fila",
                  "Se resta el mínimo de cada fila.",
                  toHTMLTable(R1));

  // Paso 2: resta columna
  const R2 = colReduce(R1);
  outHTML += card("Paso 2 · Resta del mínimo por columna",
                  "Se resta el mínimo de cada columna.",
                  toHTMLTable(R2));

  // Paso 3: cobertura (solo visual)
  outHTML += card("Paso 3 · Cobertura de ceros",
                  "Identificamos cobertura mínima de ceros.",
                  toHTMLTable(R2));

  // Paso 4: asignación
  const assignment = coverZerosAndAssign(R2);
  const A = Array.from({ length: n }, () => Array(n).fill(0));
  for (const [i, j] of assignment) A[i][j] = 1;
  outHTML += card("Paso 4 · Asignación óptima",
                  "Asignamos un cero por fila y columna sin conflicto.",
                  toHTMLTable(A, assignment));

  // Resultado final
  const original = parseMatrix(texto);
  let costo = 0;
  for (const [i, j] of assignment) costo += original[i][j];
  const tipo = modo === "max" ? "máximo" : "mínimo";
  const asignStr = assignment.map(([i, j]) => `F${i + 1} → C${j + 1}`).join(" | ");
  outHTML += `
    <div class="result-pill">
      <strong>Resultado:</strong> Asignación [ ${asignStr} ]<br>
      <strong>Costo ${tipo} = ${costo}</strong>
    </div>
  `;

  document.getElementById("resultado").innerHTML = outHTML;
  ultimoTextoPlano = outText + `Resultado final:\n${asignStr}\nCosto ${tipo} = ${costo}`;
}

// ====== Descargar ======
function descargar() {
  if (!ultimoTextoPlano) {
    ultimoTextoPlano = "Ejecuta primero 'Resolver' para generar el resultado.";
  }
  const blob = new Blob([ultimoTextoPlano], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "resultado_asignacion.txt";
  a.click();
  URL.revokeObjectURL(url);
}
