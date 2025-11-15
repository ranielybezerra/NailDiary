/**
 * Configuração da API
 * Centraliza a URL base e configurações da API
 */

const API_CONFIG = {
  // URL base da API - ajuste conforme necessário
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  
  // Timeout padrão para requisições (em ms)
  timeout: 30000,
  
  // Headers padrão
  defaultHeaders: {
    'Content-Type': 'application/json',
  },
};

export default API_CONFIG;


