import * as SQLite from "expo-sqlite";
import { PokemonDetails } from "../app/types/pokemon";
import { fetchPokemonDetails } from "./api";

//  Singleton - Garantir apenas UMA instância do banco
let dbInstance: SQLite.SQLiteDatabase | null = null;

function getDatabase(): SQLite.SQLiteDatabase {
  if (!dbInstance) {
    dbInstance = SQLite.openDatabaseSync("pokedex.db");
  }
  return dbInstance;
}

//  Flag para controlar se já está inicializado
let isInitialized = false;

export async function initDB() {
  if (isInitialized) {
    return;
  }

  const db = getDatabase();

  try {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      PRAGMA busy_timeout = 10000;
      CREATE TABLE IF NOT EXISTS pokemons (
        id INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL UNIQUE,
        image TEXT,
        weight INTEGER,
        height INTEGER,
        types TEXT
      );
    `);
    isInitialized = true;
    console.log("Banco inicializado!");
  } catch (error) {
    console.error("Erro ao inicializar banco:", error);
    throw error;
  }
}

// Mutex para evitar inserções simultâneas
let isInserting = false;

export async function insertPokemonsWithDetails(pokemons: PokemonDetails[]) {
  if (isInserting) {
    console.log("Inserção já em andamento...");
    return;
  }

  isInserting = true;
  const db = getDatabase();

  try {
    // SOLUÇÃO: Verificar ANTES da transação, não durante
    const countResult = await db.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) as count FROM pokemons;"
    );
    const currentCount = countResult?.count ?? 0;

    if (currentCount >= 1025) {
      console.log(
        `Banco já tem ${currentCount} Pokémons. Não inserindo novamente.`
      );
      return;
    }

    console.log(`Inserindo ${pokemons.length} Pokémons...`);

    // SOLUÇÃO: Transação simples SEM verificações internas
    await db.withTransactionAsync(async () => {
      for (const p of pokemons) {
        try {
          // Buscar detalhes se necessário
          if (
            !p.weight ||
            !p.height ||
            !p.image ||
            !p.types ||
            p.types.length === 0
          ) {
            const details = await fetchPokemonDetails(
              `https://pokeapi.co/api/v2/pokemon/${p.name}`
            );
            p.weight = details.weight;
            p.height = details.height;
            p.image = details.sprites.front_default;
            p.types = details.types.map((t: any) => t.type.name);
          }

          //  INSERT OR IGNORE - simples e direto
          await db.runAsync(
            `INSERT OR IGNORE INTO pokemons (id, name, image, weight, height, types) VALUES (?, ?, ?, ?, ?, ?);`,
            p.id,
            p.name,
            p.image,
            p.weight,
            p.height,
            JSON.stringify(p.types)
          );
        } catch (error) {
          console.error(`Erro ao processar ${p.name}:`, error);
        }
      }
    });

    const finalCount = await db.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) as count FROM pokemons;"
    );
    console.log(`Inserção concluída! Total: ${finalCount?.count} Pokémons`);
  } catch (error) {
    console.error("Erro durante inserção:", error);
  } finally {
    isInserting = false;
  }
}

export async function getPokemonsFromDB(): Promise<PokemonDetails[]> {
  const db = getDatabase();

  try {
    const results = await db.getAllAsync<any>(
      "SELECT * FROM pokemons ORDER BY id ASC;"
    );
    return results.map((p) => ({ ...p, types: JSON.parse(p.types || "[]") }));
  } catch (error) {
    console.error("Erro ao buscar Pokémons:", error);
    return [];
  }
}

export async function getPokemonByName(
  name: string
): Promise<PokemonDetails | null> {
  const db = getDatabase();

  try {
    const result = await db.getFirstAsync<any>(
      "SELECT * FROM pokemons WHERE name = ?;",
      name
    );
    if (!result) return null;
    return { ...result, types: JSON.parse(result.types || "[]") };
  } catch (error) {
    console.error(`Erro ao buscar ${name}:`, error);
    return null;
  }
}
