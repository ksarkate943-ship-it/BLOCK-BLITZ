
const API_URL = "http://localhost:5000/api/games";

export const startGame = async () => {
  const response = await fetch(`${API_URL}/start`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to start game");
  }

  return await response.json();
};

export const completeGame = async (score) => {
  const response = await fetch(`${API_URL}/complete`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ score }),
  });

  if (!response.ok) {
    throw new Error("Failed to complete game");
  }

  return await response.json();
};
