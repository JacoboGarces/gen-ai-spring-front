import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Card, Modal, Input } from '../components';
import { cuentaService, usuarioService } from '../services/api';
import { CuentaBancaria, Usuario, Movimiento, FormErrors } from '../types';
import { 
  ArrowLeft, 
  CreditCard, 
  User, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Edit, 
  Trash2,
  Plus,
  Download,
  Filter,
  Search
} from 'lucide-react';

const CuentaDetalle: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [cuenta, setCuenta] = useState<CuentaBancaria | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showMovimientoModal, setShowMovimientoModal] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [filterTipo, setFilterTipo] = useState<'DEPOSITO' | 'RETIRO' | ''>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({ inicio: '', fin: '' });
  
  const [formData, setFormData] = useState({
    numero: '',
    tipoCuenta: 'AHORROS' as 'AHORROS' | 'CORRIENTE' | 'CDT',
    saldo: ''
  });

  const [movimientoData, setMovimientoData] = useState({
    tipo: 'DEPOSITO' as 'DEPOSITO' | 'RETIRO' | 'TRANSFERENCIA',
    monto: '',
    descripcion: '',
    idCuentaOrigen: undefined,
    idCuentaDestino: undefined
  });

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const cuentaData = await cuentaService.obtenerPorId(Number(id));
        
        if (cuentaData) {
          setCuenta(cuentaData);
          setUsuario(cuentaData.usuario);
          setFormData({
            numero: cuentaData.numero,
            tipoCuenta: cuentaData.tipoCuenta as 'AHORROS' | 'CORRIENTE' | 'CDT',
            saldo: cuentaData.saldo.toString()
          });
          
          // Simular carga de movimientos (en una implementación real vendría de la API)
          const movimientosMock: Movimiento[] = [
            {
              id: 1,
              tipo: 'DEPOSITO',
              monto: 500000,
              descripcion: 'Depósito inicial',
              fecha: new Date('2024-01-15').toISOString(),
              idCuentaOrigen: cuentaData.idCuenta
            },
            {
              id: 2,
              tipo: 'RETIRO',
              monto: 100000,
              descripcion: 'Retiro cajero automático',
              fecha: new Date('2024-01-20').toISOString(),
              idCuentaOrigen: cuentaData.idCuenta
            },
            {
              id: 3,
              tipo: 'DEPOSITO',
              monto: 250000,
              descripcion: 'Transferencia recibida',
              fecha: new Date('2024-01-25').toISOString(),
              idCuentaOrigen: cuentaData.idCuenta
            }
          ];
          setMovimientos(movimientosMock);
        }
      } catch (error) {
        console.error('Error al cargar datos:', error);
        alert('Error al cargar los datos de la cuenta');
        navigate('/cuentas');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.numero.trim()) {
      newErrors.numero = 'El número de cuenta es requerido';
    }

    if (Number(formData.saldo) < 0) {
      newErrors.saldo = 'El saldo no puede ser negativo';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateMovimiento = (): boolean => {
    const newErrors: FormErrors = {};

    if (Number(movimientoData.monto) <= 0) {
      newErrors.monto = 'El monto debe ser mayor a 0';
    }

    if (!movimientoData.descripcion.trim()) {
      newErrors.descripcion = 'La descripción es requerida';
    }

    if (movimientoData.tipo === 'RETIRO' && cuenta && Number(movimientoData.monto) > cuenta.saldo) {
      newErrors.monto = 'No hay saldo suficiente para este retiro';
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

  const handleMovimientoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setMovimientoData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleUpdate = async () => {
    if (!validateForm() || !cuenta) return;

    try {
      const cuentaInput = {
        numero: formData.numero,
        saldo: Number(formData.saldo),
        tipoCuenta: formData.tipoCuenta as 'AHORROS' | 'CORRIENTE' | 'CDT',
        usuario: cuenta.usuario
      };

      const updatedCuenta = await cuentaService.actualizar(cuenta.idCuenta, cuentaInput);
      setCuenta(updatedCuenta);
      setShowEditModal(false);
      alert('Cuenta actualizada exitosamente');
    } catch (error) {
      console.error('Error al actualizar cuenta:', error);
      alert('Error al actualizar cuenta');
    }
  };

  const handleDelete = async () => {
    if (!cuenta) return;

    try {
      await cuentaService.eliminar(cuenta.idCuenta);
      alert('Cuenta eliminada exitosamente');
      navigate('/cuentas');
    } catch (error) {
      console.error('Error al eliminar cuenta:', error);
      alert('Error al eliminar cuenta');
    }
  };

  const handleAddMovimiento = () => {
    if (!validateMovimiento() || !cuenta) return;

    // En una implementación real, esto haría una llamada a la API
    const nuevoMovimiento: Movimiento = {
        id: movimientos.length + 1,
        tipo: movimientoData.tipo,
        monto: Number(movimientoData.monto),
        descripcion: movimientoData.descripcion,
        fecha: new Date().toISOString(),
        idCuentaOrigen: cuenta.idCuenta
      };

    setMovimientos(prev => [nuevoMovimiento, ...prev]);
    
    // Actualizar saldo de la cuenta
    const nuevoSaldo = movimientoData.tipo === 'DEPOSITO' 
      ? cuenta.saldo + Number(movimientoData.monto)
      : cuenta.saldo - Number(movimientoData.monto);
    
    setCuenta(prev => prev ? { ...prev, saldo: nuevoSaldo } : null);
    
    setShowMovimientoModal(false);
    setMovimientoData({ tipo: 'DEPOSITO', monto: '', descripcion: '', idCuentaOrigen: undefined, idCuentaDestino: undefined });
    alert('Movimiento registrado exitosamente');
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const filteredMovimientos = movimientos.filter(mov => {
    const matchesTipo = !filterTipo || mov.tipo === filterTipo;
    const matchesSearch = mov.descripcion.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesDate = true;
    if (dateRange.inicio && dateRange.fin) {
      const movDate = new Date(mov.fecha);
      const startDate = new Date(dateRange.inicio);
      const endDate = new Date(dateRange.fin);
      matchesDate = movDate >= startDate && movDate <= endDate;
    }
    
    return matchesTipo && matchesSearch && matchesDate;
  });

  const totalDepositos = movimientos
    .filter(m => m.tipo === 'DEPOSITO')
    .reduce((sum, m) => sum + m.monto, 0);
  
  const totalRetiros = movimientos
    .filter(m => m.tipo === 'RETIRO')
    .reduce((sum, m) => sum + m.monto, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando detalles de la cuenta...</p>
        </div>
      </div>
    );
  }

  if (!cuenta || !usuario) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Cuenta no encontrada</h1>
          <Button onClick={() => navigate('/cuentas')} variant="primary">
            Volver a Cuentas
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Button
              onClick={() => navigate('/cuentas')}
              variant="secondary"
              className="mr-4 flex items-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">Detalles de Cuenta</h1>
              <p className="text-gray-600">Información completa y movimientos</p>
            </div>
            <div className="flex space-x-2">
              <Button
                onClick={() => setShowMovimientoModal(true)}
                variant="primary"
                className="flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nuevo Movimiento
              </Button>
              <Button
                onClick={() => setShowEditModal(true)}
                variant="secondary"
                className="flex items-center"
              >
                <Edit className="w-4 h-4 mr-2" />
                Editar
              </Button>
              <Button
                onClick={() => setShowDeleteModal(true)}
                variant="danger"
                className="flex items-center"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Eliminar
              </Button>
            </div>
          </div>
        </div>

        {/* Información de la cuenta */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Datos principales */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="flex items-center mb-6">
                <CreditCard className="w-8 h-8 text-blue-600 mr-4" />
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{cuenta.tipoCuenta}</h2>
                  <p className="text-gray-600">#{cuenta.numero}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <User className="w-5 h-5 mr-2" />
                    Titular de la Cuenta
                  </h3>
                  <div className="space-y-2">
                    <p><strong>Nombre:</strong> {usuario.nombre}</p>
                    <p><strong>Número de Identificación:</strong> {usuario.numeroIdentificacion}</p>
                    <p><strong>Correo:</strong> {usuario.correo}</p>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <DollarSign className="w-5 h-5 mr-2" />
                    Información Financiera
                  </h3>
                  <div className="space-y-2">
                    <p><strong>ID Cuenta:</strong> {cuenta.idCuenta}</p>
                    <p><strong>Tipo:</strong> {cuenta.tipoCuenta}</p>
                    <p className="text-2xl font-bold text-green-600">
                      <strong>Saldo:</strong> {formatCurrency(cuenta.saldo)}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Estadísticas */}
          <div className="space-y-4">
            <Card className="p-6 text-center">
              <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <div className="text-xl font-bold text-green-600 mb-1">
                {formatCurrency(totalDepositos)}
              </div>
              <div className="text-gray-600">Total Depósitos</div>
            </Card>
            
            <Card className="p-6 text-center">
              <TrendingDown className="w-8 h-8 text-red-600 mx-auto mb-2" />
              <div className="text-xl font-bold text-red-600 mb-1">
                {formatCurrency(totalRetiros)}
              </div>
              <div className="text-gray-600">Total Retiros</div>
            </Card>
            
            <Card className="p-6 text-center">
              <Calendar className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <div className="text-xl font-bold text-blue-600 mb-1">
                {movimientos.length}
              </div>
              <div className="text-gray-600">Movimientos</div>
            </Card>
          </div>
        </div>

        {/* Filtros de movimientos */}
        <Card className="p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtrar Movimientos</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Buscar por descripción..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <select
              value={filterTipo}
              onChange={(e) => setFilterTipo(e.target.value as 'DEPOSITO' | 'RETIRO' | '')}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
            >
              <option value="">Todos los tipos</option>
              <option value="DEPOSITO">Depósitos</option>
              <option value="RETIRO">Retiros</option>
            </select>

            <input
              type="date"
              value={dateRange.inicio}
              onChange={(e) => setDateRange(prev => ({ ...prev, inicio: e.target.value }))}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Fecha inicio"
            />

            <input
              type="date"
              value={dateRange.fin}
              onChange={(e) => setDateRange(prev => ({ ...prev, fin: e.target.value }))}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Fecha fin"
            />
          </div>
          
          <div className="flex justify-between items-center mt-4">
            <Button
              onClick={() => {
                setSearchTerm('');
                setFilterTipo('');
                setDateRange({ inicio: '', fin: '' });
              }}
              variant="secondary"
              className="flex items-center"
            >
              <Filter className="w-4 h-4 mr-2" />
              Limpiar Filtros
            </Button>
            
            <Button
              onClick={() => alert('Función de exportar en desarrollo')}
              variant="secondary"
              className="flex items-center"
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
          </div>
        </Card>

        {/* Lista de movimientos */}
        <Card>
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              Historial de Movimientos ({filteredMovimientos.length})
            </h3>
          </div>
          
          {filteredMovimientos.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h4 className="text-xl font-medium text-gray-900 mb-2">
                No hay movimientos
              </h4>
              <p className="text-gray-600 mb-6">
                {movimientos.length === 0 
                  ? 'Esta cuenta no tiene movimientos registrados'
                  : 'No se encontraron movimientos con los filtros aplicados'
                }
              </p>
              <Button
                onClick={() => setShowMovimientoModal(true)}
                variant="primary"
              >
                Registrar Primer Movimiento
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredMovimientos.map((movimiento) => (
                <div key={movimiento.id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 ${
                        movimiento.tipo === 'DEPOSITO' 
                          ? 'bg-green-100 text-green-600' 
                          : 'bg-red-100 text-red-600'
                      }`}>
                        {movimiento.tipo === 'DEPOSITO' ? (
                          <TrendingUp className="w-5 h-5" />
                        ) : (
                          <TrendingDown className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">
                          {movimiento.descripcion}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {formatDate(new Date(movimiento.fecha))}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className={`text-lg font-bold ${
                        movimiento.tipo === 'DEPOSITO' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {movimiento.tipo === 'DEPOSITO' ? '+' : '-'}
                        {formatCurrency(movimiento.monto)}
                      </p>
                      <p className="text-sm text-gray-600 capitalize">
                        {movimiento.tipo.toLowerCase()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Modal de editar cuenta */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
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
                <option value="AHORROS">AHORROS</option>
                <option value="CORRIENTE">CORRIENTE</option>
                <option value="CREDITO">CREDITO</option>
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
          </div>

          <div className="flex justify-end space-x-4 mt-6">
            <Button
              onClick={() => setShowEditModal(false)}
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
        onClose={() => setShowDeleteModal(false)}
        title="Confirmar Eliminación"
      >
        <div className="p-6">
          <p className="text-gray-700 mb-6">
            ¿Está seguro de que desea eliminar la cuenta <strong>#{cuenta.numero}</strong>? 
            Esta acción no se puede deshacer y se perderán todos los movimientos asociados.
          </p>
          <div className="flex justify-end space-x-4">
            <Button
              onClick={() => setShowDeleteModal(false)}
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

      {/* Modal de nuevo movimiento */}
      <Modal
        isOpen={showMovimientoModal}
        onClose={() => {
          setShowMovimientoModal(false);
          setMovimientoData({ tipo: 'DEPOSITO' as 'DEPOSITO' | 'RETIRO' | 'TRANSFERENCIA', monto: '', descripcion: '', idCuentaOrigen: undefined, idCuentaDestino: undefined });
          setErrors({});
        }}
        title="Registrar Movimiento"
      >
        <div className="p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Movimiento *
              </label>
              <select
                name="tipo"
                value={movimientoData.tipo}
                onChange={handleMovimientoChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="DEPOSITO">Depósito</option>
                <option value="RETIRO">Retiro</option>
              </select>
            </div>

            <Input
                label="Monto"
                name="monto"
                type="number"
                value={movimientoData.monto}
                onChange={handleMovimientoChange}
                error={errors.monto}
                placeholder="Ej: 100000"
                required
              />

            <Input
              label="Descripción"
              name="descripcion"
              value={movimientoData.descripcion}
              onChange={handleMovimientoChange}
              error={errors.descripcion}
              placeholder="Ej: Depósito en efectivo"
              required
            />

            {movimientoData.tipo === 'TRANSFERENCIA' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">
                  <strong>Saldo disponible:</strong> {formatCurrency(cuenta.saldo)}
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-4 mt-6">
            <Button
              onClick={() => {
                setShowMovimientoModal(false);
                setMovimientoData({ tipo: 'DEPOSITO', monto: '', descripcion: '', idCuentaOrigen: undefined, idCuentaDestino: undefined });
                setErrors({});
              }}
              variant="secondary"
            >
              Cancelar
            </Button>
            <Button onClick={handleAddMovimiento} variant="primary">
              Registrar Movimiento
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CuentaDetalle;