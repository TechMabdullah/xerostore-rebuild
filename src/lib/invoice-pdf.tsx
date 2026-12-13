import React from "react";
import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";

export interface InvoicePdfData {
  invoiceNumber: string;
  orderNumber: string;
  issuedAt: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: string;
  txId: string;
  subtotalPkr: number;
  discountPkr: number;
  walletUsedPkr: number;
  totalPkr: number;
  items: Array<{
    title: string;
    variantLabel: string;
    quantity: number;
    unitPricePkr: number;
  }>;
  footerNote?: string;
}

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    backgroundColor: "#FFFFFF",
    color: "#111115",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingBottom: 16,
    marginBottom: 20,
  },
  brand: { fontSize: 20, fontWeight: "bold", letterSpacing: 1 },
  muted: { color: "#6B7280", fontSize: 9 },
  sectionTitle: {
    fontSize: 9,
    textTransform: "uppercase",
    color: "#6B7280",
    marginBottom: 6,
    marginTop: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  totals: {
    marginTop: 18,
    alignSelf: "flex-end",
    width: "48%",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
    marginTop: 6,
    borderTopWidth: 1.5,
    borderTopColor: "#111115",
    fontSize: 12,
    fontWeight: "bold",
  },
  footer: {
    marginTop: 36,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    fontSize: 8,
    color: "#6B7280",
  },
});

function InvoiceDocument({ data }: { data: InvoicePdfData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>ZER0KHANN</Text>
            <Text style={styles.muted}>Digital Goods, Plans &amp; Keys</Text>
            <Text style={styles.muted}>https://zerokhann.com</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 14, fontWeight: "bold" }}>
              INVOICE {data.invoiceNumber}
            </Text>
            <Text style={styles.muted}>Order: {data.orderNumber}</Text>
            <Text style={styles.muted}>Issued: {data.issuedAt}</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 16 }}>
          <View>
            <Text style={styles.sectionTitle}>Billed To</Text>
            <Text style={{ fontWeight: "bold" }}>{data.customerName}</Text>
            <Text style={styles.muted}>{data.customerEmail}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.sectionTitle}>Payment</Text>
            <Text>{data.paymentMethod.toUpperCase()}</Text>
            {data.txId ? <Text style={styles.muted}>TX: {data.txId}</Text> : null}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Items</Text>
        {data.items.map((item, idx) => (
          <View key={idx} style={styles.row}>
            <View>
              <Text style={{ fontWeight: "bold" }}>{item.title}</Text>
              <Text style={styles.muted}>
                {item.variantLabel} × {item.quantity}
              </Text>
            </View>
            <Text>
              Rs {(item.unitPricePkr * item.quantity).toLocaleString()}
            </Text>
          </View>
        ))}

        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text style={styles.muted}>Subtotal</Text>
            <Text>Rs {data.subtotalPkr.toLocaleString()}</Text>
          </View>
          {data.discountPkr > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.muted}>Discount</Text>
              <Text>- Rs {data.discountPkr.toLocaleString()}</Text>
            </View>
          )}
          {data.walletUsedPkr > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.muted}>Wallet Credit</Text>
              <Text>- Rs {data.walletUsedPkr.toLocaleString()}</Text>
            </View>
          )}
          <View style={styles.grandTotal}>
            <Text>Total Paid</Text>
            <Text>Rs {data.totalPkr.toLocaleString()}</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text>
            {data.footerNote ||
              "Thank you for choosing ZEROKHANN. Independent digital goods reseller."}
          </Text>
        </View>
      </Page>
    </Document>
  );
}

export async function generateInvoicePdfBuffer(
  data: InvoicePdfData,
): Promise<Buffer> {
  return renderToBuffer(<InvoiceDocument data={data} />);
}
