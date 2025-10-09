import * as SQLite from 'expo-sqlite';
import { PokemonDetails } from '../app/types/pokemon';
import { fetchPokemonDetails } from './api';

// ✅ CORREÇÃO 1: Singleton - Garantir apenas UMA instância do banco
let dbInstance: SQLite.SQLiteDatabase | null = null;

function getDatabase(): SQLite.SQLiteDatabase {
  if (!dbInstance) {
    // ✅ CORREÇÃO 2: Nome simples sem caminho relativo
    dbInstance = SQLite.openDatabaseSync('pokedex.db');
  }
  return dbInstance;
}

// ✅ CORREÇÃO 3: Flag para controlar se já está inicializado
let isInitialized = false;

export async function initDB() {
  if (isInitialized) {
    console.log("Banco já inicializado, pulando...");
    return;
  }

  const db = getDatabase();
  
  try {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      PRAGMA busy_timeout = 5000;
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
    console.log("Banco inicializado com sucesso!");
  } catch (error) {
    console.error("Erro ao inicializar banco:", error);
    throw error;
  }
}

// ✅ CORREÇÃO 4: Mutex simples para evitar inserções simultâneas
let isInserting = false;

export async function insertPokemonsWithDetails(pokemons: PokemonDetails[]) {
  // Evita múltiplas inserções simultâneas
  if (isInserting) {
    console.log("Inserção já em andamento, aguardando...");
    return;
  }

  isInserting = true;
  const db = getDatabase();

  try {
    await db.withTransactionAsync(async () => {
      console.log("Inserting pokemons into DB:", pokemons.length);
      
      for (const p of pokemons) {
        try {
          // ✅ CORREÇÃO 5: Só busca detalhes se não estiverem completos
          if (!p.weight || !p.height || !p.image || !p.types || p.types.length === 0) {
            const details = await fetchPokemonDetails(`https://pokeapi.co/api/v2/pokemon/${p.name}`);
            p.weight = details.weight;
            p.height = details.height;
            p.image = details.sprites.front_default;
            p.types = details.types.map((t: any) => t.type.name);
          }
          
          // ✅ INSERT OR IGNORE para evitar problemas de autoincremento
          await db.runAsync(
            `INSERT OR IGNORE INTO pokemons (id, name, image, weight, height, types) VALUES (?, ?, ?, ?, ?, ?);`,
            p.id, p.name, p.image, p.weight, p.height, JSON.stringify(p.types)
          );
        } catch (error) {
          console.error(`Erro ao processar ${p.name}:`, error);
          // Continua com o próximo Pokémon
        }
      }
      
      console.log("Inserção concluída!");
    });
  } catch (error) {
    console.error("Erro durante inserção:", error);
    throw error;
  } finally {
    isInserting = false;
  }
}

export async function getPokemonsFromDB(): Promise<PokemonDetails[]> {
  const db = getDatabase();
  
  try {
    const results = await db.getAllAsync<any>('SELECT * FROM pokemons ORDER BY id ASC;');
    return results.map(p => ({ ...p, types: JSON.parse(p.types || '[]') }));
  } catch (error) {
    console.error("Erro ao buscar Pokémons do banco:", error);
    return [];
  }
}

export async function getPokemonByName(name: string): Promise<PokemonDetails | null> {
  const db = getDatabase();
  
  try {
    const result = await db.getFirstAsync<any>('SELECT * FROM pokemons WHERE name = ?;', name);
    if (!result) return null;
    return { ...result, types: JSON.parse(result.types || '[]') };
  } catch (error) {
    console.error(`Erro ao buscar Pokémon ${name}:`, error);
    return null;
  }
}

// ✅ CORREÇÃO 6: Função auxiliar para verificar se o banco tem dados
export async function hasPokemonsInDB(): Promise<boolean> {
  const db = getDatabase();
  
  try {
    const result = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM pokemons;');
    return (result?.count ?? 0) > 0;
  } catch (error) {
    console.error("Erro ao verificar se banco tem dados:", error);
    return false;
  }
}

// ✅ CORREÇÃO 7: Função para limpar o banco (útil para debug)
export async function clearDatabase() {
  const db = getDatabase();
  
  try {
    await db.execAsync('DROP TABLE IF EXISTS pokemons;');
    console.log("Banco de dados limpo!");
    isInitialized = false;
    await initDB();
  } catch (error) {
    console.error("Erro ao limpar banco:", error);
    throw error;
  }
}
