import { useEffect, useState } from "react";
import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";
import { getPokemonByName } from "@/src/services/database";
import { PokemonDetails } from "../types/pokemon";

interface Props {
  name?: string | null;
}
/*interface Evolution {
  name: string;
  image: string;
}*/
const TypePill = ({ type }: { type: string }) => (
  <View style={[styles.typePill, { backgroundColor: getTypeColor(type) }]}>
    <Text style={styles.typePillText}>{type}</Text>
  </View>
);

export default function Pokemon({ name }: Props) {
  const [pokemon, setPokemons] = useState<PokemonDetails | null>(null);
  //const [evolutions, setEvolution] = useState<Evolution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const loadPokemonFromDB = async () => {
      if (!name) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        const data = await getPokemonByName(name);
        setPokemons(data);
      } catch (error) {
        console.error(`Erro ao buscar ${name} do DB:`, error);
      } finally {
        setIsLoading(false);
      }
    };
    loadPokemonFromDB();
  }, [name]);

  // Feedback de UI para carregamento e erro
  if (isLoading) {
    return (
      <ActivityIndicator
        size="large"
        color="#0be4e4ff"
        style={styles.centered}
      />
    );
  }

  if (!pokemon) {
    return <Text style={styles.loadText}>Pokémon não encontrado.</Text>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* Usa a imagem do objeto 'pokemon' do estado */}
        <Image
          source={{ uri: pokemon.image || "" }}
          style={{ width: 120, height: 120, resizeMode: "contain" }}
        />
      </View>

      {/* Usa o nome do objeto 'pokemon' */}
      <Text style={styles.namePokemon}>{pokemon.name}</Text>

      {/* NOVO: Seção para exibir os tipos do Pokémon */}
      <View style={styles.typesContainer}>
        {pokemon.types.map((type) => (
          <TypePill key={type} type={type} />
        ))}
      </View>

      {/* Informações de Peso e Altura */}
      <View style={styles.infoPokemon}>
        <View style={styles.info}>
          <Text style={styles.infoText1}>Peso</Text>
          <Text style={styles.infoText2}>{pokemon.weight / 10} kg</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.infoText1}>Altura</Text>
          <Text style={styles.infoText2}>{pokemon.height / 10} m</Text>
        </View>
      </View>
    </View>
  );
}

const getTypeColor = (type: string) => {
  const colors: { [key: string]: string } = {
    grass: "#78C850",
    fire: "#F08030",
    water: "#6890F0",
    bug: "#A8B820",
    normal: "#A8A878",
    poison: "#A040A0",
    electric: "#F8D030",
    ground: "#E0C068",
    fairy: "#EE99AC",
    fighting: "#C03028",
    psychic: "#F85888",
    rock: "#B8A038",
    ghost: "#705898",
    ice: "#98D8D8",
    dragon: "#7038F8",
    steel: "#B8B8D0",
    dark: "#705848",
    flying: "#A890F0",
  };
  return colors[type.toLowerCase()] || "#A8A878";
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 25,
  },
  header: {
    backgroundColor: "#F6F6F6",
    padding: 25,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  namePokemon: {
    fontSize: 25,
    fontWeight: "bold",
    marginVertical: 20,
  },
  infoPokemon: {
    flexDirection: "row",
    margin: 10,
    gap: 15,
  },
  info: {
    padding: 25,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#F2F2F2",
    alignItems: "center",
    justifyContent: "center",
  },
  infoText1: {
    paddingBottom: 5,
  },
  infoText2: {
    fontWeight: "bold",
    fontSize: 20,
  },
  footer: {
    flexDirection: "row",
    gap: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  footerCardContainer: {
    width: 88,
    height: 88,
  },
  footerCard: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F6F6F6",
    padding: 20,
    borderRadius: 4,
    borderColor: "#F2F2F2",
    borderWidth: 1,
  },
  loadText: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  typePill: {
    backgroundColor: "#eee",
    borderRadius: 12,
    paddingHorizontal:20,
    paddingVertical: 10,
  },
  typePillText: {
    color: "#333",
  },
  centered: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center" 
  },
  typesContainer: { 
    flexDirection: "row",
    justifyContent: "center",
    gap: 10, 
    marginBottom: 20 
  },
});
