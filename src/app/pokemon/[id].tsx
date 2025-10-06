import { Image, StyleSheet, Text, View } from "react-native";

export default function Pokemon() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require("../assets/Bulbasaur.png")}
          style={{ width: 150, height: 150, resizeMode: "contain" }}
        />
      </View>
      <Text style={styles.namePokemon}>Bulbassaur</Text>
      <View style={styles.infoPokemon}>
        <View style={styles.info}>
          <Text style={styles.infoText1}>Peso</Text>
          <Text style={styles.infoText2}>6.9kg </Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.infoText1}>Altura</Text>
          <Text style={styles.infoText2}>0.7m </Text>
        </View>
      </View>
      <Text style={styles.namePokemon}>Evoluções</Text>
      <View style={styles.footer}>
        <View style={styles.footerCardContainer}>
          <View style={styles.footerCard}>
            <Image
              source={require("../assets/Bulbasaur.png")}
              style={{ width: 80, height: 80, resizeMode: "contain" }}
            />
          </View>
            <Text>Bulbassaur</Text>
        </View>
        <View style={styles.footerCardContainer}>
          <View style={styles.footerCard}>
            <Image
              source={require("../assets/Bulbasaur.png")}
              style={{ width: 80, height: 80, resizeMode: "contain" }}
            />
          </View>
            <Text>Bulbassaur</Text>
        </View>
        <View style={styles.footerCardContainer}>
          <View style={styles.footerCard}>
            <Image
              source={require("../assets/Bulbasaur.png")}
              style={{ width: 80, height: 80, resizeMode: "contain" }}
            />
          </View>
            <Text>Bulbassaur</Text>
        </View>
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
    height:88,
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
});
