import {
  Text,
  View,
  StyleSheet,
  TextInput,
  Pressable,
  Image,
  FlatList,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { CaretRight, Gear, MagnifyingGlass } from "phosphor-react-native";
//import { Link } from "expo-router";
import { useEffect, useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { PokemonDetails } from "./types/pokemon";
import Modal from "react-native-modal";
import Pokemon from "./pokemon/[id]";
import {
  initDB,
  getPokemonsFromDB,
  insertPokemonsWithDetails,
} from "../services/database";
import { fetchPokemons } from "./../services/api";

const { height } = Dimensions.get("window");
export default function Index() {
  const [pokemons, setPokemons] = useState<PokemonDetails[]>([]);
  //const [pokemonsFilter, setPokemonsFilter] = useState<PokemonListItem[]>([]);
  const [filteredPokemons, setFilteredPokemons] = useState<PokemonDetails[]>(
    []
  ); // Lista para exibição
  const [searchQuery, setSearchQuery] = useState(""); // Estado para o valor do input
  const [isLoading, setIsLoading] = useState(true); // NOVO: Estado para controlar o loading inicial
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedPokemon, setSelectedPokemon] = useState<string | null>(null);
  const toggleModal = (pokemonName?: string) => {
    setModalVisible(!isModalVisible);
    if (pokemonName) {
      setSelectedPokemon(pokemonName);
    }
  };
  useFocusEffect(
    useCallback(() => {
      const loadFromDB = async () => {
        setIsLoading(true);
        try {
          console.log("Loading Pokémons from DB...");
          await initDB(); // Garante que a tabela existe
          console.log("DB initialized.");
          const pokemonsApi = await fetchPokemons(); // Busca da API
          console.log(pokemonsApi);
          await insertPokemonsWithDetails(pokemonsApi); // Insere no SQLite
          const localData = await getPokemonsFromDB(); // Busca do SQLite
          if(localData.length === 0) {
            const pokemonsApi = await fetchPokemons(); // Busca da API
            console.log(pokemonsApi);
            await insertPokemonsWithDetails(pokemonsApi); // Insere no SQLite
          }
          setPokemons(localData);
          setFilteredPokemons(localData); // Atualiza a lista a ser exibida
        } catch (error) {
          console.error("Falha ao carregar Pokémons do DB", error);
        } finally {
          setIsLoading(false);
        }
      };
      loadFromDB();
    }, [])
  );

  useEffect(() => {
    const filtered =
      searchQuery.trim() === ""
        ? pokemons
        : pokemons.filter(
            (p) =>
              p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.id.toString().includes(searchQuery)
          );
    setFilteredPokemons(filtered);
  }, [searchQuery, pokemons]);

  /* useEffect(() => {
    const pokemonsList = pokemons.filter((pokemon) => 
      pokemon.name.toLowerCase().includes('b')
    )
    setPokemonsFilter(pokemonsList);
  }, []);*/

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
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
      <View style={styles.content}>
        {/* ALTERADO: Lógica para mostrar o loading ou a lista */}
        {isLoading ? (
          <ActivityIndicator
            size="large"
            color="#0be4e4ff"
            style={{ flex: 1 }}
          />
        ) : (
          //<Text style={styles.contentText}>Carregando Pokémons...</Text>
          <FlatList
            data={filteredPokemons} // ALTERADO: Usa a lista filtrada
            keyExtractor={(item) => item.id.toString()} // Usar ID é mais seguro
            ListHeaderComponent={
              <Text style={styles.contentText}>Todos os Pokémons</Text>
            }
            ListEmptyComponent={() => {
              // Se estiver carregando, mostra o indicador de loading.
              if (isLoading) {
                return (
                  <View style={styles.centered}>
                    <ActivityIndicator size="large" color="#0be4e4ff" />
                    <Text style={styles.loadingText}>
                      Carregando Pokémons...
                    </Text>
                  </View>
                );
              }
              // Se não estiver carregando e a lista estiver vazia, mostra a mensagem de "não encontrado".
              return (
                <View style={styles.centered}>
                  <Text style={styles.emptyText}>
                    Nenhum Pokémon encontrado.
                  </Text>
                  {searchQuery.trim() === "" && (
                    <Text style={styles.emptySubtext}>
                      A sincronização em background pode levar um tempo para
                      popular os dados na primeira vez.
                    </Text>
                  )}
                </View>
              );
            }}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => toggleModal(item.name)}
                style={styles.card}
              >
                <View style={styles.cardInfo}>
                  <Image
                    source={{ uri: item.image || "" }}
                    style={{ width: 80, height: 80, resizeMode: "contain" }}
                  />
                  <View>
                    <Text>#{String(item.id).padStart(3, "0")}</Text>
                    <Text style={{ textTransform: "capitalize" }}>
                      {item.name}
                    </Text>
                  </View>
                </View>
                <CaretRight size={32} />
              </Pressable>
            )}
          />
        )}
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
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#888",
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#555",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#aaa",
    textAlign: "center",
    marginTop: 10,
  },
});
