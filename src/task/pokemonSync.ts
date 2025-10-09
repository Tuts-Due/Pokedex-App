import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';
import { initDB, insertPokemonsWithDetails } from '../services/database';
import { fetchPokemons, fetchPokemonDetails } from '../services/api';
import { PokemonDetails } from '../app/types/pokemon';

export const BACKGROUND_FETCH_TASK = 'background-pokemon-sync';

// 1. DEFINIÇÃO DA TAREFA
TaskManager.defineTask(BACKGROUND_FETCH_TASK, async () => {
  try {
    console.log("--- [Background Task] Iniciando sincronização ---");
    await initDB();
    const pokemonListFromApi = await fetchPokemons(151);

    const pokemonsWithDetails: PokemonDetails[] = await Promise.all(
      pokemonListFromApi.map(async (p: { name: string; url: string }) => {
        const details = await fetchPokemonDetails(p.url);
        return {
          id: details.id,
          name: details.name,
          image: details.sprites.front_default,
          weight: details.weight,
          height: details.height,
          types: details.types.map((t: any) => t.type.name),
        };
      })
    );

    await insertPokemonsWithDetails(pokemonsWithDetails);
    console.log(`--- [Background Task] ${pokemonsWithDetails.length} Pokémons sincronizados! ---`);
    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch (error) {
    console.error("--- [Background Task] Falha na sincronização ---", error);
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

// 2. FUNÇÃO PARA REGISTRAR A TAREFA
export async function registerBackgroundFetchAsync() {
  return BackgroundFetch.registerTaskAsync(BACKGROUND_FETCH_TASK, {
    minimumInterval: 15, // 15 minutos
    stopOnTerminate: false,
    startOnBoot: true,
  });
}

// 3. FUNÇÃO PARA VERIFICAR E REGISTRAR
export async function checkStatusAndRegister() {
  const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_FETCH_TASK);
  if (!isRegistered) {
    await registerBackgroundFetchAsync();
    console.log("Tarefa de background registrada pela primeira vez.");
  } else {
    console.log("Tarefa de background já está registrada.");
  }
}
