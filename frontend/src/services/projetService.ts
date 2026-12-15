import axios from "axios";

const API_URL = "http://localhost:5000/api/projects";

export const projectService = {
  async getAll() {
    const res = await fetch(API_URL);
    return res.json();
  },

  create: async (formData: FormData) => {
    const token = localStorage.getItem("token");
    const response = await axios.post(API_URL, formData, {
      headers: {
        // SURTOUT PAS de Content-Type ici
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  async update(id: string, formData: FormData) {
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_URL}/${id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    return res.json();
  },

  async delete(id: string) {
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },
};
