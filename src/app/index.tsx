import {
  Text,
  View,
  StyleSheet,
  TextInput,
  Pressable,
  Image,
  FlatList,
  Dimensions,
} from "react-native";
import { CaretRight, Gear, MagnifyingGlass } from "phosphor-react-native";
import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { fetchPokemons } from "../services/api";
import { PokemonListItem } from "./types/pokemon";
import Modal from "react-native-modal";
import Pokemon from "./pokemon/[id]";

const { height } = Dimensions.get("window");
export default function Index() {
  const [pokemons, setPokemons] = useState<PokemonListItem[]>([]);
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedPokemon, setSelectedPokemon] = useState<string | null>(null);
  const toggleModal = (pokemonName?: string) => {
    setModalVisible(!isModalVisible);
    if (pokemonName) {
      setSelectedPokemon(pokemonName);
    }
  };
  useEffect(() => {
    const loadPokemons = async () => {
      const data = await fetchPokemons();
      const fetchPokemonsData: PokemonListItem[] = await Promise.all(
        data.map(async (item: { name: string; url: string }) => {
          const response = await fetch(item.url);
          const datails = await response.json();

          return {
            name: item.name,
            id: datails.id,
            image: datails.sprites.front_default,
          };
        })
      );
      setPokemons(fetchPokemonsData);
    };
    loadPokemons();
  }, []);

  console.log(selectedPokemon);
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>Pokédex</Text>
        <Gear size={32} color="#fff" />
      </View>
      <Text style={styles.info}>
        Encontre seu pokémo pesquisando pelo nome ou por seu código Pokédex.
      </Text>
      <View style={styles.inputContainer}>
        <MagnifyingGlass size={32} color="#FFF" />
        <TextInput
          style={styles.input}
          placeholder="Pequisar Pokémon"
          placeholderTextColor="#FFF"
        />
      </View>
      <View style={styles.content}>
        <Text style={styles.contentText}>Todos os Pokémons </Text>
        <FlatList
          data={pokemons}
          keyExtractor={(item) => item.name}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => toggleModal(item.name)}
              style={styles.card}
            >
              <View style={styles.cardInfo}>
                <Image
                  source={{ uri: item.image }}
                  style={{ width: 80, height: 80, resizeMode: "contain" }}
                />
                <View>
                  <Text> #{item.id} </Text>
                  <Text>{item.name}</Text>
                </View>
              </View>

              <CaretRight size={32} />
            </Pressable>
          )}
        />
      </View>
      <View style={styles.footer}>
        <Pressable style={styles.buttonFooter}>
          <Text style={styles.buttonText}>Conhecer um Pokémon</Text>
        </Pressable>
      </View>
      <Modal
        isVisible={isModalVisible}
        onBackdropPress={() => toggleModal()}
        swipeDirection={"down"}
        onSwipeComplete={() => toggleModal()}
        style={styles.modal}
      >
        <View style={styles.modalContent}>
          <Pokemon name={selectedPokemon} />
        </View>
      </Modal>
    </View>
  );
}

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0be4e4ff",
  },
  header: {
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 30,
    flexDirection: "row",
  },
  logo: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },
  info: {
    color: "#fff",
    fontSize: 16,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  inputContainer: {
    backgroundColor: "#80f9f9ff",
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 8,
    borderWidth: 1,
    borderColor: "#fff",
    borderRadius: 8,
    height: 56,
  },
  input: {
    flex: 1,
    color: "#fff",
    fontSize: 16,
  },
  content: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopRightRadius: 25,
    borderTopLeftRadius: 25,
    padding: 20,
  },
  footer: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#F2F2F2",
    padding: 15,
  },
  buttonFooter: {
    backgroundColor: "#0be4e4ff",
    alignItems: "center",
    padding: 15,
    justifyContent: "center",
    width: "100%",
    borderRadius: 6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#F2F2F2",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 5,
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  cardInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  contentText: {
    fontSize: 18,
    fontWeight: "bold",
    paddingBottom: 20,
  },
  modal: {
    justifyContent: "flex-end",
    margin: 0,
  },
  modalContent: {
    height: height * 0.8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: "#fff",
    padding: 20,
  },
});
