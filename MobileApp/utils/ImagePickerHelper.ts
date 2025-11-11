import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export const launchImagePicker = async (): Promise<string | undefined> => {
    try {
        await checkMediaPermissions();

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        console.log('Image picker result:', result);

        if (!result.canceled && result.assets && result.assets[0]) {
            console.log('Selected image:', result.assets[0].uri);
            return result.assets[0].uri;
        } else {
            console.log('No image selected or invalid result');
            return undefined;
        }
    } catch (error) {
        console.error('Error in image picker:', error);
        throw error;
    }
};

const checkMediaPermissions = async (): Promise<void> => {
    if (Platform.OS !== 'web') {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permissionResult.granted) {
            return Promise.reject('We need permission to access your photos');
        }
    }

    return Promise.resolve();
};
