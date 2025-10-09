import { Stack } from "expo-router";
import { useEffect } from "react";
import { checkStatusAndRegister } from "../task/pokemonSync";

export default function RootLayout() {

  useEffect(() => {
    checkStatusAndRegister();
  }, []);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="pokemon" />
    </Stack>
  );
}
