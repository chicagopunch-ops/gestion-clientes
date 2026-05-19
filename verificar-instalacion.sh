#!/bin/bash
# Comprueba si el Mac está listo para GestiónPro (versión completa)

echo "=== Verificación GestiónPro ==="
echo ""

ok=0
fail=0

check() {
  if eval "$2" >/dev/null 2>&1; then
    echo "✓ $1"
    ok=$((ok + 1))
  else
    echo "✗ $1"
    echo "  → $3"
    fail=$((fail + 1))
  fi
}

check "Command Line Tools (xcrun)" "xcrun --version" "Ejecuta: xcode-select --install"
check "Git" "git --version" "Reinstala Command Line Tools"
check "Python 3" "python3 --version" "Reinstala Command Line Tools"
check "pip" "python3 -m pip --version" "python3 -m ensurepip --upgrade (tras arreglar CLT)"
check "Node.js" "command -v node && node --version" "Instala desde https://nodejs.org/ (LTS)"
check "npm" "command -v npm && npm --version" "Viene con Node.js"

echo ""
if [ -d "$HOME/Documents/gestion-clientes/backend/.venv" ]; then
  echo "✓ Entorno virtual Python (.venv)"
else
  echo "○ Entorno virtual Python — aún no creado (normal si no ejecutaste pip install)"
fi

if [ -d "$HOME/Documents/gestion-clientes/frontend/node_modules" ]; then
  echo "✓ Dependencias frontend (node_modules)"
else
  echo "○ Dependencias frontend — aún no instaladas (ejecuta: cd frontend && npm install)"
fi

echo ""
echo "--- Resultado: $ok OK, $fail pendientes ---"
if [ "$fail" -eq 0 ]; then
  echo "Tu Mac está listo. Sigue INSTALACION.md → Paso 4 para arrancar."
else
  echo "Revisa INSTALACION.md para instalar lo que falta."
fi
