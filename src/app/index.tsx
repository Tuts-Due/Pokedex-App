import {
  Text,
  View,
  StyleSheet,
  TextInput,
  Pressable,
  Image,
} from "react-native";
import { CaretRight, Gear, MagnifyingGlass } from "phosphor-react-native";
import { Link } from "expo-router";

export default function Index() {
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
        <View style={styles.card}>
          <View style={styles.cardInfo}>
            <Image source={require("./assets/Bulbasaur.png")} style={{width:80,height:80,resizeMode:"contain"}} />
            <View>
              <Text> #001 </Text>
              <Text>Bulbassaur</Text>
              
            </View>
          </View>
          <Link href={{
            pathname: "/pokemon/[id]",
            params: { id: "name" }
          }}>
          <CaretRight size={32} />
          </Link>
        </View>
      </View>
      <View style={styles.footer}>
        <Pressable style={styles.buttonFooter}>
          <Text style={styles.buttonText}>Conhecer um Pokémon</Text>
        </Pressable>
      </View>
    </View>
  );
}

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F77764",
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
    backgroundColor: "#F98E80",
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
    backgroundColor: "#F77764",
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
    borderRadius: 8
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
});
