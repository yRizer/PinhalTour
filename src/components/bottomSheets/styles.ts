import { rootColors } from '@/src/styles/styles';
import { Dimensions, StyleSheet } from 'react-native';

const DIMENSIONS = Dimensions.get('window');

export const styles = StyleSheet.create({
    container: {
        width: DIMENSIONS.width,
        backgroundColor: rootColors.branco,
        position: 'absolute',
        top: 0,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 3.84,
        elevation: 10,
    },
    dragArea: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    dragIcon: {
        alignSelf: 'center',
        marginTop: 16,
        marginBottom: 16,
        width: 124,
        height: 8,
        borderRadius: 4,
        backgroundColor: rootColors.verde,
    },
    textDescription: {
        marginBlock: 16,
        marginInline: 35,
        fontSize: 20,
        color: '#333',
        // alignSelf: 'center',
    },
    floatingButtonContainer: {
        position: 'absolute',
        top: -80, // Posiciona o botão 80px acima do topo do sheet
        right: 20,
        zIndex: 1001,
    },
    placeDescriptionContainer: {
        flex: 1,
        padding: 16,
        gap: 20,
        marginBottom: 125,
    },
    placeHeaderContainer: {
        flexDirection: 'row',
        width: '100%',
    },
    placeHeaderImage: {
        width: 200,
        height: 200,
        resizeMode: 'cover',
        borderRadius: 16,
    },
    placeHeaderInfoContainer: {
        width: '100%',
        marginLeft: 16,
    },
    placeFooterContainer: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 30
    },
    placeOptionsContainer: {
        flexDirection: 'row',
        gap: 15,
        flexWrap: 'wrap',
    },
    placeAvaliationsContainer: {
        gap: 20,
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        position: 'relative',
        paddingBottom: 125,
        paddingHorizontal: 16,
    },
    comentaryContainer: {
        gap: 20,
        padding: 10,
        width: '100%',
        borderRadius: 24,
        paddingHorizontal: 24,
        paddingVertical: 24,
        position: 'relative',
        justifyContent: 'space-between',
        backgroundColor: rootColors.background,
    },
    contentContainer: {
        paddingHorizontal: 16,
        gap: 15,
        marginTop: 30,
    }
});