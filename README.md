# AMAC — Bolsa de Trabajo Inclusiva para Adultos Mayores

Aplicación web desarrollada con  **React (Vite)** , **Supabase (PostgreSQL, Auth y Row Level Security)** y desplegada en **Vercel** para la asociación  **AMAC ( *asociAMayores A.C.* )** . La plataforma conecta a adultos mayores con empresas empleadoras inclusivas mediante vacantes verificadas, horarios flexibles y una interfaz diseñada bajo principios de accesibilidad visual y navegación sencilla.

* **Despliegue en producción (Vercel):** [amac-react.vercel.app](https://amac-react.vercel.app/)
* **Repositorio en GitHub:** [github.com/MikeEscobar/Amac-react](https://github.com/MikeEscobar/Amac-react)
* **Video de la Demo: [drive.google.com/file/d/15q5ahGG9GJYgvBvp8gM8H5NHRBZsNzwE/view?usp=sharing](https://drive.google.com/file/d/15q5ahGG9GJYgvBvp8gM8H5NHRBZsNzwE/view?usp=sharing)**

## Equipo y Aportaciones


| Integrante        | Rol y responsabilidades principales                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Miguel**  | Desarrollo completo del **flujo de Usuario / Candidato**( **ListadoVacantes** , **DetalleVacante** , **Login** , **RegistroCandidato** , **MisSolicitudes** ), configuración de arquitectura base en React, gestión de sesión con **AuthContext** , protección de rutas ( **RutaProtegida** ) y configuración inicial de tablas y políticas RLS en Supabase. |
| **Johan**   | Desarrollo del **flujo de Empresa** : registro de empresas empleadoras ( **RegistroEmpresa** ), panel de administración y métricas de vacantes ( **MisVacantes** ) y cambio de estado de convocatorias ( **activa** , **pausada** , **cerrada** ).                                                                                                                            |
| **Edgar**   | Desarrollo del **flujo de Empresa** : formulario de publicación de nuevas ofertas laborales ( **PublicarVacante** ) con soporte de postulación telefónica y módulo de gestión de aspirantes ( **SolicitudesRecibidas** ) para revisión y actualización de estatus.                                                                                                                         |
| **Abigail** | Revisión final de calidad de código, diseño responsivo y accesibilidad (contraste WCAG, navegación por teclado y escalado tipográfico), implementación de la vista de**Edición de Perfil**( **MiPerfil** ) para candidatos y empresas, y redacción de la documentación en **README.md** .                                                                                                |

## Tecnologías Utilizadas

* **Frontend:** React, Vite, React Router ( **react-router-dom** ), CSS modular ( **variables.css** ,  **base.css** ,  **layout.css** ,  **componentes.css** ) con tipografía *Atkinson Hyperlegible* y  *Libre Baskerville* .
* **Backend y Base de Datos:** Supabase ( **@supabase/supabase-js** ), PostgreSQL, Supabase Auth y Row Level Security (RLS).
* **Despliegue:** GitHub y Vercel con reescritura de rutas SPA ( **vercel.json** ) y HTTPS habilitado.


**Instalación y Ejecución Local**

1. Requisitos previos
   Node.js 20 o superior (verificar en terminal con node -v).

**Una cuenta y proyecto activo en Supabase.**

2. **Clonar e instalar dependencias**
   Ejecuta los siguientes comandos en tu terminal:

```PowerShell
git clone https://github.com/MikeEscobar/Amac-react.git

cd Amac-react

npm install
```

3. **Configurar variables de entorno**
   Crea un archivo .env.local en la raíz del proyecto (este archivo está excluido de Git mediante .gitignore) con las credenciales públicas de tu proyecto en Supabase (Project Settings → API):

```Shell
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co

VITE_SUPABASE_PUBLISHABLE_KEY=tu_publishable_key
```

4. **Configurar la base de datos**
   Ejecuta el contenido completo de supabase/esquema.sql en el SQL Editor de Supabase y verifica en Project Settings → Data API que el esquema public y las tablas perfiles, vacantes y solicitudes estén expuestos.
5. **Levantar el servidor de desarrollo**
   Ejecuta el comando npm run dev en tu terminal y abre http://localhost:5173 en tu navegador.

## Estructura del Proyecto

* **Amac-react/**
  * **public/**
  * **src/**
    * **components/**
      * **BarraLateralEmpresa.jsx**
      * **Encabezado.jsx**
      * **Pie.jsx**
      * **RutaProtegida.jsx**
      * **TarjetaVacante.jsx**
    * **context/**
      * **AuthContext.jsx**
    * **lib/**
      * **supabase.js**
    * **pages/**
      * **DetalleVacante.jsx**
      * **ListadoVacantes.jsx**
      * **Login.jsx**
      * **MiPerfil.jsx**
      * **MisSolicitudes.jsx**
      * **MisVacantes.jsx**
      * **PublicarVacante.jsx**
      * **RegistroCandidato.jsx**
      * **RegistroEmpresa.jsx**
      * **SolicitudesRecibidas.jsx**
    * **styles/**
      * **base.css**
      * **componentes.css**
      * **layout.css**
      * **variables.css**
    * **App.jsx**
    * **main.jsx**
  * **supabase/**
    * **esquema.sql**
  * **vercel.json**
  * **package.json**

## Base de Datos y Seguridad (RLS)

El esquema SQL final se encuentra documentado en **supabase/esquema.sql** y consta de tres tablas principales en el esquema  **public** :

1. **public.perfiles:** Almacena los datos de cada usuario vinculado a **auth.users** ( **rol** :  **candidato** , **empresa** o  **admin** ,  **nombre** ,  **telefono** ,  **edad** ,  **colonia** ,  **experiencia** , **giro** y  **aprobado** ). Incluye el trigger **al_crear_usuario** ( **crear_perfil** ) que crea automáticamente el registro al completar  **signUp** .
2. **public.vacantes:** Contiene las ofertas laborales publicadas por empresas ( **empresa_id** ,  **titulo** ,  **sueldo > 0** ,  **ubicacion** ,  **horario** ,  **categoria** ,  **descripcion** ,  **requisitos** ,  **prestaciones** , **telefono_contacto** opcional y  **estado** :  **activa** ,  **pausada** ,  **cerrada** ).
3. **public.solicitudes:** Relaciona candidatos con vacantes ( **vacante_id** ,  **candidato_id** ,  **estatus** ,  **creada_en** ,  **actualizada_en** ). Cuenta con la restricción **unique (vacante_id, candidato_id)** para impedir postulaciones duplicadas y el trigger **al_actualizar_estatus_solicitud** que registra automáticamente la fecha y hora exacta cada vez que cambia el estatus.

### Diagrama Entidad-Relación (Schema Visualizer)

![1796187574759](image/README/1796187574759.png)


### Políticas de Row Level Security (RLS)

Todas las tablas tienen RLS habilitado ( **enable row level security** ) y funciones auxiliares **security definer** ( **mi_rol** ,  **candidato_aprobado** ,  **candidato_aplico** ,  **empresa_ve_candidato** ) para evitar recursión entre políticas:

* **Tabla perfiles:**
  * *Cada quien ve su perfil (SELECT):* Permite a cualquier usuario autenticado leer únicamente su propia fila ( **id = auth.uid()** ).
  * *Todos ven los perfiles de empresas (SELECT):* Permite mostrar el nombre y giro de las empresas en el catálogo público de vacantes ( **rol = empresa** ).
  * *La empresa ve a quien aplicó a sus vacantes (SELECT):* Autoriza a una empresa a consultar los datos de contacto y experiencia únicamente de los candidatos que se postularon a sus vacantes.
  * *Cada quien edita su perfil (UPDATE):* Permite actualizar solo el perfil propio, restringido mediante **GRANT UPDATE (nombre, telefono, edad, colonia, experiencia, giro)** para impedir que un usuario modifique su propio **rol** o el campo  **aprobado** .
* **Tabla vacantes:**
  * *Ver vacantes activas o las propias (SELECT):* Expone públicamente solo vacantes con  **estado = activa** , mientras cada empresa puede consultar todas las suyas (incluso pausadas o cerradas).
  * *El candidato sigue viendo las vacantes a las que aplicó (SELECT):* Garantiza historial visible en *Mis Solicitudes* aunque la empresa pause o cierre la vacante posteriormente.
  * *Solo empresas publican, a su nombre (INSERT):* Valida que **empresa_id = auth.uid()** y que el rol sea  **empresa** .
  * *La empresa edita sus vacantes (UPDATE):* Permite pausar, reactivar o cerrar únicamente las vacantes pertenecientes a la empresa autenticada.
* **Tabla solicitudes:**
  * *Candidato ve las suyas; empresa ve las de sus vacantes (SELECT):* Aísla las postulaciones para que cada candidato vea solo su historial y cada empresa vea solo los aspirantes de sus puestos.
  * *Solo candidatos aprobados se postulan (INSERT):* Exige que el candidato esté autenticado, que el estatus inicial sea **Enviada** y que **aprobado = true** en  **perfiles** .
  * *Candidato cancela si no está resuelta (UPDATE):* Permite al candidato cambiar el estatus únicamente a **Cancelada** y solo mientras siga en **Enviada** o  **En revisión** .
  * *Empresa cambia el estatus (UPDATE):* Permite a la empresa dueña de la vacante actualizar el estatus a  **En revisión** , **Aceptada** o **Rechazada** siempre que no haya sido cancelada, limitando la modificación exclusivamente a la columna **estatus** mediante  **GRANT UPDATE (estatus)** .

## Tabla de Requerimientos Funcionales (RF)


| **ID**     | **Requerimiento**                                                                | **Módulo / Vista**                                       | **Estado**    |
| ---------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------- |
| **RF-001** | Listado público de vacantes activas desde BD                                          | **ListadoVacantes.jsx**                                   | **Completo**  |
| **RF-002** | Búsqueda por palabra clave y filtro por horario o categoría                          | **ListadoVacantes.jsx**                                   | **Completo**  |
| **RF-003** | Consulta de detalle completo de vacante                                                | **DetalleVacante.jsx**                                    | **Completo**  |
| **RF-004** | Postulación a vacante sin duplicados ( **unique** )                             | **DetalleVacante.jsx**/**esquema.sql**              | **Completo**  |
| **RF-005** | Consulta de historial de solicitudes del candidato                                     | **MisSolicitudes.jsx**                                    | **Completo**  |
| **RF-006** | Cancelación de solicitud con confirmación (bloqueada si ya fue resuelta)             | **MisSolicitudes.jsx**                                    | **Completo**  |
| **RF-007** | Mensaje informativo cuando no hay vacantes que coincidan con la búsqueda              | **ListadoVacantes.jsx**                                   | **Completo**  |
| **RF-008** | Inicio de sesión con mensaje genérico ante credenciales inválidas                   | **Login.jsx**                                             | **Completo**  |
| **RF-009** | Cierre de sesión seguro                                                               | **Encabezado.jsx**                                        | **Completo**  |
| **RF-010** | Protección de rutas por rol y aislamiento de datos con RLS                            | **RutaProtegida.jsx**/**esquema.sql**               | **Completo**  |
| **RF-011** | Registro de candidato con creación automática de perfil                              | **RegistroCandidato.jsx**/**esquema.sql**           | **Completo**  |
| **RF-012** | Validación de datos personales y experiencia del candidato                            | **RegistroCandidato.jsx**                                 | **Completo**  |
| **RF-013** | Aceptación obligatoria de términos y privacidad                                      | **RegistroCandidato.jsx**                                 | **Completo**  |
| **RF-014** | *(Extra)*Edición de perfil del candidato                                              | **MiPerfil.jsx**                                          | **Completo**  |
| **RF-015** | Registro de empresa empleadora inclusiva                                               | **RegistroEmpresa.jsx**                                   | **Completo**  |
| **RF-016** | *(Extra)*Carga de logotipo de empresa en Supabase Storage                              | **RegistroEmpresa.jsx**                                   | **Pendiente** |
| **RF-017** | *(Extra)*Edición de perfil de empresa                                                 | **MiPerfil.jsx**                                          | **Completo**  |
| **RF-019** | Publicación de vacantes con teléfono de contacto opcional                            | **PublicarVacante.jsx**                                   | **Completo**  |
| **RF-020** | Listado de vacantes propias de la empresa con conteo de solicitudes                    | **MisVacantes.jsx**                                       | **Completo**  |
| **RF-021** | Pausar, reactivar y cerrar vacantes                                                    | **MisVacantes.jsx**                                       | **Completo**  |
| **RF-022** | Visualización de candidatos postulados por vacante                                    | **SolicitudesRecibidas.jsx**                              | **Completo**  |
| **RF-024** | Cambio de estatus de solicitud y registro de fecha/hora de actualización*(Extra)*     | **SolicitudesRecibidas.jsx**/**MisSolicitudes.jsx** | **Completo**  |
| **RF-029** | (Extra)Recuperación de contraseña                                                    | Sin asignar                                                     | Pendiente           |
| **RF-041** | (Extra)Guardado de vacantes favoritas                                                  | Sin asignar                                                     | Pendiente           |
| **RF-051** | Contacto telefónico directo con la empresa ( **tel:** ) cuando esté habilitado | **DetalleVacante.jsx**                                    | **Completo**  |
| **RF-054** | Validación y aprobación de candidatos por AMAC para poder postularse                 | **esquema.sql**/ Supabase Table Editor                    | **Completo**  |
| **RF-055** | (Extra)Proceso de selección por etapas personalizadas                                 | Sin asignar                                                     | Pendiente           |

## Cuentas de Prueba

Para probar todos los flujos y políticas RLS directamente en la aplicación desplegada en Vercel, utiliza las siguientes credenciales:


| **Rol / Escenario**                                     | **Correo electrónico** | **Contraseña** | **Comportamiento esperado**                                                                                         |
| ------------------------------------------------------------- | ----------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Candidato aprobado**( **aprobado = true** )     | roberto_Prueba@gmail.com      | prueba123             | Puede postularse a vacantes, editar su perfil, ver el historial y cancelar solicitudes pendientes.                        |
| **Candidato sin aprobar**( **aprobado = false** ) | Juan_pendiente@gmail.com      | prueba123             | Puede iniciar sesión y editar su perfil, pero RLS bloquea la postulación hasta que AMAC apruebe su cuenta.              |
| **Empresa**( **rol = empresa** )                  | empresa@prueba.com            | 123456                | Accede al panel empresarial para publicar o pausar vacantes, editar perfil de empresa y actualizar estatus de candidatos. |
