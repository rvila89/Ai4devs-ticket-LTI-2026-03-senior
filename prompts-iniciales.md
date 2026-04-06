# Prompts Historia de Usuario: Añadir Candidato al ATS
 
---
 
## TICKET 1 — Modelo de datos y migración
 
```
@schema.prisma
 
Estoy construyendo un ATS (Applicant Tracking System). Necesito crear el modelo de datos para los candidatos. Haz lo siguiente:
 
1. MODELO PRISMA — Añade un modelo `Candidate` en schema.prisma con estos campos:
   - id: entero autoincremental, clave primaria
   - firstName: string, obligatorio
   - lastName: string, obligatorio
   - email: string, obligatorio, único (añade @unique)
   - phone: string, opcional
   - address: string, opcional
   - education: JSON, opcional (almacenará un array de objetos con: institution, degree, startDate, endDate)
   - workExperience: JSON, opcional (almacenará un array de objetos con: company, position, startDate, endDate, description)
   - cvFilePath: string, opcional (ruta interna del archivo, nunca expuesta al cliente)
   - cvFileName: string, opcional (nombre original del archivo para mostrar al usuario)
   - createdAt: DateTime, default now()
   - updatedAt: DateTime, @updatedAt
 
2. COMENTARIOS PII — Añade comentarios con `///` encima de cada campo que contenga datos personales identificables (PII): firstName, lastName, email, phone, address, cvFilePath. Ejemplo:
   /// PII: Nombre del candidato
   firstName String
 
3. NO modifiques ningún otro modelo existente en el schema.
 
Después de aplicar los cambios, dame el comando exacto para ejecutar la migración con un nombre descriptivo.
```

---
 
## TICKET 2 — Backend
 
```
@schema.prisma
 
Necesito crear el endpoint para añadir candidatos al ATS. Implementa todo lo siguiente respetando las reglas de seguridad definidas en las Cursor Rules del proyecto:
 
### ESTRUCTURA DE ARCHIVOS
Crea los siguientes archivos en el backend:
- src/routes/candidate-routes.ts — definición de la ruta
- src/controllers/candidate-controller.ts — maneja request/response HTTP, delega lógica al service
- src/services/candidate-service.ts — lógica de negocio y acceso a datos con Prisma
- src/validators/candidate-validator.ts — validación de inputs
- src/middlewares/upload-middleware.ts — configuración de Multer
- src/middlewares/error-handler.ts — middleware global de errores (si no existe)
 
Responsabilidades por capa:
- **routes**: solo define rutas y encadena middlewares (validator, upload, controller)
- **controllers**: extrae datos del request, llama al service, devuelve la response HTTP con el status code adecuado
- **services**: contiene toda la lógica de negocio (parseo de JSON, creación en BD, exclusión de campos sensibles). NO conoce req/res.
- **validators**: define reglas de validación con express-validator
- **middlewares**: funciones transversales (upload, errores)
 
### ENDPOINT
- Ruta: POST /api/candidates
- Content-Type: multipart/form-data (por el archivo adjunto)
 
### VALIDACIÓN (en candidate-validator.ts)
Usa express-validator:
- firstName: no vacío, trim, escape HTML
- lastName: no vacío, trim, escape HTML
- email: formato válido, normalizado a minúsculas, trim
- phone (si presente): solo dígitos, espacios, guiones, +, paréntesis
- address (si presente): trim, escape HTML
- education (si presente): debe ser JSON válido parseable a array
- workExperience (si presente): debe ser JSON válido parseable a array
- Devolver errores de validación como 400 con formato: { success: false, error: { message: "Validation failed", details: [...] } }
 
### SUBIDA DE ARCHIVOS (en upload-middleware.ts)
Configura Multer con estas restricciones de seguridad:
- Almacenar archivos en una carpeta `uploads/` en la raíz del backend, FUERA de la carpeta public/static
- Limitar tamaño máximo a 5MB
- Filtrar por MIME type real: aceptar SOLO 'application/pdf' y 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
- Renombrar el archivo con UUID v4 + extensión original (ej: "a1b2c3d4-e5f6-7890-abcd-ef1234567890.pdf")
- Si el archivo excede el tamaño o tiene tipo no permitido, devolver error 400 con mensaje descriptivo
 
### CONTROLADOR (en candidate-controller.ts)
El controller solo maneja HTTP. NO debe contener lógica de negocio ni llamadas directas a Prisma:
- Extraer datos validados del body y el archivo del request
- Llamar a candidateService.create(data, file) pasándole los datos
- Devolver el resultado del service con el status code adecuado:
  - Éxito → 201 con { success: true, data: candidatoCreado }
  - Error de negocio (email duplicado) → reenviar el error del service como 409
- Envolver todo en try-catch y pasar errores no controlados al middleware de errores con next(error)
 
### SERVICIO (en candidate-service.ts)
El service contiene toda la lógica de negocio. NO conoce req, res ni status codes HTTP:
- Recibe datos planos y opcionalmente información del archivo
- Si hay archivo, preparar cvFilePath (ruta interna con UUID) y cvFileName (nombre original)
- Parsear education y workExperience de string JSON a objeto
- Crear el candidato en la BD con Prisma
- Si el email ya existe (violación de unique constraint), capturar el error de Prisma (P2002) y lanzar un error de negocio con mensaje claro (ej: throw new Error('EMAIL_ALREADY_EXISTS'))
- Excluir cvFilePath del objeto devuelto (NUNCA devolver rutas internas al cliente)
- Devolver el candidato creado (sin cvFilePath)
 
### MIDDLEWARE DE ERRORES (en error-handler.ts)
- Capturar errores de Multer (tamaño excedido, tipo no permitido)
- En NODE_ENV=development: loguear stack trace completo en consola
- En NODE_ENV=production: devolver solo mensaje genérico al cliente
- Formato de error: { success: false, error: { message: "..." } }
 
### SEGURIDAD ADICIONAL
Asegúrate de que el servidor Express tiene (añadir en el archivo principal si no existen):
- helmet() como middleware global
- cors({ origin: process.env.FRONTEND_URL }) configurado con variable de entorno
- express-rate-limit en la ruta POST /api/candidates: máximo 20 peticiones por IP cada 15 minutos
- express.json() con límite de body: 10MB
 
### DEPENDENCIAS NECESARIAS
Lista las dependencias que necesito instalar con npm:
- multer, @types/multer
- express-validator
- helmet
- cors, @types/cors
- express-rate-limit
- uuid, @types/uuid
 
### REGISTRO DE RUTA
Muéstrame cómo registrar la nueva ruta en el archivo principal del servidor (index.ts).
``` 
---
 
## TICKET 3 — Frontend: Formulario con validación y feedback
 
```
### FASE A

@package.json
@tsconfig.json
 
El frontend usa Create React App (react-scripts 5) con React 18 y TypeScript.
NO es Vite. Necesito instalar y configurar Tailwind CSS. Haz lo siguiente paso a paso:
 
1. INSTALAR TAILWIND CSS v3 compatible con CRA:
   - Instalar como devDependencies: tailwindcss, postcss, autoprefixer
   - Ejecutar: npx tailwindcss init -p
   - Esto genera tailwind.config.js y postcss.config.js
 
2. CONFIGURAR tailwind.config.js:
   - content debe escanear: ["./src/**/*.{js,jsx,ts,tsx}"]
   - No añadir plugins por ahora
 
3. AÑADIR DIRECTIVAS DE TAILWIND en src/index.css:
   - Reemplazar el contenido existente con:
     @tailwind base;
     @tailwind components;
     @tailwind utilities;
 
4. VERIFICACIÓN:
   - Crear un componente temporal que use clases de Tailwind (ej: un div con bg-blue-500 text-white p-4 rounded)
   - Confirmar que npm start arranca sin errores y los estilos se aplican
 
Dame los comandos exactos de instalación.

### FASE B

```
@candidate-routes.ts 
 
El proyecto usa Create React App, NO Vite. Las variables de entorno usan prefijo REACT_APP_.
Usa SOLO Tailwind CSS para estilos. NO uses librerías de componentes externas (shadcn, MUI, Chakra, etc.). Crea los componentes con HTML nativo + clases de Tailwind.
 
### DIRECCIÓN DE DISEÑO
El diseño debe ser web responsive, moderno y profesional, con aspecto de producto SaaS B2B:
- Estética limpia y minimalista: mucho espacio en blanco, jerarquía visual clara, sin elementos decorativos innecesarios
- Responsive: mobile-first, una columna en móvil, dos columnas para campos cortos en desktop
- Paleta de colores sobria y profesional: fondo gris claro, cards blancas con borde sutil y sombra ligera, color primario indigo para acciones, rojo para errores, verde para éxito
- Tipografía: fuente del sistema, tamaños consistentes con jerarquía clara (título de página > título de sección > labels > body > texto de ayuda)
- Transiciones suaves en hover y focus
- Espaciado generoso entre secciones y dentro de los contenedores
- Aspecto general similar a aplicaciones como Linear, Notion o Stripe Dashboard
 
### COMPONENTES A CREAR
1. **AddCandidatePage.tsx** — Página completa con layout y el formulario
2. **CandidateForm.tsx** — Formulario principal
3. **EducationFields.tsx** — Subsección dinámica para educación
4. **WorkExperienceFields.tsx** — Subsección dinámica para experiencia laboral
5. **FileUpload.tsx** — Componente de carga de archivo
6. **Toast.tsx** — Componente de notificación (éxito/error), posición fija arriba a la derecha
 
### PÁGINA Y NAVEGACIÓN (AddCandidatePage.tsx)
- Añadir un botón "Añadir Candidato" visible en el dashboard, estilo primario
- La página del formulario debe tener un contenedor centrado con ancho máximo, un título de página, un subtítulo descriptivo y el formulario debajo
 
### FORMULARIO (CandidateForm.tsx)
Agrupar el formulario en 4 secciones visualmente separadas con cards:
  - **Sección 1: "Información Personal"** — Campos de datos básicos
  - **Sección 2: "Educación"** — Sección dinámica
  - **Sección 3: "Experiencia Laboral"** — Sección dinámica
  - **Sección 4: "Documentos"** — Subida de CV
 
Campos de Información Personal (Sección 1):
- Grid responsive: dos columnas en desktop, una en móvil
- Nombre (firstName): obligatorio
- Apellido (lastName): obligatorio
- Email: type="email", obligatorio
- Teléfono (phone): type="tel", opcional
- Dirección (address): ancho completo, opcional
- Los campos obligatorios llevan indicador visual (asterisco rojo)
- Cada campo tiene su label vinculado, y si hay error de validación, muestra un mensaje de error debajo del campo en rojo
- Los inputs deben cambiar el estilo del borde cuando hay error
 
Sección Educación (EducationFields.tsx):
- Título de sección con botón "Añadir educación" alineado a la derecha
- Array dinámico: el usuario puede añadir y eliminar entradas
- Cada entrada es un bloque con borde, con un botón de eliminar
- Campos de cada entrada en grid responsive: institución, título/grado, fecha inicio (type="date"), fecha fin (type="date")
- Si no hay entradas, mostrar un texto indicativo de que está vacío
 
Sección Experiencia Laboral (WorkExperienceFields.tsx):
- Misma estructura que educación
- Campos: empresa, puesto, fecha inicio, fecha fin, descripción (textarea, ancho completo)
 
Carga de CV (FileUpload.tsx):
- Zona de click con estilo de drop zone (borde discontinuo), que invita al usuario a seleccionar archivo
- Texto indicativo y subtexto con los formatos aceptados (PDF o DOCX) y tamaño máximo (5MB)
- Input file oculto con accept=".pdf,.docx"
- Cuando hay archivo seleccionado: mostrar el nombre del archivo con un botón para eliminarlo
- Si el archivo excede 5MB, mostrar un mensaje de error
 
### VALIDACIÓN CLIENT-SIDE
Antes de enviar:
- firstName y lastName no pueden estar vacíos
- email debe tener formato válido
- Si hay archivo, verificar que es .pdf o .docx y que no excede 5MB
- Mostrar mensajes de error inline debajo de cada campo inválido
- NO enviar el formulario si hay errores
- Nota: esta validación es UX, NO seguridad. El backend revalida todo.
 
### BOTÓN DE ENVÍO
- Fuera de las secciones, alineado a la derecha
- Estilo primario (indigo), con estado disabled cuando está enviando
- Texto normal: "Guardar Candidato"
- Estado de carga: disabled + texto "Guardando..."
 
### ENVÍO DEL FORMULARIO
- Construir un FormData con todos los campos (necesario por el archivo)
- Los campos education y workExperience deben enviarse como JSON.stringify()
- Enviar POST usando: process.env.REACT_APP_API_URL (NO VITE_API_URL)
- Mientras se envía: deshabilitar el botón con estado de carga
- NO almacenar datos del candidato en localStorage ni sessionStorage
 
### MANEJO DE RESPUESTAS (usar componente Toast.tsx propio)
Toast.tsx:
- Notificación flotante en esquina superior derecha
- Variante de éxito (fondo verde claro) y variante de error (fondo rojo claro)
- Botón × para cerrar manualmente
- Auto-cierre tras 5 segundos
- Transición suave de entrada/salida
 
Respuestas:
- 201 (éxito): Toast de éxito "Candidato añadido correctamente", limpiar formulario
- 400 (validación): Toast de error con errores del backend + marcar campos inválidos
- 409 (email duplicado): Toast de error "Ya existe un candidato con este email"
- 500 o error de red: Toast de error "Error de conexión. Por favor, inténtalo de nuevo más tarde."
 
### ACCESIBILIDAD
- Todos los inputs tienen label vinculado con htmlFor
- Mensajes de error vinculados al campo con aria-describedby
- El botón de submit indica su estado de carga con aria-busy
- El Toast tiene role="alert"
```
 