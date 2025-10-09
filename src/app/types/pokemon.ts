export interface PokemonListItem {
  name: string;
  url: string;
  image: string;
  id: number;
}

export interface PokemonDetails {
  id: number;
  name: string;
  image: string | null;
  height: number;
  weight: number;
  types: string[];
}