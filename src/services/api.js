/**
 * Cliente HTTP Base - API Service
 * Classe base para todas as chamadas à API
 * Centraliza tratamento de erros, autenticação e respostas
 */

import API_CONFIG from '../config/api.js';

class ApiService {
  constructor() {
    this.baseURL = API_CONFIG.baseURL;
    this.timeout = API_CONFIG.timeout;
  }

  /**
   * Obtém o token de autenticação do localStorage
   */
  getToken() {
    return localStorage.getItem('token');
  }

  /**
   * Salva o token de autenticação no localStorage
   */
  setToken(token) {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }

  /**
   * Obtém os headers da requisição
   */
  getHeaders(customHeaders = {}) {
    const headers = {
      ...API_CONFIG.defaultHeaders,
      ...customHeaders,
    };

    // Adiciona token de autenticação se existir
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  /**
   * Trata a resposta da API
   */
  async handleResponse(response) {
    const contentType = response.headers.get('content-type');
    
    // Verifica se a resposta é JSON
    if (contentType && contentType.includes('application/json')) {
      const data = await response.json();
      
      // Se a resposta indica sucesso
      if (data.success !== false) {
        return {
          success: true,
          data: data.data || data,
          message: data.message || 'Operação realizada com sucesso',
        };
      }
      
      // Se houver erro na resposta
      throw {
        message: data.error || data.message || 'Erro desconhecido',
        code: data.code || 'UNKNOWN_ERROR',
        status: response.status,
        details: data.details || null,
      };
    }
    
    // Se não for JSON, retorna o texto
    const text = await response.text();
    return {
      success: response.ok,
      data: text,
      message: response.statusText,
    };
  }

  /**
   * Trata erros da requisição
   */
  handleError(error) {
    // Se já for um erro tratado (com code)
    if (error.code) {
      throw error;
    }

    // Se for um erro de rede
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw {
        message: 'Erro de conexão. Verifique sua internet.',
        code: 'NETWORK_ERROR',
        status: 0,
      };
    }

    // Erro genérico
    throw {
      message: error.message || 'Erro desconhecido',
      code: 'UNKNOWN_ERROR',
      status: 500,
    };
  }

  /**
   * Faz uma requisição HTTP
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const config = {
      ...options,
      headers: this.getHeaders(options.headers),
    };

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);
      
      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Se a resposta não for ok, trata como erro
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw {
          message: errorData.error || errorData.message || response.statusText,
          code: errorData.code || 'HTTP_ERROR',
          status: response.status,
          details: errorData.details || null,
        };
      }

      return await this.handleResponse(response);
    } catch (error) {
      // Se for erro de timeout
      if (error.name === 'AbortError') {
        throw {
          message: 'Tempo de requisição excedido',
          code: 'TIMEOUT_ERROR',
          status: 408,
        };
      }

      // Se for erro 401 (não autorizado), limpa o token
      if (error.status === 401) {
        this.setToken(null);
        
        // Lista de rotas que requerem autenticação
        const rotasProtegidas = [
          '/dashboard-admin',
          '/admin'
        ];
        
        // Só redireciona para login se estiver em uma rota protegida
        const rotaAtual = window.location.pathname;
        const isRotaProtegida = rotasProtegidas.some(rota => rotaAtual.startsWith(rota));
        
        if (isRotaProtegida && rotaAtual !== '/login') {
          window.location.href = '/login';
        }
      }

      return this.handleError(error);
    }
  }

  /**
   * GET request
   */
  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    
    return this.request(url, {
      method: 'GET',
    });
  }

  /**
   * POST request
   */
  async post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * PUT request
   */
  async put(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * PATCH request
   */
  async patch(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  /**
   * DELETE request
   */
  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }
}

// Exporta uma instância única do serviço
export default new ApiService();

