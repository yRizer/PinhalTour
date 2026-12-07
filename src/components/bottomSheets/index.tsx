import { RightIconButton } from "@/src/components/buttons";
import { rootColors, rootTexts } from "@/src/styles/styles";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect } from "react";
import { Dimensions, Image, Linking, Platform, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector, ScrollView } from "react-native-gesture-handler";
import Animated, { SlideInDown, SlideOutDown, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { styles } from "./styles";

const DIMENSIONS = Dimensions.get('window');

type SheetProps = {
    SheetHeight?: number;
    Percentage?: boolean;
    SheetOverDrag?: number;
    onClose?: () => void;
    Close?: boolean;
    description?: string;
    SetPosY?: number;
    Expand?: boolean;
    floatingButton?: React.ReactNode;
    toClose?: boolean;
    mapsData?: {
        titulo: string,
        endereco: string,
        latitude: number,
        longitude: number,
        image: string,
        distancia: number,
        estrelas: number,
        descricao: string,
        avaliacoes: {
            nome: string,
            avaliacao: number,
            comentario: string,
            data: string,
        }[],
    };
    content?: any;
}

export function SheetDown(
    {
        SheetHeight = 100,
        Percentage = false,
        SheetOverDrag = 30,
        onClose = () => { },
        Close = true,
        description

    }: SheetProps) {

    if (Percentage === true) {
        SheetHeight = DIMENSIONS.height * (SheetHeight / 100);
    }

    const offset = useSharedValue(0);

    function close() {
        onClose()
    }

    const pan = Gesture.Pan().onChange(function (event) {
        const offsetDelta = event.changeY + offset.value;

        const clamp = Math.max(-SheetOverDrag, offsetDelta)

        offset.value = offsetDelta > 0 ? offsetDelta : withSpring(clamp)
    })
        .onFinalize(function () {
            if (Close) {
                if (offset.value < SheetHeight / 3) {
                    offset.value = withSpring(0);
                } else {
                    offset.value = withTiming(SheetHeight, {}, function () {
                        // runOnJS(close)();
                    });
                }

            } else {
                offset.value = withSpring(0);
            }
        })

    const translateY = useAnimatedStyle(() => ({
        transform: [{ translateY: offset.value }],
    }))

    return (
        <GestureDetector gesture={pan}>
            <Animated.View
                style={[styles.container, { height: SheetHeight }, translateY]}
                entering={SlideInDown.springify().damping(15)}
                exiting={SlideOutDown}>

                <MaterialCommunityIcons name="minus"
                    size={24}
                    color="#000"
                    style={styles.dragIcon} />

                <Text style={styles.textDescription}>{description}</Text>
            </Animated.View>
        </GestureDetector>
    );
}

export function SheetUp(
    {
        SetPosY = 300,
        Percentage = false,
        SheetOverDrag = 10,
        onClose = () => { },
        Expand = true,
        description,
        floatingButton,
        mapsData = undefined,
        toClose = false,
        content = undefined,

    }: SheetProps
) {
    
    var SafeAreaInsets = useSafeAreaInsets();

    if (Percentage === true) {
        SetPosY = DIMENSIONS.height * (SetPosY / 100);
    }
    
    // A ficha fica presa no rodapé e cresce ao expandir (antes tinha altura fixa e subia por
    // translateY: expandida, sobrava um vão embaixo com o fundo aparecendo). A altura é calculada
    // pelo espaço da tela que a contém, medido abaixo.
    const parentHeight = useSharedValue(DIMENSIONS.height);

    // Na web o SlideInDown vira uma animação CSS que sobrescreve o translateY do sheet: ele subia
    // até o topo e depois pulava para a posição certa ("piscava"). Lá a entrada é feita pelo offset.
    const isWeb = Platform.OS === 'web';
    const offset = useSharedValue(isWeb ? DIMENSIONS.height : 0);

    useEffect(() => {
        if (isWeb) {
            offset.value = withSpring(0, { damping: 18, stiffness: 120 });
        }
    }, []);

    const pan = Gesture.Pan()
        .onChange(function (event) {
            const offsetDelta = event.changeY + offset.value;
            const clamp = Math.min(SheetOverDrag, Math.max(-SheetOverDrag, offsetDelta))

            if (offsetDelta < -SetPosY + 100) {
                offset.value = offsetDelta > -SetPosY + 100 ? offsetDelta : withSpring(-SetPosY + 100 + clamp);
            } else {
                offset.value = offsetDelta < 0 ? offsetDelta : withSpring(clamp)
            }

        })
        .onFinalize(function (event) {
            if (event.velocityY > 2000) {
                offset.value = withSpring(0, { damping: 5, stiffness: 30, mass: 0.5 });
            } else if ((-offset.value > DIMENSIONS.height / 3 || event.velocityY < -2000) && Expand) {
                offset.value = withSpring(-SetPosY + 100, { damping: 5, stiffness: 25, mass: 0.5 });
            } else if (offset.value > 0.5 && toClose) {
                scheduleOnRN(onClose);
                console.log('Fechando');
                
            } else {
                offset.value = withSpring(0, { damping: 5, stiffness: 30, mass: 0.5 });
            }
        })

    const native = Gesture.Native();
    const composed = Gesture.Simultaneous(pan, native);

    // botão flutuante acompanha o topo da ficha
    const translateY = useAnimatedStyle(() => ({
        transform: [{ translateY: SetPosY + offset.value }],
    }))

    const sheetHeight = useAnimatedStyle(() => ({
        height: Math.max(0, parentHeight.value - SetPosY - offset.value),
    }))

    const openMap = async () => {

        const url = `https://www.google.com/maps?q=${mapsData?.longitude},${mapsData?.latitude}z=14`;

        try {
            const supported = await Linking.canOpenURL(url);

            if (supported) {
                await Linking.openURL(url);
            } else {
                console.log('Não foi possível abrir o mapa. Certifique-se de que o Google Maps está instalado no dispositivo.');
            }
        } catch (error) {
            console.log('Ocorreu um erro ao tentar abrir o mapa.');
        }
    };

    async function navigateTo() {
        console.log('Navegando para:', mapsData?.latitude, mapsData?.longitude);
    }

    function marcarNoCalendario() {
        console.log('Marcar no calendário');
    }

    function assembleContent(content: any) {
        const validContentTypes = ['text', 'image', 'title', 'subtitle'];
        const contentComponents = content.map((item: any, index: number) => {
            if (validContentTypes.includes(item.type)) {
                switch (item.type) {
                    case 'text':
                        return (
                            <Text key={index} style={rootTexts.text}>{item.value}</Text>
                        );
                    case 'image':
                        return (
                            <Image key={index} source={{ uri: item.value }} style={{ width: '100%', height: 200, borderRadius: 15 }} />
                        );
                    case 'title':
                        return (
                            <Text key={index} style={[rootTexts.title, { marginBottom: 10 }]}>{item.value}</Text>
                        );
                    case 'subtitle':
                        return (
                            <Text key={index} style={rootTexts.subtitle}>{item.value}</Text>
                        );
                    default:
                        return null;
                }
            } else {
                console.warn(`Tipo de conteúdo inválido: ${item.type}`);
                return null;
            }
        })

        return (<ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
            {contentComponents}
        </ScrollView>
        );
    }

    function selectedMapsData({ mapsData = undefined }: SheetProps) {

        function commentComponent({ index, avaliacao }: { index: number, avaliacao: { nome: string, avaliacao: number, comentario: string, data: string } }) {
            return (
                <View key={index} style={styles.comentaryContainer} >
                    <View style={{ flexDirection: 'row', gap: 20 }}>
                        <View style={{ height: '100%' }}>
                            <Image source={{ uri: 'https://placehold.co/400/png' }} style={{ width: 60, height: 60, borderRadius: 50 }} />
                        </View>
                        <View style={{ flex: 1, height: '100%', gap: 10 }}>
                            <View style={{ justifyContent: 'space-between', flexDirection: 'row' }}>
                                <Text style={rootTexts.subtitle}>{avaliacao.nome}</Text>
                                <View>
                                    <View style={{ flexDirection: 'row' }}>
                                        {Array.from({ length: avaliacao.avaliacao }).map((_, i) => (
                                            <MaterialCommunityIcons key={i} name="star" size={12} color={rootColors.amarelo} />
                                        ))}

                                        {Array.from({ length: 5 - Math.floor(avaliacao.avaliacao) }).map((_, i) => (
                                            <MaterialCommunityIcons key={i} name="star-outline" size={12} color={rootColors.amarelo} />
                                        ))}
                                    </View>
                                    <Text style={[rootTexts.auxiliary, { opacity: 0.7 }]}>{avaliacao.data}</Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    <Text style={rootTexts.text}>{avaliacao.comentario}</Text>
                </View>
            )
        }

        return (
            mapsData &&
            <ScrollView style={styles.placeDescriptionContainer} showsVerticalScrollIndicator={false}>
                <View style={{ gap: 10 }}>
                    <Text style={rootTexts.title}>{mapsData.titulo}</Text>
                    <View style={styles.placeHeaderContainer}>
                        <Image source={{ uri: mapsData.image }} style={styles.placeHeaderImage}></Image>
                        <View style={styles.placeHeaderInfoContainer}>
                            <View style={{ flexDirection: 'row' }}>

                                {Array.from({ length: mapsData.estrelas }).map((_, i) => (
                                    <MaterialCommunityIcons key={i} name="star" size={20} color={rootColors.amarelo} />
                                ))}

                                {Array.from({ length: 5 - Math.floor(mapsData.estrelas) }).map((_, i) => (
                                    <MaterialCommunityIcons key={i} name="star-outline" size={20} color={rootColors.amarelo} />
                                ))}

                            </View>
                            <Text style={[rootTexts.auxiliary, { opacity: 0.5 }]}>({mapsData.estrelas})</Text>
                        </View>
                    </View>
                </View>
                <View style={{ gap: 10 }}>
                    <Text style={[rootTexts.text, { opacity: 0.7 }]}>{mapsData.endereco}</Text>
                    <View style={styles.placeFooterContainer}>
                        <View style={styles.placeOptionsContainer}>
                            <RightIconButton text="Google Maps"
                                width={'auto'}
                                backgroundColor={rootColors.branco}
                                textColor={rootColors.marrom}
                                outLine={{ borderWidth: 1, borderColor: rootColors.marrom }}
                                rightIcon="google-maps"
                                paddingHorizontal={10}
                                paddingVertical={5}
                                iconSize={24}
                                onPress={openMap}
                            />
                            <RightIconButton text="Marcar Rota"
                                width={'auto'}
                                backgroundColor={rootColors.branco}
                                textColor={rootColors.marrom}
                                outLine={{ borderWidth: 1, borderColor: rootColors.marrom }}
                                rightIcon="navigate"
                                paddingHorizontal={10}
                                paddingVertical={5}
                                iconSize={24}
                                onPress={navigateTo}
                            />
                            <RightIconButton text="Marcar no Calendário"
                                width={'auto'}
                                backgroundColor={rootColors.branco}
                                textColor={rootColors.marrom}
                                outLine={{ borderWidth: 1, borderColor: rootColors.marrom }}
                                rightIcon="calendar-clear"
                                paddingHorizontal={10}
                                paddingVertical={5}
                                iconSize={24}
                                onPress={marcarNoCalendario}
                            />
                        </View>
                    </View>
                    <View style={{ gap: 10 }}>
                        <Text style={rootTexts.subtitle}>Avaliações</Text>
                        <View style={[styles.placeAvaliationsContainer]}
                        >
                            {mapsData.avaliacoes.map((avaliacao, index) => (
                                commentComponent({ index, avaliacao })
                            ))}
                        </View>
                    </View>
                </View>
            </ScrollView>
        )
    }
    
    const sheet = (
        <Animated.View
            style={[styles.container, { top: 'auto', bottom: 0 }, sheetHeight]}
            entering={isWeb ? undefined : SlideInDown.springify(100).damping(5)}
            exiting={isWeb ? undefined : SlideOutDown}>
            {isWeb ? (
                // No navegador o arraste fica só na alça: com o toque na ficha inteira, o navegador
                // assumia o gesto (rolagem), cancelava o arraste e a ficha travava e fechava sozinha.
                <GestureDetector gesture={pan}>
                    <View style={[styles.dragArea, { touchAction: 'none', cursor: 'grab' } as any]}>
                        <View style={[styles.dragIcon, { marginTop: 0, marginBottom: 0 }]} />
                    </View>
                </GestureDetector>
            ) : (
                <View style={styles.dragIcon} />
            )}
            {description && (<Text style={styles.textDescription}>{description}</Text>)}
            {mapsData &&
                selectedMapsData({ mapsData })
            }
            {content &&
                assembleContent(content)
            }
        </Animated.View>
    );

    return (
        <>
            {floatingButton && (
                <Animated.View style={[styles.floatingButtonContainer, translateY]}>
                    {floatingButton}
                </Animated.View>
            )}
            <View style={StyleSheet.absoluteFill} pointerEvents="none"
                onLayout={(e) => { parentHeight.value = e.nativeEvent.layout.height }} />
            {isWeb ? sheet : <GestureDetector gesture={composed}>{sheet}</GestureDetector>}
        </>
    );
}