// app/index.js (ou qualquer tela sua)
import { InvalidQRCodeModal } from '@/src/components/modals';
import { rootColors, rootStyles, rootTexts } from '@/src/styles/styles';
import { isValidQRCode } from 'Utils/validators/qrValidator';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from '@react-navigation/native';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

export default function QRScannerScreen() {
  // 1. Crie um valor compartilhado para a animação
  const opacity = useSharedValue(0);
  const qrCodeLock = useRef(false);
  const [hasPermission, setHasPermission] = useCameraPermissions();
  const isFocused = useIsFocused();
  const [modalInvalidQRCode, setModalInvalidQRCode] = useState(false);

  // 2. Crie o estilo animado
  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  // 3. Use o useFocusEffect
  useFocusEffect(
    useCallback(() => {
      // O que fazer quando a tela GANHA foco
      opacity.value = withTiming(1, { duration: 500 });

      return () => {
        // Opcional: O que fazer quando a tela PERDE foco
        // Útil se você quiser reverter a animação
        opacity.value = withTiming(0, { duration: 200 });
      };
    }, [])
  );

  useEffect(() => {
    const requestPermission = async () => {
      setHasPermission();
    };
    requestPermission();
  }, [setHasPermission]);

  function handleQRCodeScanned(data: string) {
    console.log(data);
    if (!isValidQRCode(data)) {
      console.log('QR Code inválido');
      setModalInvalidQRCode(true)
    } else {
      console.log('QR Code válido');
      router.push({ pathname: '/qrDescription', params: { QRCode: data } });
    }
  }

  return (
    <Animated.View style={[rootStyles.container, animatedStyle]}>
      {/* A câmera só abre depois da permissão e enquanto a aba está aberta: no navegador, abrir
          antes da resposta deixava a tela cinza, e as abas continuam montadas ao trocar de tela. */}
      {hasPermission?.granted && isFocused ? (
      <CameraView
        style={styles.cameraContainer}
        facing='back'
        // na web o leitor só liga com o tipo informado (no nativo o padrão já lê QR)
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={({ data }) => {
          if (data && !qrCodeLock.current) {
            qrCodeLock.current = true
            setTimeout(() => handleQRCodeScanned(data), 500)
          }
        }} />
      ) : (
        <View style={[styles.cameraContainer, styles.permissionContainer]}>
          {hasPermission && !hasPermission.granted && (
            <>
              <Text style={[rootTexts.text, styles.permissionText]}>
                {hasPermission.canAskAgain
                  ? 'Permita o acesso à câmera para ler o QR Code dos pontos turísticos.'
                  : 'O acesso à câmera foi bloqueado. Libere nas configurações do navegador ou do aparelho.'}
              </Text>
              {hasPermission.canAskAgain && (
                <Pressable style={styles.permissionButton} onPress={() => setHasPermission()}>
                  <Text style={styles.permissionButtonText}>Permitir câmera</Text>
                </Pressable>
              )}
            </>
          )}
        </View>
      )}
      <View style={styles.disfocusOverlay} pointerEvents='none'>
        <View style={styles.focusArea} />
      </View>
      {/* Na versão web (ex.: computador sem câmera), atalho para ver um ponto como se o QR tivesse sido lido */}
      {Platform.OS === 'web' && (
        <Pressable style={styles.demoButton} onPress={() => handleQRCodeScanned('QR001')}>
          <Text style={styles.demoButtonText}>Sem câmera? Ver a Igreja Matriz</Text>
        </Pressable>
      )}
      <InvalidQRCodeModal visible={modalInvalidQRCode} onClose={() => {
        setModalInvalidQRCode(false)
        qrCodeLock.current = false
      }} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cameraContainer: {
    flex: 1,
  },
  permissionContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
    zIndex: 1,
  },
  permissionText: {
    textAlign: 'center',
    color: rootColors.branco,
  },
  permissionButton: {
    backgroundColor: rootColors.vinho,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  demoButton: {
    position: 'absolute',
    bottom: 130,
    alignSelf: 'center',
    backgroundColor: rootColors.branco,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
    zIndex: 2,
  },
  demoButtonText: {
    color: rootColors.marrom,
    fontWeight: '600',
  },
  permissionButtonText: {
    color: rootColors.branco,
    fontWeight: '600',
  },
  disfocusOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  focusArea: {
    width: 250,
    height: 250,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderRadius: 25,
  }
})