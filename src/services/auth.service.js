/**
 * Serviço de Autenticação
 * Gerencia todas as operações relacionadas à autenticação
 */

import api from './api.js';

class AuthService {
  /**
   * Realiza login
   * @param {string} email
   * @param {string} senha
   * @returns {Promise<Object>} { usuario, token }
   */
  async login(email, senha) {
    const response = await api.post('/auth/login', { email, senha });
    
    // Salva o token automaticamente
    if (response.data.token) {
      api.setToken(response.data.token);
    }
    
    return response;
  }

  /**
   * Valida o token atual
   * @returns {Promise<Object>} Dados do usuário
   */
  async validateToken() {
    return await api.get('/auth/validate');
  }

  /**
   * Realiza logout
   * @returns {Promise<void>}
   */
  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      // Remove o token mesmo se a requisição falhar
      api.setToken(null);
    }
  }

  /**
   * Verifica se o usuário está autenticado
   * @returns {boolean}
   */
  isAuthenticated() {
    return !!api.getToken();
  }

  /**
   * Obtém o token atual
   * @returns {string|null}
   */
  getToken() {
    return api.getToken();
  }
}

export default new AuthService();


