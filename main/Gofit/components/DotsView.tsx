import { View, ViewStyle } from 'react-native';
import React, { FC } from 'react';
import { COLORS } from '../constants';

interface DotsViewProps {
    progress: number;
    dotSize?: number;
    dotSpacing?: number;
    dotColor?: string;
    activeDotColor?: string;
    numDots?: number;
}

const DotsView: FC<DotsViewProps> = ({
    progress,
    dotSize = 10,
    dotSpacing = 5,
    dotColor = 'gray',
    activeDotColor = COLORS.primary,
    numDots = 3,
}) => {
    const dots = [];

    for (let i = 0; i < numDots; i++) {
        const isActive = progress >= i / (numDots - 1);
        const dotStyle: ViewStyle = {
            borderWidth: 1,
            borderColor: 'transparent',
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            marginHorizontal: dotSpacing / 2,
            backgroundColor: isActive ? activeDotColor : dotColor,
        };

        dots.push(<View key={i} style={dotStyle} />);
    }

    return (
        <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
            {dots}
        </View>
    );
};

export default DotsView;
