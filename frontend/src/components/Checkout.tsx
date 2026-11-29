import React from "react";
import { Modal, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

import { useTheme } from "../theme";
import { IconBtn } from "./ui";

export type CheckoutOptions = Record<string, unknown>;
export type CheckoutResult = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
type Props = { options: CheckoutOptions | null; onSuccess: (r: CheckoutResult) => void; onClose: (error?: string) => void };

// Expo Go cannot load the native Razorpay SDK, so mobile runs Razorpay Standard Checkout inside a WebView.
const html = (options: CheckoutOptions) => `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<script src="https://checkout.razorpay.com/v1/checkout.js"></script></head><body style="margin:0;background:#0A2540">
<script>
function post(m){window.ReactNativeWebView.postMessage(JSON.stringify(m));}
window.onload=function(){
  var o=${JSON.stringify(options)};
  o.handler=function(r){post({type:'success',data:r});};
  o.modal={ondismiss:function(){post({type:'dismiss'});}};
  var rzp=new Razorpay(o);
  rzp.on('payment.failed',function(r){post({type:'failed',error:(r.error&&r.error.description)||'Payment failed'});});
  rzp.open();
};
</script></body></html>`;

export function Checkout({ options, onSuccess, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  return (
    <Modal visible={!!options} animationType="slide" onRequestClose={() => onClose()}>
      <View style={{ flex: 1, backgroundColor: colors.brandPrimary, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View style={{ alignItems: "flex-end", paddingHorizontal: 8 }}>
          <IconBtn icon="x" color={colors.onBrand} onPress={() => onClose()} testID="checkout-close-button" label="Close payment" />
        </View>
        {options && (
          <WebView
            originWhitelist={["*"]}
            source={{ html: html(options), baseUrl: "https://checkout.razorpay.com" }}
            javaScriptEnabled
            onMessage={(e) => {
              const m = JSON.parse(e.nativeEvent.data);
              if (m.type === "success") onSuccess(m.data);
              else onClose(m.type === "failed" ? m.error : undefined);
            }}
          />
        )}
      </View>
    </Modal>
  );
}
