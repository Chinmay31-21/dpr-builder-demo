import Feather from "@react-native-vector-icons/feather";
import { useQuery } from "@tanstack/react-query";
import React, { useRef, useState } from "react";
import { View } from "react-native";

import { api } from "../api";
import { useAuth } from "../auth";
import { ProjectData } from "../data";
import { useApp } from "../store";
import { spacing, useTheme } from "../theme";
import { Checkout, CheckoutOptions, CheckoutResult } from "./Checkout";
import { Button, Card, Txt } from "./ui";

export function ExpertReview({ projectId, d }: { projectId: string; d: ProjectData }) {
  const { colors } = useTheme();
  const { t, showToast } = useApp();
  const { user } = useAuth();
  const status = useQuery({ queryKey: ["pay", projectId], queryFn: () => api.paymentStatus(projectId) });
  const [options, setOptions] = useState<CheckoutOptions | null>(null);
  const [busy, setBusy] = useState(false);
  const orderId = useRef("");

  const start = async () => {
    setBusy(true);
    try {
      const o = await api.createOrder(projectId);
      orderId.current = o.order_id;
      setOptions({
        key: o.key_id, amount: o.amount, currency: o.currency, order_id: o.order_id,
        name: t("appName"), description: t("expertTitle"),
        prefill: { name: user?.name, email: user?.email, contact: d.applicant.mobile },
        theme: { color: colors.brandPrimary },
      });
    } catch {
      setBusy(false);
      showToast(t("payFailed"), "error");
    }
  };
  const onSuccess = async (r: CheckoutResult) => {
    setOptions(null);
    try {
      await api.verifyPayment({ order_id: orderId.current, ...r });
      showToast(t("paySuccess"));
      status.refetch();
    } catch {
      showToast(t("payFailed"), "error");
    } finally {
      setBusy(false);
    }
  };
  const onClose = (err?: string) => {
    setOptions(null);
    setBusy(false);
    if (err) showToast(`${t("payFailed")}: ${err}`, "error");
  };

  const paid = status.data?.paid;
  return (
    <Card testID="expert-review-card" style={{ width: "100%", maxWidth: 760, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.md, borderColor: colors.border }}>
      <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: colors.tertiarySoft, alignItems: "center", justifyContent: "center" }}>
        <Feather name={paid ? "check-circle" : "award"} size={20} color={paid ? colors.success : colors.onSurface} />
      </View>
      <View style={{ flex: 1, minWidth: 200, gap: 2 }}>
        <Txt v="h3">{t("expertTitle")}</Txt>
        <Txt v="small" style={{ color: colors.onSurfaceTertiary }} testID="expert-review-text">{paid ? t("expertPaid") : t("expertText")}</Txt>
      </View>
      {!paid && (
        <View style={{ alignItems: "flex-end", gap: 4 }}>
          <Txt v="h3" testID="expert-review-price">{status.data ? `₹${(status.data.amount / 100).toLocaleString("en-IN")}` : "—"}</Txt>
          <Txt v="small" style={{ color: colors.muted }}>{t("oneTime")}</Txt>
        </View>
      )}
      {!paid && <Button disabled={!status.data} title={t("expertBtn")} icon="credit-card" variant="accent" small loading={busy} onPress={start} testID="expert-review-pay-button" />}
      {status.isError && <Button title={t("retry")} onPress={() => status.refetch()} variant="outline" />}
      <Checkout options={options} onSuccess={onSuccess} onClose={onClose} />
    </Card>
  );
}
