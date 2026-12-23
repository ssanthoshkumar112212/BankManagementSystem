import api from "./api.js";

const accountsPath = "/accounts";

const accountService = {
  async getAll() {
    const { data } = await api.get(accountsPath);
    if (!Array.isArray(data)) {
      throw new Error("The server returned an unexpected accounts response.");
    }
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`${accountsPath}/${id}`);
    return data;
  },

  async create(account) {
    const { data } = await api.post(accountsPath, account);
    return data;
  },

  async update(id, account) {
    const { data } = await api.put(`${accountsPath}/${id}`, account);
    return data;
  },

  async remove(id) {
    await api.delete(`${accountsPath}/${id}`);
  },
};

export default accountService;
