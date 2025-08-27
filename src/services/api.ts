import { Usuario, UsuarioInput, CuentaBancaria, CuentaBancariaInput, ApiResponse } from '../types';

// Configuración base de la API
const API_BASE_URL = 'https://gen-ai-spring-back-production-a608.up.railway.app/api';

// Función helper para manejar respuestas HTTP
const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error ${response.status}: ${errorText || response.statusText}`);
  }

  // Para DELETE requests que retornan 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
};

// Función helper para realizar peticiones HTTP
const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });

  return handleResponse<T>(response);
};

// ===== SERVICIOS DE USUARIOS =====

export const usuarioService = {
  // Crear nuevo usuario (POST /api/usuarios)
  crear: async (usuario: UsuarioInput): Promise<Usuario> => {
    return apiRequest<Usuario>('/usuarios', {
      method: 'POST',
      body: JSON.stringify(usuario)
    });
  },

  // Consultar usuario por ID (GET /api/usuarios/{id})
  obtenerPorId: async (id: number): Promise<Usuario> => {
    return apiRequest<Usuario>(`/usuarios/${id}`);
  },

  // Actualizar datos de usuario (PUT /api/usuarios/{id})
  actualizar: async (id: number, usuario: UsuarioInput): Promise<Usuario> => {
    return apiRequest<Usuario>(`/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(usuario)
    });
  },

  // Eliminar usuario (DELETE /api/usuarios/{id})
  eliminar: async (id: number): Promise<void> => {
    return apiRequest<void>(`/usuarios/${id}`, {
      method: 'DELETE'
    });
  },

  // Obtener todos los usuarios (GET /api/usuarios)
  obtenerTodos: async (): Promise<Usuario[]> => {
    return apiRequest<Usuario[]>('/usuarios');
  }
};

// ===== SERVICIOS DE CUENTAS BANCARIAS =====

export const cuentaService = {
  // Crear nueva cuenta bancaria (POST /api/cuentas)
  crear: async (cuenta: CuentaBancariaInput): Promise<CuentaBancaria> => {
    return apiRequest<CuentaBancaria>('/cuentas', {
      method: 'POST',
      body: JSON.stringify(cuenta)
    });
  },

  // Consultar cuenta por ID (GET /api/cuentas/{id})
  obtenerPorId: async (id: number): Promise<CuentaBancaria> => {
    return apiRequest<CuentaBancaria>(`/cuentas/${id}`);
  },

  // Actualizar datos de cuenta (PUT /api/cuentas/{id})
  actualizar: async (id: number, cuenta: CuentaBancariaInput): Promise<CuentaBancaria> => {
    return apiRequest<CuentaBancaria>(`/cuentas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(cuenta)
    });
  },

  // Eliminar cuenta bancaria (DELETE /api/cuentas/{id})
  eliminar: async (id: number): Promise<void> => {
    return apiRequest<void>(`/cuentas/${id}`, {
      method: 'DELETE'
    });
  },

  // Obtener todas las cuentas (GET /api/cuentas)
  obtenerTodas: async (): Promise<CuentaBancaria[]> => {
    return apiRequest<CuentaBancaria[]>('/cuentas');
  }
};

// ===== SERVICIOS COMBINADOS =====

export const apiService = {
  usuarios: usuarioService,
  cuentas: cuentaService
};

// Función para verificar la conectividad con el backend
export const verificarConexion = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/usuarios`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    return response.ok;
  } catch {
    return false;
  }
};

export default apiService;