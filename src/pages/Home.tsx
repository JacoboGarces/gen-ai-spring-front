import React from 'react';
import { Link } from 'react-router-dom';
import { Card, Button } from '../components';

const Home: React.FC = () => {
  const features = [
    {
      title: 'Registro de Usuarios',
      description: 'Registra nuevos usuarios en el sistema bancario de manera rápida y segura.',
      icon: '👤',
      link: '/registro',
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Gestión de Cuentas',
      description: 'Administra tus cuentas bancarias, consulta saldos y realiza operaciones.',
      icon: '💳',
      link: '/cuentas',
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Perfil de Usuario',
      description: 'Consulta y actualiza tu información personal y datos de contacto.',
      icon: '⚙️',
      link: '/perfil',
      color: 'from-purple-500 to-purple-600'
    },
    {
      title: 'Panel de Administración',
      description: 'Herramientas administrativas para gestionar usuarios y cuentas del sistema.',
      icon: '🛠️',
      link: '/admin',
      color: 'from-orange-500 to-orange-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Sistema de Gestión Bancaria
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Plataforma completa para la administración de usuarios y cuentas bancarias
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/registro">
                <Button className="w-full sm:w-auto px-8 py-4 text-lg">
                  Comenzar Ahora
                </Button>
              </Link>
              <Link to="/admin">
                <Button 
                  variant="secondary" 
                  className="w-full sm:w-auto px-8 py-4 text-lg bg-white bg-opacity-20 text-white border-white hover:bg-opacity-30"
                >
                  Panel Admin
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Funcionalidades Principales
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Descubre todas las herramientas disponibles para gestionar tu experiencia bancaria
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="h-full hover:scale-105 transition-transform duration-300">
              <div className="text-center">
                <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r ${feature.color} flex items-center justify-center text-2xl`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 mb-6">
                  {feature.description}
                </p>
                <Link to={feature.link}>
                  <Button className="w-full">
                    Acceder
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-blue-600 mb-2">100%</div>
              <div className="text-gray-600">Seguro y Confiable</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-600 mb-2">24/7</div>
              <div className="text-gray-600">Disponibilidad</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-600 mb-2">∞</div>
              <div className="text-gray-600">Operaciones</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;