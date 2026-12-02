import { useRef } from "react";
import {
    Animated,
    Dimensions,
    ImageBackground,
    ScrollView,
    StyleSheet
} from "react-native";

type DotsProps = {
    images: Array<{
        title: string,
        color: string,
    }>;
}

type CarrosselImagesProps = {
    images: any[];
    width: number;
    height: number;
    heightPercentage?: boolean;
}

// Hooks não podem ser chamados fora de componente (e useAnimatedValue não existe no
// react-native-web): as medidas vêm do Dimensions e o valor animado é criado no componente.
const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
var scrollX = new Animated.Value(0);

export function CarrosselImages({ images, width, height, heightPercentage = false }: CarrosselImagesProps) {
    const scrollRef = useRef(new Animated.Value(0));
    scrollX = scrollRef.current;
    console.log('Carregando carrossel');
    
    if (heightPercentage) {
        height = windowHeight * (height / 100);
    }
    return (
        <ScrollView
            style={{ width: width, height: height }}
            horizontal={true}
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={Animated.event([
                {
                    nativeEvent: {
                        contentOffset: {
                            x: scrollX,
                        },
                    },
                },
            ])}
            scrollEventThrottle={1}>
            {images.map((source, index) => {
                console.log(source);
                return (
                    <ImageBackground
                        source={typeof source === 'string' ? { uri: source } : source}
                        style={{ width: width, height: height }}
                        key={index}>
                    </ImageBackground>
                )
            })}
        </ScrollView>
    )
};

export function NavigationDots({ images }: DotsProps) {
    const dots = images.map((image, imageIndex) => {
        const flex = scrollX.interpolate({
            inputRange: [
                windowWidth * (imageIndex - 1),
                windowWidth * imageIndex,
                windowWidth * (imageIndex + 1),
            ],
            outputRange: [1, 3, 1],
            extrapolate: 'clamp',
        });
        const opacity = scrollX.interpolate({
            inputRange: [
                windowWidth * (imageIndex - 1),
                windowWidth * imageIndex,
                windowWidth * (imageIndex + 1),],
            outputRange: [0.5, 1, 0.5],
            extrapolate: 'clamp',
        });
        return (
            <Animated.View
                key={imageIndex}
                style={[styles.normalDot, { flex, opacity }]}
            />
        );
    })

    return (dots)
}

const styles = StyleSheet.create({
    normalDot: {
        flex: 1,
        height: 3,
        borderRadius: 4,
        backgroundColor: '#f5f5f5ff',
        marginHorizontal: 4,
    },
})