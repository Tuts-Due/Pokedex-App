import { api } from "@/src/services/api";
import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

interface Props {
  name?: string | null;
}
interface Evolution {
  name: string;
  image: string;
}
export default function Pokemon({ name }: Props) {
  const [pokemon, setPokemons] = useState<any>(null);
  const [evolutions, setEvolution] = useState<Evolution[]>([]);

  useEffect(() => {
    const loadPokemon = async () => {
      const response = await api.get(`/pokemon/${name}`);
      setPokemons(response.data);
      const speciesURL = response.data.species.url;

      const speciesResponse = await api.get(speciesURL);
      const evolutionURL = speciesResponse.data.evolution_chain.url;

      const evolutionResponse = await api.get(evolutionURL);
      const evolutions = extractEvolutions(evolutionResponse.data.chain);

      const evolutionImages = await Promise.all(
        evolutions.map(async (evoName) => {
          const response = await api.get(`/pokemon/${evoName}`);
          return {
            name: evoName,
            image: response.data.sprites.front_default,
          };
        })
      );
      setEvolution(evolutionImages);
    };
    loadPokemon();
  }, [name]);

  const extractEvolutions = (chain: any): string[] => {
    const evolutions: string[] = [];
    let current = chain;
    while (current) {
      evolutions.push(current.species.name);
      current = current.evolves_to[0];
    }
    return evolutions;
  };
  if (!pokemon) {
    return <Text style={styles.loadText}>Carregando Informações...</Text>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image
          source={{ uri: pokemon.sprites.front_default }}
          style={{ width: 100, height: 100, resizeMode: "contain" }}
        />
      </View>
      <Text style={styles.namePokemon}>{name}</Text>
      <View style={styles.infoPokemon}>
        <View style={styles.info}>
          <Text style={styles.infoText1}>Peso</Text>
          <Text style={styles.infoText2}>{pokemon.weight / 10}kg </Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.infoText1}>Altura</Text>
          <Text style={styles.infoText2}>{pokemon.height / 10}m </Text>
        </View>
      </View>
      <Text style={styles.namePokemon}>Evoluções</Text>

      <View style={styles.footer}>
        {evolutions.map((evo, index) => (
          <View key={index} style={styles.footerCardContainer}>
            <View style={styles.footerCard}>
              <Image
                source={{ uri: evo.image }}
                style={{ width: 80, height: 80, resizeMode: "contain" }}
              />
            </View>
            <Text>{evo.name}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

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
});
