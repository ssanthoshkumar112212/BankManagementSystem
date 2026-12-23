import api from "./api.js";

const adminService = {
  async register(admin) {
    const { data } = await api.post("/admin/register", admin);
    return data;
  },

  async getProfile() {
    const { data } = await api.get("/admin/me");
    return data;
  },

  async updateProfile(fullName) {
    const { data } = await api.put("/admin/profile", { fullName });
    return data;
  },

  async changePassword(passwords) {
    await api.put("/admin/password", passwords);
  },
};

export default adminService;
