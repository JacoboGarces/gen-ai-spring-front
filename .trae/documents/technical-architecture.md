# Documento de Arquitectura Técnica - Sistema de Gestión Bancaria

## 1. Diseño de Arquitectura

```mermaid
graph TD
    A[Navegador del Usuario] --> B[Aplicación Frontend React]
    B --> C[API Backend]
    
    subgraph "Capa Frontend"
        B
    end
    
    subgraph "Capa Backend (Existente)"
        C
    end
```

## 2. Descripción de Tecnología

- Frontend: React@18 + TypeScript@5 + Vite@5
- Backend: API REST existente
- Estilos: CSS puro (sin librerías externas)

## 3. Definiciones de Rutas

| Ruta | Propósito |
|------|----------|
| / | Página principal con navegación a registro/login |
| /register | Página de registro de nuevos usuarios |
| /profile/:idUsuario | Página de perfil de usuario con datos personales y cuentas |
| /accounts | Página de gestión de cuentas bancarias del usuario |
| /accounts/:idCuenta | Página de detalles de cuenta bancaria específica |
| /admin | Panel de administración para gestión de usuarios |

## 4. Definiciones de API

### 4.1 API Principal

**Gestión de Usuarios**

```
POST /api/usuarios
```

Request:
| Nombre Parámetro | Tipo Parámetro | Requerido | Descripción |
|------------------|----------------|-----------|-------------|
| numeroIdentificacion | string | false | Número de identificación del usuario |
| nombre | string | true | Nombre completo del usuario |
| correo | string | true | Correo electrónico único |

Response:
| Nombre Parámetro | Tipo Parámetro | Descripción |
|------------------|----------------|-------------|
| success | boolean | Estado de la operación |
| message | string | Mensaje de confirmación o error |
| idUsuario | number | ID del usuario creado |

Ejemplo:
```json
{
  "numeroIdentificacion": "12345678",
  "nombre": "Juan Pérez",
  "correo": "juan@email.com"
}
```

```
GET /api/usuarios/{id}
```

Response:
| Nombre Parámetro | Tipo Parámetro | Descripción |
|------------------|----------------|-------------|
| idUsuario | number | ID del usuario |
| numeroIdentificacion | string | Número de identificación |
| nombre | string | Nombre del usuario |
| correo | string | Correo del usuario |
| cuentas | array | Lista de cuentas bancarias |

```
PUT /api/usuarios/{id}
```

Request:
| Nombre Parámetro | Tipo Parámetro | Requerido | Descripción |
|------------------|----------------|-----------|-------------|
| numeroIdentificacion | string | false | Nuevo número de identificación |
| nombre | string | false | Nuevo nombre del usuario |
| correo | string | false | Nuevo correo del usuario |

```
DELETE /api/usuarios/{id}
```

Response:
| Nombre Parámetro | Tipo Parámetro | Descripción |
|------------------|----------------|-------------|
| success | boolean | Estado de la eliminación |
| message | string | Mensaje de confirmación |

**Gestión de Cuentas Bancarias**

```
POST /api/cuentas
```

Request:
| Nombre Parámetro | Tipo Parámetro | Requerido | Descripción |
|------------------|----------------|-----------|-------------|
| numero | string | true | Número único de cuenta |
| saldo | number | true | Saldo inicial de la cuenta |
| tipoCuenta | string | true | Tipo de cuenta (ahorros, corriente) |
| idUsuario | number | true | ID del usuario propietario |

```
GET /api/cuentas/{id}
```

Response:
| Nombre Parámetro | Tipo Parámetro | Descripción |
|------------------|----------------|-------------|
| idCuenta | number | ID de la cuenta |
| numero | string | Número de cuenta |
| saldo | number | Saldo actual |
| tipoCuenta | string | Tipo de cuenta |
| usuario | object | Información del usuario propietario |
| movimientos | array | Lista de movimientos |

```
PUT /api/cuentas/{id}
```

Request:
| Nombre Parámetro | Tipo Parámetro | Requerido | Descripción |
|------------------|----------------|-----------|-------------|
| numero | string | false | Nuevo número de cuenta |
| tipoCuenta | string | false | Nuevo tipo de cuenta |
| saldo | number | false | Nuevo saldo |

```
DELETE /api/cuentas/{id}
```

```
GET /api/usuarios/{idUsuario}/cuentas
```

Response:
| Nombre Parámetro | Tipo Parámetro | Descripción |
|------------------|----------------|-------------|
| cuentas | array | Lista de todas las cuentas del usuario |

## 5. Modelo de Datos

### 5.1 Definición del Modelo de Datos

```mermaid
erDiagram
    USUARIO ||--o{ CUENTA_BANCARIA : posee
    
    USUARIO {
        long idUsuario PK
        string numeroIdentificacion
        string nombre
        string correo
    }
    
    CUENTA_BANCARIA {
        long idCuenta PK
        string numero
        double saldo
        string tipoCuenta
        long idUsuario FK
    }
    
    MOVIMIENTO {
        int id PK
        long idCuenta FK
        decimal monto
        string tipo
        string descripcion
        datetime fecha
    }
    
    CUENTA_BANCARIA ||--o{ MOVIMIENTO : tiene
```

### 5.2 Tipos TypeScript

```typescript
// Tipos de datos para el frontend
interface Usuario {
  idUsuario: number;
  numeroIdentificacion?: string;
  nombre: string;
  correo: string;
  cuentas?: CuentaBancaria[];
}

interface CuentaBancaria {
  idCuenta: number;
  numero: string;
  saldo: number;
  tipoCuenta: string;
  usuario?: Usuario;
  movimientos?: Movimiento[];
}

interface Movimiento {
  id: number;
  idCuenta: number;
  monto: number;
  tipo: 'ingreso' | 'egreso';
  descripcion: string;
  fecha: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}
```