# 🐳 Dev Container - MINIMARKET PRO

## ✨ ¿Qué es esto?

Un ambiente de desarrollo **completamente configurado** usando Docker + VS Code Dev Containers.

**Con un solo clic obtienes:**
- ✅ MySQL 8.0 con tu base de datos cargada
- ✅ Node.js 20 (herramientas frontend)
- ✅ Live Server corriendo en puerto 8080
- ✅ Extensiones VS Code pre-instaladas
- ✅ Configuración Git
- ✅ Variables de entorno

---

## 🚀 Inicio Rápido

### **Primera vez:**

1. **Abre el proyecto en Dev Container:**
   - Presiona `F1` o `Ctrl+Shift+P`
   - Escribe: `Dev Containers: Reopen in Container`
   - Espera 2-3 minutos (primera vez descarga imágenes)

2. **El ambiente se configura automáticamente:**
   - MySQL se inicia con tu base de datos
   - Scripts post-creación se ejecutan
   - Extensiones se instalan

3. **Abre el frontend:**
   ```bash
   cd proyecto-frontend
   live-server --port=8080
   ```
   
   O usa la tarea de VS Code: `Terminal > Run Task > 🚀 Iniciar Frontend`

4. **Accede en tu navegador:**
   - Frontend: http://localhost:8080
   - Dashboard: http://localhost:8080/pages/sucursal/dashboard.html

---

## 📋 Comandos Útiles

### **Frontend:**
```bash
# Iniciar Live Server
cd proyecto-frontend && live-server --port=8080

# Abrir directamente el dashboard
live-server --port=8080 --open=/pages/sucursal/dashboard.html
```

### **MySQL:**
```bash
# Conectar a MySQL CLI
mysql -h mysql -uroot -pminimarket2026 minimarket_pro

# Ver logs de MySQL
docker logs minimarket_pro_mysql

# Backup de base de datos
mysqldump -h mysql -uroot -pminimarket2026 minimarket_pro > backup.sql

# Reiniciar base de datos
mysql -h mysql -uroot -pminimarket2026 minimarket_pro < "MAQUETA MINIMARKET/Base de Datos Maestra-MySQL.sql"
```

### **VS Code Tasks (Ctrl+Shift+B):**
- 🚀 Iniciar Frontend (Live Server)

- �🗄️ MySQL - Ver logs
- 🗄️ MySQL - Conectar CLI
- 🔄 Reiniciar Base de Datos
- 📊 Backup Base de Datos

---

## 🔧 Configuración

### **Credenciales MySQL:**
```
Host:     mysql (o localhost desde tu PC)
Port:     3306
Database: minimarket_pro
User:     root
Password: minimarket2026
```

### **Variables de Entorno (.env):**
```bash
DB_HOST=mysql
DB_PORT=3306
DB_NAME=minimarket_pro
DB_USER=root
DB_PASSWORD=minimarket2026
```

### **Extensiones VS Code Instaladas:**
- **HTML/CSS/JS:** Auto Close Tag, Auto Rename Tag, Live Server
- **PHP:** Intelephense, PHP Debug
- **Database:** SQLTools + MySQL Driver
- **Utilidades:** Prettier, ESLint, Error Lens, TODO Highlight
- **Tailwind CSS:** IntelliSense

---

## 🛠️ Personalización

### **Cambiar puerto del frontend:**
Edita `.devcontainer/devcontainer.json`:
```json
"forwardPorts": [8081, 3306],  // Cambia 8080 a 8081
```

### **Agregar extensión VS Code:**
Edita `.devcontainer/devcontainer.json`:
```json
"extensions": [
    "publisher.extension-name"
]
```

### **Configurar MySQL:**
Edita `.devcontainer/mysql-config.cnf`

---

## 🐛 Troubleshooting

### **"MySQL no conecta":**
```bash
# Verificar estado
docker ps

# Ver logs
docker logs minimarket_pro_mysql

# Reiniciar contenedor
docker restart minimarket_pro_mysql
```

### **"No puedo ver el frontend en localhost:8080":**
- Verifica que Live Server esté corriendo
- Revisa el panel "PORTS" en VS Code (debe mostrar puerto 8080)
- Intenta abrir: http://localhost:8080/pages/sucursal/dashboard.html

### **"El Dev Container no inicia":**
1. Verifica que Docker Desktop esté corriendo
2. Cierra VS Code y reinicia Docker Desktop
3. Abre VS Code → `Dev Containers: Rebuild Container`

### **"Cambios en HTML no se reflejan":**
- Refresca el navegador (`Ctrl+F5` para hard refresh)
- Verifica que Live Server detecte cambios (mira la consola)

---

## 📦 Backend Java (En el futuro)

Cuando estés listo para implementar el backend en Java:
1. Crea carpeta `backend/`
2. Genera proyecto Maven con Spring Boot
3. Actualiza `.devcontainer/devcontainer.json` para incluir Java 17
4. Tendrás guías en el repositorio

Por ahora, **enfocate 100% en terminar el frontend** ✨



## 🎯 Ventajas vs Desarrollo Local

| Aspecto | Local (XAMPP) | Dev Container |
|---------|---------------|---------------|
| Configuración inicial | 30-60 min | 1 clic |
| MySQL setup | Manual | Automático |
| Consistencia equipo | ❌ | ✅ |
| Portabilidad | ❌ | ✅ |
| Onboarding nuevos devs | Horas | Minutos |
| Backup/Restore | Manual | 1 comando |

---

## 🤝 Colaboración

Comparte el proyecto y cualquier desarrollador puede:

1. Clonar el repo
2. Abrir en VS Code
3. Click en "Reopen in Container"
4. ¡Listo! Ambiente idéntico al tuyo

**Sin instalar:**
- ❌ XAMPP/WAMP
- ❌ MySQL Workbench
- ❌ Configurar extensiones
- ❌ Variables de entorno

---

## � Futuro Backend API

El ambiente ya está preparado para Java 17 + Spring Boot:

```bash
# Ver estructura creada
ls -la backend/

# Compilar el proyecto
cd backend && mvn clean package -DskipTests

# Ejecutar API (puerto 8000)
cd backend && mvn spring-boot:run

# Acceder a API
curl http://localhost:8000/api/v1/health
```

### **Estructura Backend:**
```
backend/
├── pom.xml                 (Dependencias Maven)
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/minimarket/
│   │   │       ├── MinimarketApplication.java  (Main)
│   │   │       ├── models/                     (Entidades JPA)
│   │   │       ├── controllers/                (REST Controllers)
│   │   │       ├── services/                   (Lógica de negocio)
│   │   │       ├── repositories/               (Data Access)
│   │   │       └── config/                     (Configuraciones)
│   │   └── resources/
│   │       └── application.yml                 (Config Spring Boot)
│   └── test/
│       └── java/                               (Tests JUnit)
```

### **Stack Incluido:**
- ✅ Spring Boot 3.2.0
- ✅ Spring Data JPA (Hibernate)
- ✅ Spring Security (autenticación)
- ✅ JWT para tokens
- ✅ MySQL connector
- ✅ Lombok (reduce boilerplate)
- ✅ MapStruct (DTOs)
- ✅ Testing (JUnit5, MockMvc)

---

**¿Preguntas?** Revisa la documentación del proyecto en `AGENTS.md` y `DESIGN_SYSTEM.md`
