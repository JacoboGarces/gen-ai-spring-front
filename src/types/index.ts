// Tipos TypeScript para el sistema de gestión bancaria

// Tipo para Usuario basado en la documentación API
export interface Usuario {
  idUsuario: number;
  numeroIdentificacion: string;
  nombre: string;
  correo: string;
}

// Tipo para datos de entrada al crear/actualizar usuario
export interface UsuarioInput {
  numeroIdentificacion: string;
  nombre: string;
  correo: string;
}

// Tipo para CuentaBancaria basado en la documentación API
export interface CuentaBancaria {
  idCuenta: number;
  numero: string;
  saldo: number;
  tipoCuenta: string;
  usuario: Usuario;
}

// Tipo para datos de entrada al crear/actualizar cuenta bancaria
export interface CuentaBancariaInput {
  numero: string;
  saldo: number;
  tipoCuenta: string;
  usuario: Usuario;
}

// Tipo para Movimiento (para futuras extensiones)
export interface Movimiento {
  id: number;
  fecha: string;
  tipo: 'DEPOSITO' | 'RETIRO' | 'TRANSFERENCIA';
  monto: number;
  descripcion: string;
  idCuentaOrigen?: number;
  idCuentaDestino?: number;
}

// Tipo para datos de entrada al crear movimiento
export interface MovimientoInput {
  tipo: 'DEPOSITO' | 'RETIRO' | 'TRANSFERENCIA';
  monto: number;
  descripcion: string;
  idCuentaOrigen?: number;
  idCuentaDestino?: number;
}

// Tipo genérico para respuestas de la API
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Tipos para formularios
export interface FormErrors {
  [key: string]: string;
}

// Tipos para el estado de la aplicación
export interface AppState {
  currentUser: Usuario | null;
  isLoading: boolean;
  error: string | null;
}

// Tipos para navegación
export interface NavItem {
  path: string;
  label: string;
  icon?: string;
}

// Tipos para componentes de UI
export interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  className?: string;
}

export interface InputProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export interface CardProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

// Constantes para tipos de cuenta según la documentación API
export const TIPOS_CUENTA = {
  AHORRO: 'AHORRO',
  CORRIENTE: 'CORRIENTE'
} as const;

export type TipoCuenta = typeof TIPOS_CUENTA[keyof typeof TIPOS_CUENTA];