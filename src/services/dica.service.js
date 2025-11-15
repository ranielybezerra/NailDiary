/**
 * Serviço de Dicas
 * Gerencia todas as operações relacionadas a dicas de cuidados
 */

import api from './api.js';

class DicaService {
  /**
   * Lista todas as dicas
   * @param {Object} filters - Filtros de busca (titulo, etc)
   * @returns {Promise<Array>} Lista de dicas
   */
  async listar(filters = {}) {
    return await api.get('/dicas', filters);
  }

  /**
   * Obtém uma dica por ID
   * @param {string} id - ID da dica
   * @returns {Promise<Object>} Dados da dica
   */
  async obterPorId(id) {
    return await api.get(`/dicas/${id}`);
  }

  /**
   * Cria uma nova dica (admin)
   * @param {Object} dicaData - Dados da dica
   * @returns {Promise<Object>} Dica criada
   */
  async criar(dicaData) {
    return await api.post('/dicas', dicaData);
  }

  /**
   * Atualiza uma dica (admin)
   * @param {string} id - ID da dica
   * @param {Object} updateData - Dados para atualizar
   * @returns {Promise<Object>} Dica atualizada
   */
  async atualizar(id, updateData) {
    return await api.put(`/dicas/${id}`, updateData);
  }

  /**
   * Exclui uma dica permanentemente (admin)
   * @param {string} id - ID da dica
   * @returns {Promise<void>}
   */
  async excluir(id) {
    return await api.delete(`/dicas/${id}`);
  }
}

export default new DicaService();


