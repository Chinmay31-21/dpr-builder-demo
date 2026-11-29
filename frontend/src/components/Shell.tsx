import React from "react";
import { View } from "react-native";

import { useIsWide } from "../navigation";
import { Sidebar } from "./Sidebar";

export function Shell({ children }: { children: React.ReactNode }) {
  const wide = useIsWide();
  if (!wide) return <>{children}</>;
  return (
    <View style={{ flex: 1, flexDirection: "row" }}>
      <Sidebar />
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}
