import API from "./api";

const importService = {
  // Upload CSV and validate its structure
  uploadCsv: async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await API.post("/api/imports/upload", formData);
    return response.data;
  },

  // Generate a cleaned and validated preview
  previewCsv: async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await API.post("/api/imports/preview", formData);
    return response.data;
  },

  // Confirm import after recruiter approval
  confirmImport: async (payload) => {
    const response = await API.post("/api/imports/confirm", payload);
    return response.data;
  },

  // Retrieve import history
  getImportHistory: async (page = 1, pageSize = 10) => {
    const response = await API.get("/api/imports/history", {
      params: {
        page,
        page_size: pageSize,
      },
    });

    return response.data;
  },

  // Retrieve details of a particular import batch
  getImportBatch: async (batchId) => {
    const response = await API.get(`/api/imports/history/${batchId}`);
    return response.data;
  },
};

export default importService;
