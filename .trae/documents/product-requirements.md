# Documento de Requerimientos del Producto - Sistema de Gestión Bancaria

## 1. Producto General

Sistema web de gestión bancaria que permite a los usuarios registrarse, gestionar sus datos personales y administrar múltiples cuentas bancarias.

El producto resuelve la necesidad de tener una plataforma centralizada para la gestión de información personal y cuentas bancarias, dirigido a usuarios individuales y administradores del sistema.

Objetivo: Proporcionar una interfaz intuitiva y segura para la gestión completa de usuarios y cuentas bancarias.

## 2. Características Principales

### 2.1 Roles de Usuario

| Rol | Método de Registro | Permisos Principales |
|-----|-------------------|---------------------|
| Usuario Regular | Registro por email | Puede gestionar sus datos personales y cuentas bancarias |
| Administrador | Acceso privilegiado | Puede eliminar usuarios y todas sus cuentas asociadas |

### 2.2 Módulo de Características

Nuestro sistema de gestión bancaria consta de las siguientes páginas principales:

1. **Página de Registro**: formulario de registro de usuario, validación de datos.
2. **Página de Perfil de Usuario**: visualización de datos personales, lista de cuentas asociadas, opciones de edición y eliminación.
3. **Página de Gestión de Cuentas**: creación de nuevas cuentas, listado de cuentas existentes.
4. **Página de Detalles de Cuenta**: información completa de cuenta específica, opciones de edición y eliminación.
5. **Panel de Administración**: gestión de usuarios para administradores.

### 2.3 Detalles de Páginas

| Nombre de Página | Nombre del Módulo | Descripción de Características |
|------------------|-------------------|--------------------------------|
| Página de Registro | Formulario de Registro | Capturar nombre, email y contraseña. Validar datos y enviar solicitud POST. Mostrar confirmación o errores. |
| Página de Perfil de Usuario | Información Personal | Mostrar datos del usuario logueado. Permitir edición de información personal. Mostrar lista de cuentas asociadas. |
| Página de Perfil de Usuario | Gestión de Perfil | Actualizar información personal vía PUT/PATCH. Eliminar cuenta de usuario y todas sus cuentas asociadas. |
| Página de Gestión de Cuentas | Listado de Cuentas | Mostrar todas las cuentas del usuario actual. Navegación a detalles de cuenta específica. |
| Página de Gestión de Cuentas | Creación de Cuenta | Formulario para crear nueva cuenta bancaria. Validar número único y saldo inicial. Enviar solicitud POST. |
| Página de Detalles de Cuenta | Información de Cuenta | Mostrar detalles completos de cuenta específica. Incluir número, saldo, tipo y movimientos. |
| Página de Detalles de Cuenta | Edición de Cuenta | Actualizar datos de cuenta vía PUT/PATCH. Eliminar cuenta específica vía DELETE. |
| Panel de Administración | Gestión de Usuarios | Listar usuarios del sistema. Eliminar usuarios y sus cuentas asociadas. |

## 3. Proceso Principal

**Flujo de Usuario Regular:**
1. El usuario se registra en el sistema proporcionando nombre, email y contraseña
2. Accede a su perfil para consultar y actualizar su información personal
3. Visualiza la lista de sus cuentas bancarias existentes
4. Crea nuevas cuentas bancarias especificando número, saldo inicial y tipo
5. Consulta detalles específicos de cada cuenta
6. Actualiza información de cuentas existentes según necesidades
7. Elimina cuentas que ya no necesita

**Flujo de Administrador:**
1. Accede al panel de administración
2. Consulta la lista de usuarios del sistema
3. Elimina usuarios completos junto con todas sus cuentas asociadas

```mermaid
graph TD
    A[Página de Registro] --> B[Página de Perfil de Usuario]
    B --> C[Página de Gestión de Cuentas]
    C --> D[Página de Detalles de Cuenta]
    B --> E[Panel de Administración]
    C --> F[Formulario de Nueva Cuenta]
    F --> C
    D --> G[Editar Cuenta]
    G --> D
```

## 4. Diseño de Interfaz de Usuario

### 4.1 Estilo de Diseño

- **Colores primarios:** Azul corporativo (#2563eb), Verde éxito (#16a34a)
- **Colores secundarios:** Gris claro (#f8fafc), Blanco (#ffffff), Rojo error (#dc2626)
- **Estilo de botones:** Redondeados con sombra sutil, efectos hover
- **Fuente:** Sistema por defecto (sans-serif), tamaños 14px-24px
- **Estilo de layout:** Diseño de tarjetas con navegación superior, sidebar para administración
- **Iconos:** Símbolos simples en CSS, emojis para estados (✅ éxito, ❌ error, 💳 cuenta)

### 4.2 Resumen de Diseño de Páginas

| Nombre de Página | Nombre del Módulo | Elementos de UI |
|------------------|-------------------|----------------|
| Página de Registro | Formulario de Registro | Formulario centrado, campos con validación visual, botón principal azul, mensajes de estado con colores |
| Página de Perfil de Usuario | Información Personal | Layout de dos columnas, tarjeta de perfil izquierda, lista de cuentas derecha, botones de acción |
| Página de Gestión de Cuentas | Listado de Cuentas | Grid de tarjetas de cuentas, botón flotante para nueva cuenta, filtros superiores |
| Página de Detalles de Cuenta | Información de Cuenta | Tarjeta principal con detalles, botones de acción en header, tabla de movimientos |
| Panel de Administración | Gestión de Usuarios | Tabla con paginación, botones de acción por fila, confirmaciones modales |

### 4.3 Responsividad

Diseño mobile-first con adaptación a desktop. Optimización táctil para dispositivos móviles con botones de tamaño adecuado y navegación simplificada en pantallas pequeñas.