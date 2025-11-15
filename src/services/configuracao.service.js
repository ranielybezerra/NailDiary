/**
 * Serviço de Configurações
 * Gerencia todas as operações relacionadas a configurações do sistema
 */

import api from './api.js';

class ConfiguracaoService {
  /**
   * Obtém configuração de disponibilidade
   * @returns {Promise<Object>} Configuração de disponibilidade
   */
  async obterDisponibilidade() {
    return await api.get('/configuracoes/disponibilidade');
  }

  /**
   * Salva configuração de disponibilidade
   * @param {Object} dados - Dados de disponibilidade (diasDisponiveis, horarioInicio, horarioFim)
   * @returns {Promise<Object>} Configuração salva
   */
  async salvarDisponibilidade(dados) {
    return await api.put('/configuracoes/disponibilidade', dados);
  }

  /**
   * Lista todas as configurações
   * @returns {Promise<Array>} Lista de configurações
   */
  async listar() {
    return await api.get('/configuracoes');
  }
}

export default new ConfiguracaoService();


