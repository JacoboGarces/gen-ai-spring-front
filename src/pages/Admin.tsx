import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Modal, Input } from '../components';
import { usuarioService, cuentaService } from '../services/api';
import { Usuario, UsuarioInput, CuentaBancaria, FormErrors } from '../types';
import { 
  Users, 
  UserPlus, 
  Edit, 
  Trash2, 
  Eye, 
  BarChart3,
  CreditCard,
  DollarSign,
  TrendingUp,
  Settings,
  Download,
  RefreshCw
} from 'lucide-react';

const Admin: React.FC = () => {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cuentas, setCuentas] = useState<CuentaBancaria[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUsuario, setSelectedUsuario] = useState<Usuario | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  
  const [formData, setFormData] = useState<UsuarioInput>({
    numeroIdentificacion: '',
    nombre: '',
    correo: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usuariosData, cuentasData] = await Promise.all([
        usuarioService.obtenerTodos(),
        cuentaService.obtenerTodas()
      ]);

      setUsuarios(usuariosData);
      setCuentas(cuentasData);
    } catch (error) {
      console.error('Error al cargar datos:', error);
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

    if (!formData.correo.trim()) {
      newErrors.correo = 'El correo es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.correo)) {
      newErrors.correo = 'El correo no es válido';
    }

    // Verificar correo único (solo en creación o si cambió en edición)
    const correoExists = usuarios.some(u => 
      u.correo === formData.correo && 
      (!selectedUsuario || u.idUsuario !== selectedUsuario.idUsuario)
    );
    
    if (correoExists) {
      newErrors.correo = 'Este correo ya está registrado';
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

  const resetForm = () => {
    setFormData({
      numeroIdentificacion: '',
      nombre: '',
      correo: ''
    });
    setErrors({});
  };

  const handleCreate = async () => {
    if (!validateForm()) return;

    try {
      const usuarioInput: UsuarioInput = {
        numeroIdentificacion: formData.numeroIdentificacion,
        nombre: formData.nombre,
        correo: formData.correo
      };

      await usuarioService.crear(usuarioInput);
      await loadData();
      setShowCreateModal(false);
      resetForm();
      alert('Usuario creado exitosamente');
    } catch (error) {
      console.error('Error al crear usuario:', error);
      alert('Error al crear usuario');
    }
  };

  const handleEdit = (usuario: Usuario) => {
    setSelectedUsuario(usuario);
    setFormData({
      numeroIdentificacion: usuario.numeroIdentificacion,
      nombre: usuario.nombre,
      correo: usuario.correo
    });
    setShowEditModal(true);
  };

  const handleUpdate = async () => {
    if (!validateForm() || !selectedUsuario) return;

    try {
      const usuarioInput: UsuarioInput = {
        numeroIdentificacion: formData.numeroIdentificacion,
        nombre: formData.nombre,
        correo: formData.correo
      };

      await usuarioService.actualizar(selectedUsuario.idUsuario, usuarioInput);
      await loadData();
      setShowEditModal(false);
      setSelectedUsuario(null);
      resetForm();
      alert('Usuario actualizado exitosamente');
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      alert('Error al actualizar usuario');
    }
  };

  const handleDelete = async () => {
    if (!selectedUsuario) return;

    // Verificar si el usuario tiene cuentas asociadas
    const cuentasUsuario = cuentas.filter(c => c.usuario.idUsuario === selectedUsuario.idUsuario);
    if (cuentasUsuario.length > 0) {
      alert(`No se puede eliminar el usuario porque tiene ${cuentasUsuario.length} cuenta(s) asociada(s). Elimine primero las cuentas.`);
      return;
    }

    try {
      await usuarioService.eliminar(selectedUsuario.idUsuario);
      await loadData();
      setShowDeleteModal(false);
      setSelectedUsuario(null);
      alert('Usuario eliminado exitosamente');
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      alert('Error al eliminar usuario');
    }
  };

  const getCuentasUsuario = (idUsuario: number): CuentaBancaria[] => {
    return cuentas.filter(c => c.usuario.idUsuario === idUsuario);
  };

  const getSaldoTotalUsuario = (idUsuario: number): number => {
    return getCuentasUsuario(idUsuario).reduce((sum, cuenta) => sum + cuenta.saldo, 0);
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };



  // Estadísticas del sistema
  const totalSaldoSistema = cuentas.reduce((sum, cuenta) => sum + cuenta.saldo, 0);
  const usuariosConCuentas = usuarios.filter(u => getCuentasUsuario(u.idUsuario).length > 0).length;
  const promedioSaldoPorUsuario = usuariosConCuentas > 0 ? totalSaldoSistema / usuariosConCuentas : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando panel de administración...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center">
              <Settings className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Panel de Administración</h1>
                <p className="text-gray-600">Gestión completa del sistema bancario</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <Button
                onClick={loadData}
                variant="secondary"
                className="flex items-center"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Actualizar
              </Button>
              <Button
                onClick={() => {
                  resetForm();
                  setShowCreateModal(true);
                }}
                variant="primary"
                className="flex items-center"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Nuevo Usuario
              </Button>
            </div>
          </div>

          {/* Estadísticas del sistema */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="p-6 text-center">
              <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-600 mb-1">{usuarios.length}</div>
              <div className="text-gray-600">Total Usuarios</div>
            </Card>
            
            <Card className="p-6 text-center">
              <CreditCard className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-600 mb-1">{cuentas.length}</div>
              <div className="text-gray-600">Total Cuentas</div>
            </Card>
            
            <Card className="p-6 text-center">
              <DollarSign className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <div className="text-lg font-bold text-purple-600 mb-1">
                {formatCurrency(totalSaldoSistema)}
              </div>
              <div className="text-gray-600">Saldo Total Sistema</div>
            </Card>
            
            <Card className="p-6 text-center">
              <TrendingUp className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <div className="text-lg font-bold text-orange-600 mb-1">
                {formatCurrency(promedioSaldoPorUsuario)}
              </div>
              <div className="text-gray-600">Promedio por Usuario</div>
            </Card>
          </div>


        </div>

        {/* Lista de usuarios */}
        {usuarios.length === 0 ? (
          <Card className="p-12 text-center">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">
              {usuarios.length === 0 ? 'No hay usuarios registrados' : 'No se encontraron usuarios'}
            </h3>
            <p className="text-gray-600 mb-6">
              {usuarios.length === 0 
                ? 'Cree el primer usuario para comenzar'
                : 'Intente ajustar los filtros de búsqueda'
              }
            </p>
            {usuarios.length === 0 && (
              <Button
                onClick={() => {
                  resetForm();
                  setShowCreateModal(true);
                }}
                variant="primary"
              >
                Crear Primer Usuario
              </Button>
            )}
          </Card>
        ) : (
          <div className="space-y-4">
            {usuarios.map((usuario) => {
              const cuentasUsuario = getCuentasUsuario(usuario.idUsuario);
              const saldoTotal = getSaldoTotalUsuario(usuario.idUsuario);
              
              return (
                <Card key={usuario.idUsuario} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center flex-1">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                        <Users className="w-6 h-6 text-blue-600" />
                      </div>
                      
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <h3 className="font-semibold text-gray-900">{usuario.nombre}</h3>
                          <p className="text-sm text-gray-600">{usuario.correo}</p>
                        </div>
                        
                        <div>
                          <p className="text-sm text-gray-600">
                            <strong>Identificación:</strong> {usuario.numeroIdentificacion}
                          </p>
                          <p className="text-sm text-gray-600">
                            <strong>ID:</strong> {usuario.idUsuario}
                          </p>
                        </div>
                        
                        <div>
                          <p className="text-sm text-gray-600">
                            <strong>Cuentas:</strong> {cuentasUsuario.length}
                          </p>
                          <p className="text-sm text-gray-600">
                            <strong>Saldo Total:</strong> {formatCurrency(saldoTotal)}
                          </p>
                        </div>
                        
                        <div className="text-right">
                          <p className="text-sm text-gray-600 mb-1">
                            <strong>Correo:</strong>
                          </p>
                          <p className="text-sm text-gray-700">{usuario.correo}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 ml-4">
                      <Button
                        onClick={() => navigate(`/perfil/${usuario.idUsuario}`)}
                        variant="primary"
                        className="flex items-center"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Ver
                      </Button>
                      <Button
                        onClick={() => handleEdit(usuario)}
                        variant="secondary"
                        className="flex items-center"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => {
                          setSelectedUsuario(usuario);
                          setShowDeleteModal(true);
                        }}
                        variant="danger"
                        className="flex items-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Acciones rápidas */}
        <div className="mt-8 flex justify-center space-x-4">
          <Button
            onClick={() => navigate('/cuentas')}
            variant="secondary"
            className="flex items-center"
          >
            <CreditCard className="w-4 h-4 mr-2" />
            Gestionar Cuentas
          </Button>
          <Button
            onClick={() => alert('Función de reportes en desarrollo')}
            variant="secondary"
            className="flex items-center"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            Ver Reportes
          </Button>
          <Button
            onClick={() => alert('Función de exportar en desarrollo')}
            variant="secondary"
            className="flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar Datos
          </Button>
        </div>
      </div>

      {/* Modal de crear usuario */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          resetForm();
        }}
        title="Crear Nuevo Usuario"
      >
        <div className="p-6">
          <div className="space-y-4">
            <Input
              label="Nombre Completo"
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              error={errors.nombre}
              placeholder="Ej: Juan Pérez"
              required
            />

            <Input
              label="Número de Identificación"
              name="numeroIdentificacion"
              value={formData.numeroIdentificacion}
              onChange={handleInputChange}
              error={errors.numeroIdentificacion}
              placeholder="Ej: 12345678"
              required
            />

            <Input
              label="Correo"
              name="correo"
              type="email"
              value={formData.correo}
              onChange={handleInputChange}
              error={errors.correo}
              placeholder="Ej: juan@email.com"
              required
            />
          </div>

          <div className="flex justify-end space-x-4 mt-6">
            <Button
              onClick={() => {
                setShowCreateModal(false);
                resetForm();
              }}
              variant="secondary"
            >
              Cancelar
            </Button>
            <Button onClick={handleCreate} variant="primary">
              Crear Usuario
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal de editar usuario */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedUsuario(null);
          resetForm();
        }}
        title="Editar Usuario"
      >
        <div className="p-6">
          <div className="space-y-4">
            <Input
              label="Nombre Completo"
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              error={errors.nombre}
              required
            />

            <Input
              label="Número de Identificación"
              name="numeroIdentificacion"
              value={formData.numeroIdentificacion}
              onChange={handleInputChange}
              error={errors.numeroIdentificacion}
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

          <div className="flex justify-end space-x-4 mt-6">
            <Button
              onClick={() => {
                setShowEditModal(false);
                setSelectedUsuario(null);
                resetForm();
              }}
              variant="secondary"
            >
              Cancelar
            </Button>
            <Button onClick={handleUpdate} variant="primary">
              Actualizar Usuario
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal de confirmación de eliminación */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedUsuario(null);
        }}
        title="Confirmar Eliminación"
      >
        <div className="p-6">
          {selectedUsuario && (
            <>
              <p className="text-gray-700 mb-4">
                ¿Está seguro de que desea eliminar al usuario <strong>{selectedUsuario.nombre}</strong>?
              </p>
              
              {getCuentasUsuario(selectedUsuario.idUsuario).length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <p className="text-red-800 text-sm">
                    <strong>Advertencia:</strong> Este usuario tiene {getCuentasUsuario(selectedUsuario.idUsuario).length} cuenta(s) asociada(s). 
                    Debe eliminar primero todas las cuentas antes de eliminar el usuario.
                  </p>
                </div>
              )}
              
              <p className="text-gray-600 text-sm mb-6">
                Esta acción no se puede deshacer.
              </p>
            </>
          )}
          
          <div className="flex justify-end space-x-4">
            <Button
              onClick={() => {
                setShowDeleteModal(false);
                setSelectedUsuario(null);
              }}
              variant="secondary"
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleDelete} 
              variant="danger"
              disabled={selectedUsuario ? getCuentasUsuario(selectedUsuario.idUsuario).length > 0 : false}
            >
              Eliminar Usuario
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Admin;