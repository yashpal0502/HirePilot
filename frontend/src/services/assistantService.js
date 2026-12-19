import api from "./api";

const assistantService = {
  askQuestion: async (question) => {
    const response = await api.post("/api/assistant/query", {
      question,
    });

    return response.data;
  },
};

export default assistantService;
