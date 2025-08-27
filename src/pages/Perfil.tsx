import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Card, Modal, Input } from '../components';
import { usuarioService, cuentaService } from '../services/api';
import { Usuario, CuentaBancaria, UsuarioInput, FormErrors } from '../types';
import { Edit, Trash2, Plus, CreditCard, User, Mail } from 'lucide-react';

const Perfil: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cuentas, setCuentas] = useState<CuentaBancaria[]>([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formData, setFormData] = useState<UsuarioInput>({
    numeroIdentificacion: '',
    nombre: '',
    correo: ''
  });

  useEffect(() => {
    if (id) {
      loadUserData(parseInt(id));
    } else {
      // Si no hay ID, mostrar formulario para buscar usuario
      setLoading(false);
    }
  }, [id]);

  const loadUserData = async (userId: number) => {
    try {
      setLoading(true);
      
      // Cargar datos del usuario
      const userData = await usuarioService.obtenerPorId(userId);
      setUsuario(userData);
      setFormData({
        numeroIdentificacion: userData.numeroIdentificacion,
        nombre: userData.nombre,
        correo: userData.correo
      });

      // Cargar todas las cuentas y filtrar por usuario
      const todasLasCuentas = await cuentaService.obtenerTodas();
      const cuentasDelUsuario = todasLasCuentas.filter(cuenta => cuenta.usuario.idUsuario === userId);
      setCuentas(cuentasDelUsuario);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('Error al cargar los datos del usuario');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.numeroIdentificacion.trim()) {
      newErrors.numeroIdentificacion = 'El número de identificación es requerido';
    }

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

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
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSave = async () => {
    if (!validateForm() || !usuario) return;

    try {
      const updatedUser = await usuarioService.actualizar(usuario.idUsuario, formData);
      setUsuario(updatedUser);
      setEditMode(false);
      alert('Usuario actualizado exitosamente');
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      alert('Error al actualizar usuario');
    }
  };

  const handleDelete = async () => {
    if (!usuario) return;

    try {
      await usuarioService.eliminar(usuario.idUsuario);
      alert('Usuario eliminado exitosamente');
      navigate('/');
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      alert('Error al eliminar usuario');
    }
    setShowDeleteModal(false);
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  if (!id) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-md mx-auto">
          <Card className="p-8 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Buscar Perfil</h1>
            <p className="text-gray-600 mb-6">Ingrese el ID del usuario para ver su perfil</p>
            <Button
              onClick={() => navigate('/admin/usuarios')}
              variant="primary"
              className="w-full"
            >
              Ir a Administración de Usuarios
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Usuario no encontrado</h1>
          <p className="text-gray-600 mb-6">El usuario con ID {id} no existe</p>
          <Button onClick={() => navigate('/')} variant="primary">
            Volver al inicio
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header del perfil */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Perfil de Usuario</h1>
          <p className="text-gray-600">Gestione la información personal y cuentas bancarias</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Información personal */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Información Personal
                </h2>
                <div className="flex space-x-2">
                  {!editMode ? (
                    <>
                      <Button
                        onClick={() => setEditMode(true)}
                        variant="secondary"
                        className="flex items-center"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Editar
                      </Button>
                      <Button
                        onClick={() => setShowDeleteModal(true)}
                        variant="danger"
                        className="flex items-center"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Eliminar
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button onClick={handleSave} variant="primary">
                        Guardar
                      </Button>
                      <Button
                        onClick={() => {
                          setEditMode(false);
                          setFormData({
                            numeroIdentificacion: usuario.numeroIdentificacion,
                            nombre: usuario.nombre,
                            correo: usuario.correo
                          });
                          setErrors({});
                        }}
                        variant="secondary"
                      >
                        Cancelar
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {editMode ? (
                <div className="space-y-4">
                  <Input
                    label="Número de Identificación"
                    name="numeroIdentificacion"
                    value={formData.numeroIdentificacion}
                    onChange={handleInputChange}
                    error={errors.numeroIdentificacion}
                    required
                  />
                  <Input
                    label="Nombre"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleInputChange}
                    error={errors.nombre}
                    required
                  />
                  <Input
                    label="Correo"
                    name="correo"
                    type="email"
                    value={formData.correo}
                    onChange={handleInputChange}
                    error={errors.correo}
                    required
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center text-gray-700">
                    <User className="w-5 h-5 mr-3 text-gray-400" />
                    <div>
                      <p className="font-medium">{usuario.nombre}</p>
                      <p className="text-sm text-gray-500">ID: {usuario.idUsuario}</p>
                    </div>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <User className="w-5 h-5 mr-3 text-gray-400" />
                    <p>{usuario.numeroIdentificacion}</p>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <Mail className="w-5 h-5 mr-3 text-gray-400" />
                    <p>{usuario.correo}</p>
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Resumen de cuentas */}
          <div>
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <CreditCard className="w-5 h-5 mr-2" />
                Resumen de Cuentas
              </h3>
              <div className="space-y-3">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{cuentas.length}</p>
                  <p className="text-sm text-gray-600">Cuentas Activas</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-lg font-semibold text-green-600">
                    {formatCurrency(cuentas.reduce((sum, cuenta) => sum + cuenta.saldo, 0))}
                  </p>
                  <p className="text-sm text-gray-600">Saldo Total</p>
                </div>
              </div>
              <Button
                onClick={() => navigate('/cuentas')}
                variant="primary"
                className="w-full mt-4"
              >
                Ver Todas las Cuentas
              </Button>
            </Card>
          </div>
        </div>

        {/* Lista de cuentas */}
        <div className="mt-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Cuentas Bancarias</h2>
            <Button
              onClick={() => navigate('/cuentas')}
              variant="primary"
              className="flex items-center"
            >
              <Plus className="w-4 h-4 mr-1" />
              Nueva Cuenta
            </Button>
          </div>

          {cuentas.length === 0 ? (
            <Card className="p-8 text-center">
              <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No hay cuentas registradas</h3>
              <p className="text-gray-600 mb-4">Cree su primera cuenta bancaria para comenzar</p>
              <Button onClick={() => navigate('/cuentas')} variant="primary">
                Crear Primera Cuenta
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cuentas.map((cuenta) => (
                <Card key={cuenta.idCuenta} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">{cuenta.tipoCuenta}</h3>
                      <p className="text-sm text-gray-500">#{cuenta.numero}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-600">
                        {formatCurrency(cuenta.saldo)}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => navigate(`/cuentas/${cuenta.idCuenta}`)}
                    variant="secondary"
                    className="w-full"
                  >
                    Ver Detalles
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal de confirmación de eliminación */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Confirmar Eliminación"
      >
        <div className="p-6">
          <p className="text-gray-700 mb-6">
            ¿Está seguro de que desea eliminar este usuario? Esta acción no se puede deshacer.
          </p>
          <div className="flex justify-end space-x-4">
            <Button
              onClick={() => setShowDeleteModal(false)}
              variant="secondary"
            >
              Cancelar
            </Button>
            <Button onClick={handleDelete} variant="danger">
              Eliminar Usuario
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Perfil;