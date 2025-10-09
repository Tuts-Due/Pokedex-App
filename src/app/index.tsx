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
  ScrollView,
} from "react-native";
import { CaretRight, Funnel, MagnifyingGlass, X, ArrowsDownUp } from "phosphor-react-native";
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

// Lista de todos os tipos de Pokémon
const POKEMON_TYPES = [
  { name: "normal", color: "#A8A878" },
  { name: "fire", color: "#F08030" },
  { name: "water", color: "#6890F0" },
  { name: "electric", color: "#F8D030" },
  { name: "grass", color: "#78C850" },
  { name: "ice", color: "#98D8D8" },
  { name: "fighting", color: "#C03028" },
  { name: "poison", color: "#A040A0" },
  { name: "ground", color: "#E0C068" },
  { name: "flying", color: "#A890F0" },
  { name: "psychic", color: "#F85888" },
  { name: "bug", color: "#A8B820" },
  { name: "rock", color: "#B8A038" },
  { name: "ghost", color: "#705898" },
  { name: "dragon", color: "#7038F8" },
  { name: "dark", color: "#705848" },
  { name: "steel", color: "#B8B8D0" },
  { name: "fairy", color: "#EE99AC" },
];

export default function Index() {
  const [pokemons, setPokemons] = useState<PokemonDetails[]>([]);
  const [filteredPokemons, setFilteredPokemons] = useState<PokemonDetails[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedPokemon, setSelectedPokemon] = useState<string | null>(null);
  
  // Estados para o filtro
  const [isFilterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  
  // ✅ NOVO: Estado para ordenação
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const toggleModal = (pokemonName?: string) => {
    setModalVisible(!isModalVisible);
    if (pokemonName) {
      setSelectedPokemon(pokemonName);
    }
  };

  const toggleFilterModal = () => {
    setFilterModalVisible(!isFilterModalVisible);
  };

  const toggleType = (typeName: string) => {
    if (selectedTypes.includes(typeName)) {
      setSelectedTypes(selectedTypes.filter(t => t !== typeName));
    } else {
      setSelectedTypes([...selectedTypes, typeName]);
    }
  };

  const clearFilters = () => {
    setSelectedTypes([]);
  };

  // ✅ NOVO: Função para inverter ordenação
  const toggleSortOrder = () => {
    setSortOrder(prevOrder => prevOrder === "asc" ? "desc" : "asc");
  };

  useFocusEffect(
    useCallback(() => {
      const loadFromDB = async () => {
        setIsLoading(true);
        try {
          console.log("Inicializando banco...");
          await initDB();
          
          console.log("Verificando dados locais...");
          const localData = await getPokemonsFromDB();
          
          if (localData.length > 0) {
            console.log(`${localData.length} Pokémons encontrados no cache.`);
            setPokemons(localData);
            setFilteredPokemons(localData);
          } else {
            console.log("Cache vazio. Buscando da API...");
            const pokemonsApi = await fetchPokemons();
            console.log(`${pokemonsApi.length} Pokémons recebidos da API.`);
            
            await insertPokemonsWithDetails(pokemonsApi);
            
            const updatedData = await getPokemonsFromDB();
            console.log(`${updatedData.length} Pokémons salvos no banco.`);
            setPokemons(updatedData);
            setFilteredPokemons(updatedData);
          }
        } catch (error) {
          console.error("Erro ao carregar Pokémons:", error);
        } finally {
          setIsLoading(false);
        }
      };
      
      loadFromDB();
    }, [])
  );

  // ✅ MODIFICADO: Aplicar filtros de busca, tipo E ordenação
  useEffect(() => {
    let filtered = pokemons;

    // Filtro por busca (nome ou ID)
    if (searchQuery.trim() !== "") {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.id.toString().includes(searchQuery)
      );
    }

    // Filtro por tipo
    if (selectedTypes.length > 0) {
      filtered = filtered.filter((p) =>
        p.types.some((type) => selectedTypes.includes(type))
      );
    }

    // ✅ NOVO: Ordenação por ID
    filtered = [...filtered].sort((a, b) => {
      if (sortOrder === "asc") {
        return a.id - b.id; // Crescente (1, 2, 3...)
      } else {
        return b.id - a.id; // Decrescente (1025, 1024, 1023...)
      }
    });

    setFilteredPokemons(filtered);
  }, [searchQuery, pokemons, selectedTypes, sortOrder]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>Pokédex</Text>
        <View style={styles.headerButtons}>
          {/* ✅ NOVO: Botão de ordenação */}
          <Pressable onPress={toggleSortOrder} style={styles.headerButton}>
            <ArrowsDownUp size={32} color="#FFF" />
          </Pressable>
          {/* Botão de filtro */}
          <Pressable onPress={toggleFilterModal} style={styles.headerButton}>
            <Funnel size={32} color="#FFF" />
          </Pressable>
        </View>
      </View>
      <Text style={styles.info}>
        Encontre seu pokémon pesquisando pelo nome ou por seu código Pokédex.
      </Text>
      <View style={styles.inputContainer}>
        <MagnifyingGlass size={32} color="#FFF" />
        <TextInput
          style={styles.input}
          placeholder="Pesquisar Pokémon"
          placeholderTextColor="#FFF"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* ✅ NOVO: Indicador de ordenação */}
      <View style={styles.sortIndicator}>
        <Text style={styles.sortIndicatorText}>
          Ordenação: {sortOrder === "asc" ? "Crescente (1 → 1025)" : "Decrescente (1025 → 1)"}
        </Text>
      </View>

      {/* Indicador de filtros ativos */}
      {selectedTypes.length > 0 && (
        <View style={styles.filterIndicator}>
          <Text style={styles.filterIndicatorText}>
            Filtrando por: {selectedTypes.join(", ")}
          </Text>
          <Pressable onPress={clearFilters}>
            <Text style={styles.clearFilterText}>Limpar</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.content}>
        {isLoading ? (
          <ActivityIndicator
            size="large"
            color="#0be4e4ff"
            style={{ flex: 1 }}
          />
        ) : (
          <FlatList
            data={filteredPokemons}
            keyExtractor={(item) => item.id.toString()}
            ListHeaderComponent={
              <Text style={styles.contentText}>
                Todos os Pokémons ({filteredPokemons.length})
              </Text>
            }
            ListEmptyComponent={() => {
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
              return (
                <View style={styles.centered}>
                  <Text style={styles.emptyText}>
                    Nenhum Pokémon encontrado.
                  </Text>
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

      {/* Modal de detalhes do Pokémon */}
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

      {/* Modal de filtro lateral */}
      <Modal
        isVisible={isFilterModalVisible}
        onBackdropPress={toggleFilterModal}
        animationIn="slideInRight"
        animationOut="slideOutRight"
        style={styles.filterModal}
      >
        <View style={styles.filterModalContent}>
          {/* Cabeçalho do filtro */}
          <View style={styles.filterHeader}>
            <Text style={styles.filterTitle}>Filtrar por Tipo</Text>
            <Pressable onPress={toggleFilterModal}>
              <X size={28} color="#333" />
            </Pressable>
          </View>

          {/* Botão para limpar filtros */}
          {selectedTypes.length > 0 && (
            <Pressable style={styles.clearAllButton} onPress={clearFilters}>
              <Text style={styles.clearAllButtonText}>
                Limpar Todos ({selectedTypes.length})
              </Text>
            </Pressable>
          )}

          {/* Lista de tipos */}
          <ScrollView style={styles.typesList}>
            {POKEMON_TYPES.map((type) => {
              const isSelected = selectedTypes.includes(type.name);
              return (
                <Pressable
                  key={type.name}
                  style={[
                    styles.typeItem,
                    isSelected && { backgroundColor: type.color },
                  ]}
                  onPress={() => toggleType(type.name)}
                >
                  <View
                    style={[
                      styles.typeColorIndicator,
                      { backgroundColor: type.color },
                    ]}
                  />
                  <Text
                    style={[
                      styles.typeItemText,
                      isSelected && styles.typeItemTextSelected,
                    ]}
                  >
                    {type.name.charAt(0).toUpperCase() + type.name.slice(1)}
                  </Text>
                  {isSelected && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Botão de aplicar */}
          <Pressable
            style={styles.applyButton}
            onPress={toggleFilterModal}
          >
            <Text style={styles.applyButtonText}>
              Aplicar Filtros
            </Text>
          </Pressable>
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
    alignItems: "center",
  },
  logo: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },
  // ✅ NOVO: Container para os botões do header
  headerButtons: {
    flexDirection: "row",
    gap: 15,
  },
  headerButton: {
    padding: 5,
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
    marginBottom: 10,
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
  // ✅ NOVO: Indicador de ordenação
  sortIndicator: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 10,
    borderRadius: 8,
  },
  sortIndicatorText: {
    color: "#333",
    fontSize: 14,
    textAlign: "center",
    fontWeight: "500",
  },
  filterIndicator: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 10,
    borderRadius: 8,
  },
  filterIndicatorText: {
    color: "#333",
    fontSize: 14,
    flex: 1,
  },
  clearFilterText: {
    color: "#0be4e4ff",
    fontSize: 14,
    fontWeight: "bold",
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
  // Estilos do modal de filtro
  filterModal: {
    justifyContent: "flex-end",
    alignItems: "flex-end",
    margin: 0,
  },
  filterModalContent: {
    width: "80%",
    height: "100%",
    backgroundColor: "#fff",
    padding: 20,
  },
  filterHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingTop: 10,
  },
  filterTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
  },
  clearAllButton: {
    backgroundColor: "#f0f0f0",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 15,
  },
  clearAllButtonText: {
    color: "#0be4e4ff",
    fontSize: 16,
    fontWeight: "bold",
  },
  typesList: {
    flex: 1,
  },
  typeItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: "#f5f5f5",
  },
  typeColorIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 12,
  },
  typeItemText: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  typeItemTextSelected: {
    color: "#fff",
    fontWeight: "bold",
  },
  checkmark: {
    fontSize: 20,
    color: "#fff",
    fontWeight: "bold",
  },
  applyButton: {
    backgroundColor: "#0be4e4ff",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
