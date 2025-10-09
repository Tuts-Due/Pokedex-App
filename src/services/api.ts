import axios from "axios";

export const api = axios.create({
  baseURL: "https://pokeapi.co/api/v2",
});

export const fetchPokemons = async (
  limit: number = 1025,
  offset: number = 0
) => {
  try {
    const response = await api.get(`/pokemon?limit=${limit}&offset=${offset}`);
    return response.data.results;
  } catch (error) {
    console.error("Error fetching pokemons:", error);
    return [];
  }
};

export const fetchPokemonDetails = async (url: string) => {
  try {

    const response = await axios.get(url);
    return response.data; // Retorna o objeto completo de detalhes do Pokémon.
  } catch (error) {
    console.error(`Erro ao buscar detalhes do Pokémon na URL ${url}:`, error);
    
    throw error; 
  }
};