import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Card } from '../components';
import { usuarioService } from '../services/api';
import { UsuarioInput, FormErrors } from '../types';

const Registro: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formData, setFormData] = useState<UsuarioInput>({
    numeroIdentificacion: '',
    nombre: '',
    correo: ''
  });

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Validar número de identificación
    if (!formData.numeroIdentificacion.trim()) {
      newErrors.numeroIdentificacion = 'El número de identificación es requerido';
    } else if (formData.numeroIdentificacion.trim().length < 6) {
      newErrors.numeroIdentificacion = 'El número de identificación debe tener al menos 6 caracteres';
    }

    // Validar nombre
    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    } else if (formData.nombre.trim().length < 2) {
      newErrors.nombre = 'El nombre debe tener al menos 2 caracteres';
    }

    // Validar correo
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.correo.trim()) {
      newErrors.correo = 'El correo es requerido';
    } else if (!emailRegex.test(formData.correo)) {
      newErrors.correo = 'El correo no tiene un formato válido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const usuario = await usuarioService.crear(formData);
      
      // Mostrar mensaje de éxito
      alert(`Usuario registrado exitosamente. ID: ${usuario.idUsuario}`);
      
      // Redirigir al perfil del usuario recién creado
      navigate(`/perfil/${usuario.idUsuario}`);
    } catch (error) {
      console.error('Error al registrar usuario:', error);
      alert('Error al registrar usuario. Por favor, intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Registro de Usuario
          </h1>
          <p className="text-gray-600">
            Complete el formulario para crear su cuenta bancaria
          </p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Número de Identificación"
              name="numeroIdentificacion"
              type="text"
              value={formData.numeroIdentificacion}
              onChange={handleInputChange}
              error={errors.numeroIdentificacion}
              placeholder="Ingrese su número de identificación"
              required
            />

            <Input
              label="Nombre completo"
              name="nombre"
              type="text"
              value={formData.nombre}
              onChange={handleInputChange}
              error={errors.nombre}
              placeholder="Ingrese su nombre completo"
              required
            />

            <Input
              label="Correo electrónico"
              name="correo"
              type="email"
              value={formData.correo}
              onChange={handleInputChange}
              error={errors.correo}
              placeholder="ejemplo@correo.com"
              required
            />

            <div className="flex flex-col space-y-4">
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="w-full"
              >
                {loading ? 'Registrando...' : 'Registrar Usuario'}
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/')}
                className="w-full"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </Card>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            ¿Ya tiene una cuenta?{' '}
            <button
              onClick={() => navigate('/perfil')}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Ver perfil
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Registro;