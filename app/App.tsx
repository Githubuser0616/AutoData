import { useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';

type ProductResult = {
  name: string;
  brands: string;
  nutriScore: string;
  ecoScore: string;
  allergens: string[];
  additives: string[];
  ingredientsText: string;
};

const scoreColor = (label: string) => {
  if (['a', 'b'].includes(label.toLowerCase())) return '#1B8A3B';
  if (['c'].includes(label.toLowerCase())) return '#D4A700';
  return '#C73D3D';
};

const ecoColor = (label: string) => {
  if (['a', 'b'].includes(label.toLowerCase())) return '#1B8A3B';
  if (['c'].includes(label.toLowerCase())) return '#D4A700';
  return '#C73D3D';
};

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing] = useState<CameraType>('back');
  const [scannedCode, setScannedCode] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [result, setResult] = useState<ProductResult | null>(null);

  const healthBand = useMemo(() => {
    if (!result) return { label: 'N/A', color: '#888' };
    const nutri = result.nutriScore.toLowerCase();
    if (['a', 'b'].includes(nutri)) return { label: 'Healthy Choice', color: '#1B8A3B' };
    if (nutri === 'c') return { label: 'Moderate Choice', color: '#D4A700' };
    return { label: 'Limit This Product', color: '#C73D3D' };
  }, [result]);

  const onScan = async (barcode: string) => {
    if (loading || barcode === scannedCode) return;

    setLoading(true);
    setScannedCode(barcode);
    setError('');

    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json`);
      const data = await res.json();

      if (!data?.product) {
        setError('Product not found. Try again or scan another barcode.');
        setResult(null);
        return;
      }

      const product = data.product;
      setResult({
        name: product.product_name || 'Unknown product',
        brands: product.brands || 'Unknown brand',
        nutriScore: product.nutriscore_grade || 'e',
        ecoScore: product.ecoscore_grade || 'e',
        allergens: (product.allergens_tags || []).map((x: string) => x.replace('en:', '')),
        additives: (product.additives_tags || []).map((x: string) => x.replace('en:', '')),
        ingredientsText: product.ingredients_text || 'Not available',
      });
    } catch {
      setError('Unable to fetch product details right now. Please try again.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  if (!permission) return <View style={styles.center}><Text>Checking camera permission...</Text></View>;

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.title}>Healthy Scan</Text>
        <Text style={styles.body}>Camera access is required to scan barcodes.</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Enable Camera</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Healthy Scan</Text>
      <Text style={styles.subtitle}>Mom-friendly food scanner</Text>

      <View style={styles.cameraWrap}>
        <CameraView
          style={styles.camera}
          facing={facing}
          barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
          onBarcodeScanned={({ data }) => onScan(data)}
        />
      </View>

      <ScrollView style={styles.results}>
        {loading ? <Text style={styles.body}>Loading product details...</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}

        {result ? (
          <View style={styles.card}>
            <Text style={styles.productName}>{result.name}</Text>
            <Text style={styles.body}>Brand: {result.brands}</Text>

            <View style={[styles.healthBadge, { backgroundColor: healthBand.color }]}>
              <Text style={styles.badgeText}>{healthBand.label}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Nutrition Score</Text>
              <Text style={[styles.scorePill, { backgroundColor: scoreColor(result.nutriScore) }]}>Nutri-{result.nutriScore.toUpperCase()}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Eco Score</Text>
              <Text style={[styles.scorePill, { backgroundColor: ecoColor(result.ecoScore) }]}>Eco-{result.ecoScore.toUpperCase()}</Text>
            </View>

            <Text style={styles.section}>Allergens</Text>
            <Text style={styles.body}>{result.allergens.length ? result.allergens.join(', ') : 'No allergens listed'}</Text>

            <Text style={styles.section}>Additives</Text>
            <Text style={styles.body}>{result.additives.length ? result.additives.join(', ') : 'No additives listed'}</Text>

            <Text style={styles.section}>Ingredients</Text>
            <Text style={styles.body}>{result.ingredientsText}</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAF9', padding: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: '700', color: '#133A1B', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#4D5B50', marginBottom: 10 },
  body: { fontSize: 14, color: '#29322C', marginBottom: 6 },
  error: { color: '#B00020', marginBottom: 8 },
  cameraWrap: { height: 240, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#D7E4D8' },
  camera: { flex: 1 },
  results: { marginTop: 10 },
  card: { backgroundColor: '#FFF', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#E3EAE4' },
  productName: { fontSize: 20, fontWeight: '700', marginBottom: 8, color: '#1B1F1D' },
  healthBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, marginVertical: 10 },
  badgeText: { color: '#FFF', fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  label: { fontSize: 15, color: '#2D392F', fontWeight: '600' },
  scorePill: { color: '#FFF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden', fontWeight: '700' },
  section: { marginTop: 8, marginBottom: 4, fontSize: 15, fontWeight: '700', color: '#233327' },
  button: { backgroundColor: '#1B8A3B', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, marginTop: 12 },
  buttonText: { color: '#fff', fontWeight: '700' },
});
