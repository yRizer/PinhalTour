import { Ionicons } from '@expo/vector-icons';
import { SheetUp } from 'Components/bottomSheets';
import { CarrosselImages, NavigationDots } from 'Components/carrossel';
import { DefaultHeader } from 'Components/header';
import * as NavigationBar from 'expo-navigation-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { rootColors } from '../styles/styles';
import { CONTENT_DATA } from './data/qrDescription';



const IGREJA_IMAGES = [
    require('../../assets/images/imagesMapMarker/IgrejaMatriz.jpg'),
    require('../../assets/images/imagesMapMarker/PracaIndependencia.jpg'),
    require('../../assets/images/imagesMapMarker/PalacioCafe.jpg'),
];

export default function QRDescriptionScreen() {
    const { QRCode } = useLocalSearchParams();
    // const { data: response, loading, error } = useQRData(QRCode);
    const { width: windowWidth } = useWindowDimensions();
    // Fotos locais do ponto turístico. Antes vinham fotos aleatórias da API do Unsplash: dependia
    // de internet, de uma chave exposta no código e mostrava igrejas de outros lugares.
    const images = IGREJA_IMAGES;

    NavigationBar.setVisibilityAsync('hidden')

    let colection: any = null;

    // if (response?.status === 'success' && response.data) {
    //     [colection] = response.data;
    // }

    const renderFloatingButton = () => (
        <TouchableOpacity
            style={styles.floatingButton}
            onPress={handleNewScan}
            activeOpacity={0.8}
        >
            <Ionicons name="qr-code" size={28} color="#FFFFFF" />
        </TouchableOpacity>
    );

    const handleNewScan = () => {
        router.dismissTo('/screens/qr code');
    };

    return (
        <View style={{ flex: 1 }}>
            <DefaultHeader title={'Igreja'} backTo={()=>{router.dismissTo('/screens/qr code')}}/>
            <SafeAreaProvider>
                <SafeAreaView style={[styles.container]} edges={['top']}>
                    <GestureHandlerRootView style={{ flex: 1 }}>
                        {/* {loading && renderLoading()} */}

                        {/* {error && renderError()} */}

                        {/* {response?.status === 'error' && !loading && renderInvalidQRCode()} */}

                        {/* {colection && !loading && (
                            <>
                                <View style={{ position: "relative", backgroundColor: '#FFFFFF', flex: 1 }}>
                                    <View style={{ position: "relative" }}>
                                        <CarrosselImages images={colection.images} width={windowWidth} height={60} heightPercentage={true} />
                                        <View style={styles.navigationDotsContainer}>
                                            <NavigationDots images={colection.images} />
                                        </View>
                                    </View>

                                    <SheetUp
                                        SheetOverDrag={10}
                                        SetPosY={58}
                                        Percentage={true}
                                        Close={false}
                                        description={colection.descricao}
                                        floatingButton={renderFloatingButton()}
                                    />
                                </View>
                            </>
                        )} */}
                        {images && (
                            <View style={{ position: "relative", backgroundColor: '#FFFFFF', flex: 1 }}>
                                <View style={{ position: "relative" }}>
                                    <CarrosselImages images={images} width={windowWidth} height={60} heightPercentage={true} />
                                    <View style={styles.navigationDotsContainer}>
                                        <NavigationDots images={images} />
                                    </View>
                                </View>
                                <SheetUp
                                    SheetOverDrag={10}
                                    SetPosY={58}
                                    Percentage={true}
                                    Close={false}
                                    // description={'teste'}
                                    floatingButton={renderFloatingButton()}
                                    content={CONTENT_DATA}
                                />
                            </View>
                        )}
                    </GestureHandlerRootView>
                </SafeAreaView>
            </SafeAreaProvider>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: rootColors.branco,
    },
    navigationDotsContainer: {
        bottom: 35,
        padding: 3,
        width: '25%',
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        position: "absolute",
        backgroundColor: "rgba(0, 0, 0, 0.28)",
        alignSelf: "center",
        borderRadius: 10,
    },
    floatingButton: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#7B1E3A',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 8,
        shadowColor: '#7B1E3A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
})