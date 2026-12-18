import api from "./api";

const assistantService = {
  askQuestion: async (question) => {
    const response = await api.post("/api/assistant/ask", {
      question,
    });

    return response.data;
  },
};

export default assistantService;
