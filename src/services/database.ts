import * as SQLite from 'expo-sqlite';
import { PokemonDetails } from '../app/types/pokemon';
import { fetchPokemonDetails } from './api';

const db = SQLite.openDatabaseSync('../app/database/pokedex2.db');

export async function initDB() {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS pokemons (
      id INTEGER PRIMARY KEY NOT NULL,
      name TEXT NOT NULL UNIQUE,
      image TEXT,
      weight INTEGER,
      height INTEGER,
      types TEXT
    );
  `);
}

export async function insertPokemonsWithDetails(pokemons: PokemonDetails[]) {
  await db.withTransactionAsync(async () => {
    console.log("Inserting pokemons into DB:", pokemons.length);
    for (const p of pokemons) {
      const details = await fetchPokemonDetails(`https://pokeapi.co/api/v2/pokemon/${p.name}`);
      p.weight = details.weight;
      p.height = details.height;
      p.image = details.sprites.front_default;
      p.types = details.types.map((t: any) => t.type.name);
      await db.runAsync(
        `INSERT OR REPLACE INTO pokemons (id, name, image, weight, height, types) VALUES (?, ?, ?, ?, ?, ?);`,
        p.id, p.name, p.image, p.weight, p.height, JSON.stringify(p.types)
      );
    }
  });
}

export async function getPokemonsFromDB(): Promise<PokemonDetails[]> {
  const results = await db.getAllAsync<any>('SELECT * FROM pokemons ORDER BY id ASC;');
  return results.map(p => ({ ...p, types: JSON.parse(p.types || '[]') }));
}

export async function getPokemonByName(name: string): Promise<PokemonDetails | null> {
  const result = await db.getFirstAsync<any>('SELECT * FROM pokemons WHERE name = ?;', name);
  if (!result) return null;
  return { ...result, types: JSON.parse(result.types || '[]') };
}
