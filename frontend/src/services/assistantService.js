import api from "./api";

const assistantService = {
  askQuestion: async (question) => {
    const response = await api.post("/api/assistant/query", {
      question,
    });

    return response.data;
  },

  approveAction: async (actionId) => {
    const response = await api.post(
      `/api/recruitment-actions/${actionId}/approve`,
    );

    return response.data;
  },

  rejectAction: async (actionId) => {
    const response = await api.post(
      `/api/recruitment-actions/${actionId}/reject`,
    );

    return response.data;
  },
};

export default assistantService;
