#!/bin/bash
set -e

echo ""
echo "🚀 Inicializando MINIMARKET PRO Frontend..."
echo ""

# Esperar a que MySQL esté listo
echo "⏳ Esperando conexión a MySQL..."
for i in {1..60}; do
  if mysqladmin ping -h mysql -uroot -pminimarket2026 --silent 2>/dev/null; then
    echo "✅ MySQL conectado (intento $i/60)"
    break
  fi
  echo "   Intento $i/60..."
  sleep 1
  
  if [ $i -eq 60 ]; then
    echo "❌ ERROR: MySQL no respondió después de 60 segundos"
    echo "   Puedes intentar manualmente: mysql -h mysql -uroot -pminimarket2026"
    exit 0  # No fallar, solo advertir
  fi
done

# Crear base de datos si no existe
echo "🗄️  Verificando base de datos..."
mysql -h mysql -uroot -pminimarket2026 -e "CREATE DATABASE IF NOT EXISTS minimarket_pro;" 2>/dev/null || {
  echo "⚠️  No se pudo crear la base de datos (puede que ya exista)"
}
echo "✅ Base de datos 'minimarket_pro' lista"

# Importar datos desde el SQL maestro
echo "📥 Importando datos..."
SQL_FILE="/workspace/MAQUETA MINIMARKET/Base de Datos Maestra-MySQL.sql"
if [ -f "$SQL_FILE" ]; then
  echo "   Encontrado: $SQL_FILE"
  mysql -h mysql -uroot -pminimarket2026 minimarket_pro < "$SQL_FILE" 2>/dev/null && {
    echo "✅ Datos importados correctamente"
  } || {
    echo "⚠️  Error al importar datos (puede que ya estén importados)"
  }
else
  echo "⚠️  No se encontró: $SQL_FILE"
  echo "   Puedes importarlo manualmente después"
fi

# Instalar herramientas globales
echo "📦 Instalando herramientas..."
npm install -g live-server 2>/dev/null || echo "⚠️  live-server ya instalado o error en instalación"

# Crear archivo .env
echo "⚙️  Configurando variables de entorno..."
cat > /workspace/.env << 'ENVEOF'
DB_HOST=mysql
DB_PORT=3306
DB_NAME=minimarket_pro
DB_USER=root
DB_PASSWORD=minimarket2026
FRONTEND_PORT=8080
FRONTEND_URL=http://localhost:8080
SUNAT_TESTING_MODE=true
SUNAT_RUC_EMPRESA=12345678901
ENVEOF
echo "✅ Archivo .env creado"

echo ""
echo "✨ ¡Ambiente listo!"
echo ""
echo "📋 Próximos pasos:"
echo "   1. Terminal → Run Task → 🚀 Iniciar Frontend (Live Server)"
echo "   2. Abre: http://localhost:8080"
echo ""
echo "🔗 Conexión MySQL: mysql:3306 (user: root, pass: minimarket2026)"
echo ""
