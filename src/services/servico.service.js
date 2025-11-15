/**
 * Serviço de Serviços
 * Gerencia todas as operações relacionadas a serviços
 */

import api from './api.js';

class ServicoService {
  /**
   * Lista todos os serviços
   * @param {boolean} apenasAtivos - Se true, retorna apenas serviços ativos
   * @returns {Promise<Array>} Lista de serviços
   */
  async listar(apenasAtivos = true) {
    return await api.get('/servicos', { apenasAtivos });
  }

  /**
   * Obtém um serviço por ID
   * @param {string} id - ID do serviço
   * @returns {Promise<Object>} Dados do serviço
   */
  async obterPorId(id) {
    return await api.get(`/servicos/${id}`);
  }

  /**
   * Cria um novo serviço (admin)
   * @param {Object} servicoData - Dados do serviço
   * @returns {Promise<Object>} Serviço criado
   */
  async criar(servicoData) {
    return await api.post('/servicos', servicoData);
  }

  /**
   * Atualiza um serviço (admin)
   * @param {string} id - ID do serviço
   * @param {Object} updateData - Dados para atualizar
   * @returns {Promise<Object>} Serviço atualizado
   */
  async atualizar(id, updateData) {
    return await api.put(`/servicos/${id}`, updateData);
  }

  /**
   * Inativa um serviço (admin)
   * @param {string} id - ID do serviço
   * @returns {Promise<Object>} Serviço inativado
   */
  async inativar(id) {
    return await api.patch(`/servicos/${id}/inativar`);
  }

  /**
   * Ativa um serviço (admin)
   * @param {string} id - ID do serviço
   * @returns {Promise<Object>} Serviço ativado
   */
  async ativar(id) {
    return await api.patch(`/servicos/${id}/ativar`);
  }

  /**
   * Exclui um serviço permanentemente (admin)
   * @param {string} id - ID do serviço
   * @returns {Promise<void>}
   */
  async excluir(id) {
    return await api.delete(`/servicos/${id}`);
  }
}

export default new ServicoService();


