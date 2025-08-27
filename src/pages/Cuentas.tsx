import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Modal, Input } from '../components';
import { cuentaService, usuarioService } from '../services/api';
import { CuentaBancaria, CuentaBancariaInput, Usuario, FormErrors, TipoCuenta } from '../types';
import { Plus, CreditCard, Edit, Trash2, Eye } from 'lucide-react';

const Cuentas: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [cuentas, setCuentas] = useState<CuentaBancaria[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCuenta, setSelectedCuenta] = useState<CuentaBancaria | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  
  const [formData, setFormData] = useState({
    numero: '',
    saldo: '',
    tipoCuenta: 'AHORROS',
    idUsuario: 0
  });

  const tiposCuenta: TipoCuenta[] = ['AHORRO', 'CORRIENTE'];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Cargar todas las cuentas
      const cuentasData = await cuentaService.obtenerTodas();
      setCuentas(cuentasData);

      // Cargar todos los usuarios para el selector
      const usuariosData = await usuarioService.obtenerTodos();
      setUsuarios(usuariosData);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.numero.trim()) {
      newErrors.numero = 'El número de cuenta es requerido';
    } else if (formData.numero.length < 8) {
      newErrors.numero = 'El número de cuenta debe tener al menos 8 dígitos';
    }

    if (Number(formData.saldo) < 0) {
      newErrors.saldo = 'El saldo no puede ser negativo';
    }

    if (formData.idUsuario <= 0) {
      newErrors.idUsuario = 'Debe seleccionar un usuario válido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const resetForm = () => {
    setFormData({
      numero: '',
      saldo: '',
      tipoCuenta: 'AHORROS',
      idUsuario: 0
    });
    setErrors({});
  };

  const handleCreate = async () => {
    if (!validateForm()) return;

    try {
      const usuario = usuarios.find(u => Number(u.idUsuario) === Number(formData.idUsuario));
      if (!usuario) {
        alert('Usuario no encontrado');
        return;
      }

      const cuentaData: CuentaBancariaInput = {
        numero: formData.numero,
        saldo: Number(formData.saldo),
        tipoCuenta: formData.tipoCuenta as 'AHORRO' | 'CORRIENTE',
        usuario: usuario
      };
      
      await cuentaService.crear(cuentaData);
      await loadData();
      setShowCreateModal(false);
      resetForm();
      alert('Cuenta creada exitosamente');
    } catch (error) {
      console.error('Error al crear cuenta:', error);
      alert('Error al crear cuenta');
    }
  };

  const handleEdit = (cuenta: CuentaBancaria) => {
    setSelectedCuenta(cuenta);
    setFormData({
      numero: cuenta.numero,
      saldo: cuenta.saldo.toString(),
      tipoCuenta: cuenta.tipoCuenta,
      idUsuario: cuenta.usuario.idUsuario
    });
    setShowEditModal(true);
  };

  const handleUpdate = async () => {
    if (!validateForm() || !selectedCuenta) return;

    try {
      const usuario = usuarios.find(u => u.idUsuario === formData.idUsuario);
      if (!usuario) {
        alert('Usuario no encontrado');
        return;
      }

      const cuentaData: CuentaBancariaInput = {
        numero: formData.numero,
        saldo: Number(formData.saldo),
        tipoCuenta: formData.tipoCuenta as 'AHORRO' | 'CORRIENTE',
        usuario: usuario
      };
      
      await cuentaService.actualizar(selectedCuenta.idCuenta, cuentaData);
      await loadData();
      setShowEditModal(false);
      setSelectedCuenta(null);
      resetForm();
      alert('Cuenta actualizada exitosamente');
    } catch (error) {
      console.error('Error al actualizar cuenta:', error);
      alert('Error al actualizar cuenta');
    }
  };

  const handleDelete = async () => {
    if (!selectedCuenta) return;

    try {
      await cuentaService.eliminar(selectedCuenta.idCuenta);
      await loadData();
      setShowDeleteModal(false);
      setSelectedCuenta(null);
      alert('Cuenta eliminada exitosamente');
    } catch (error) {
      console.error('Error al eliminar cuenta:', error);
      alert('Error al eliminar cuenta');
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  const getUsuarioNombre = (idUsuario: number): string => {
    const usuario = usuarios.find(u => u.idUsuario === idUsuario);
    return usuario ? usuario.nombre : `Usuario ${idUsuario}`;
  };



  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando cuentas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestión de Cuentas Bancarias</h1>
              <p className="text-gray-600">Administre todas las cuentas bancarias del sistema</p>
            </div>
            <Button
              onClick={() => {
                resetForm();
                setShowCreateModal(true);
              }}
              variant="primary"
              className="flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nueva Cuenta
            </Button>
          </div>


        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 text-center">
            <div className="text-2xl font-bold text-blue-600 mb-2">{cuentas.length}</div>
            <div className="text-gray-600">Total Cuentas</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-2xl font-bold text-green-600 mb-2">
              {cuentas.filter(c => c.tipoCuenta === 'AHORROS').length}
            </div>
            <div className="text-gray-600">Cuentas de Ahorros</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-2xl font-bold text-purple-600 mb-2">
              {cuentas.filter(c => c.tipoCuenta === 'CORRIENTE').length}
            </div>
            <div className="text-gray-600">Cuentas Corrientes</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-lg font-bold text-orange-600 mb-2">
              {formatCurrency(cuentas.reduce((sum, cuenta) => sum + cuenta.saldo, 0))}
            </div>
            <div className="text-gray-600">Saldo Total</div>
          </Card>
        </div>

        {/* Lista de cuentas */}
        {cuentas.length === 0 ? (
          <Card className="p-12 text-center">
            <CreditCard className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">
              {cuentas.length === 0 ? 'No hay cuentas registradas' : 'No se encontraron cuentas'}
            </h3>
            <p className="text-gray-600 mb-6">
              {cuentas.length === 0 
                ? 'Cree la primera cuenta bancaria para comenzar'
                : 'Intente crear una nueva cuenta'
              }
            </p>
            {cuentas.length === 0 && (
              <Button
                onClick={() => {
                  resetForm();
                  setShowCreateModal(true);
                }}
                variant="primary"
              >
                Crear Primera Cuenta
              </Button>
            )}
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cuentas.map((cuenta) => (
              <Card key={cuenta.idCuenta} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center">
                    <CreditCard className="w-8 h-8 text-blue-600 mr-3" />
                    <div>
                      <h3 className="font-semibold text-gray-900">{cuenta.tipoCuenta}</h3>
                      <p className="text-sm text-gray-500">#{cuenta.numero}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-green-600">
                      {formatCurrency(cuenta.saldo)}
                    </p>
                  </div>
                </div>
                
                <div className="mb-4">
                  <p className="text-sm text-gray-600">
                    <strong>Titular:</strong> {getUsuarioNombre(cuenta.usuario.idUsuario)}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>ID:</strong> {cuenta.idCuenta}
                  </p>
                </div>

                <div className="flex space-x-2">
                  <Button
                    onClick={() => navigate(`/cuentas/${cuenta.idCuenta}`)}
                    variant="primary"
                    className="flex-1 flex items-center justify-center"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    Ver
                  </Button>
                  <Button
                    onClick={() => handleEdit(cuenta)}
                    variant="secondary"
                    className="flex items-center justify-center"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => {
                      setSelectedCuenta(cuenta);
                      setShowDeleteModal(true);
                    }}
                    variant="danger"
                    className="flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal de crear cuenta */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          resetForm();
        }}
        title="Crear Nueva Cuenta"
      >
        <div className="p-6">
          <div className="space-y-4">
            <Input
              label="Número de Cuenta"
              name="numero"
              value={formData.numero}
              onChange={handleInputChange}
              error={errors.numero}
              placeholder="Ej: 12345678"
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Cuenta *
              </label>
              <select
                name="tipoCuenta"
                value={formData.tipoCuenta}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                required
              >
                {tiposCuenta.map(tipo => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </select>
            </div>

            <Input
                label="Saldo Inicial"
                name="saldo"
                type="number"
                value={formData.saldo}
                onChange={handleInputChange}
                error={errors.saldo}
                placeholder="Ej: 1000000"
                required
              />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Usuario Titular *
              </label>
              <select
                name="idUsuario"
                value={formData.idUsuario}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black ${
                  errors.idUsuario ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              >
                <option value={0}>Seleccionar usuario...</option>
                {usuarios.map(usuario => (
                  <option key={usuario.idUsuario} value={usuario.idUsuario}>
                    {usuario.nombre} - {usuario.correo}
                  </option>
                ))}
              </select>
              {errors.idUsuario && (
                <p className="mt-1 text-sm text-red-600">{errors.idUsuario}</p>
              )}
            </div>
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
              Crear Cuenta
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal de editar cuenta */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedCuenta(null);
          resetForm();
        }}
        title="Editar Cuenta"
      >
        <div className="p-6">
          <div className="space-y-4">
            <Input
              label="Número de Cuenta"
              name="numero"
              value={formData.numero}
              onChange={handleInputChange}
              error={errors.numero}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Cuenta *
              </label>
              <select
                name="tipoCuenta"
                value={formData.tipoCuenta}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                required
              >
                {tiposCuenta.map(tipo => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Saldo"
              name="saldo"
              type="number"
              value={formData.saldo}
              onChange={handleInputChange}
              error={errors.saldo}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Usuario Titular *
              </label>
              <select
                name="idUsuario"
                value={formData.idUsuario}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black ${
                  errors.idUsuario ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              >
                <option value={0}>Seleccionar usuario...</option>
                {usuarios.map(usuario => (
                  <option key={usuario.idUsuario} value={usuario.idUsuario}>
                    {usuario.nombre} - {usuario.correo}
                  </option>
                ))}
              </select>
              {errors.idUsuario && (
                <p className="mt-1 text-sm text-red-600">{errors.idUsuario}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-4 mt-6">
            <Button
              onClick={() => {
                setShowEditModal(false);
                setSelectedCuenta(null);
                resetForm();
              }}
              variant="secondary"
            >
              Cancelar
            </Button>
            <Button onClick={handleUpdate} variant="primary">
              Actualizar Cuenta
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal de confirmación de eliminación */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedCuenta(null);
        }}
        title="Confirmar Eliminación"
      >
        <div className="p-6">
          <p className="text-gray-700 mb-6">
            ¿Está seguro de que desea eliminar la cuenta <strong>#{selectedCuenta?.numero}</strong>? 
            Esta acción no se puede deshacer.
          </p>
          <div className="flex justify-end space-x-4">
            <Button
              onClick={() => {
                setShowDeleteModal(false);
                setSelectedCuenta(null);
              }}
              variant="secondary"
            >
              Cancelar
            </Button>
            <Button onClick={handleDelete} variant="danger">
              Eliminar Cuenta
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Cuentas;