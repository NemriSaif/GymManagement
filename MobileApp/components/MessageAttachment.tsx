import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Alert, Linking, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

// Helper to convert relative URLs to absolute URLs and fix IP mismatches
const getAbsoluteUrl = (url: string): string => {
  if (!url) return '';
  
  const isWeb = Platform.OS === 'web';
  const currentBaseUrl = isWeb 
    ? 'http://localhost:3001' 
    : 'http://192.168.1.184:3001';
  
  // If already absolute URL with http/https
  if (url.startsWith('http://') || url.startsWith('https://')) {
    // Replace any IP address with the current one to handle backend IP changes
    // This regex matches: http://192.168.x.x:3001 or http://localhost:3001
    const urlWithCorrectIp = url.replace(
      /http:\/\/(192\.168\.\d+\.\d+|localhost):3001/,
      currentBaseUrl
    );
    console.log('Fixed URL from', url, 'to', urlWithCorrectIp);
    return urlWithCorrectIp;
  }
  
  // If relative URL, prepend base URL
  const cleanUrl = url.startsWith('/') ? url : `/${url}`;
  return `${currentBaseUrl}${cleanUrl}`;
};

interface MessageAttachmentProps {
  attachment: {
    filename: string;
    fileUrl: string;
    fileSize: number;
    mimeType: string;
  };
  isOwner: boolean;
  onPress?: () => void;
}

const MessageAttachment: React.FC<MessageAttachmentProps> = ({
  attachment,
  isOwner,
  onPress
}) => {
  const { colors } = useTheme();
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);

  const { filename, fileUrl, fileSize, mimeType } = attachment;

  // Convert to absolute URL if needed
  const absoluteFileUrl = getAbsoluteUrl(fileUrl);
  
  console.log('MessageAttachment - Original URL:', fileUrl);
  console.log('MessageAttachment - Absolute URL:', absoluteFileUrl);

  // Determine if it's an image that should be displayed as preview
  const isImage = mimeType?.startsWith('image/') ||
    /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(filename || '') ||
    /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(fileUrl || '');

  // Get actual image dimensions
  useEffect(() => {
    if (isImage && absoluteFileUrl) {
      Image.getSize(
        absoluteFileUrl,
        (width, height) => {
          const maxWidth = 280;
          const maxHeight = 400;
          
          // Calculate aspect ratio
          const aspectRatio = width / height;
          
          let finalWidth = width;
          let finalHeight = height;
          
          // Scale down if too wide
          if (finalWidth > maxWidth) {
            finalWidth = maxWidth;
            finalHeight = maxWidth / aspectRatio;
          }
          
          // Scale down if too tall
          if (finalHeight > maxHeight) {
            finalHeight = maxHeight;
            finalWidth = maxHeight * aspectRatio;
          }
          
          // Ensure minimum size
          if (finalHeight < 150) {
            finalHeight = 150;
            finalWidth = 150 * aspectRatio;
          }
          
          setImageDimensions({ width: finalWidth, height: finalHeight });
        },
        (error) => {
          console.error('Error getting image size:', error);
          // Fallback to default square
          setImageDimensions({ width: 280, height: 280 });
        }
      );
    }
  }, [isImage, absoluteFileUrl]);

  // Determine if it's a document that should show preview/download
  const isDocument = mimeType === 'application/pdf' ||
    /\.(pdf)$/i.test(filename || '') ||
    /\.(pdf)$/i.test(fileUrl || '') ||
    (mimeType && (
      mimeType === 'application/msword' ||
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ));

  const handlePress = async () => {
    if (onPress) {
      onPress();
    } else if (isDocument) {
      // Try to open/download document
      try {
        // Check if file URL is valid
        if (!absoluteFileUrl) {
          Alert.alert('Error', 'File URL is missing');
          return;
        }

        // Try to open with device's default app
        const canOpen = await Linking.canOpenURL(absoluteFileUrl);
        if (canOpen) {
          await Linking.openURL(absoluteFileUrl);
        } else {
          // If can't open directly, download and share
          Alert.alert(
            'Download File',
            `Download ${filename}?`,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Download',
                onPress: async () => {
                  try {
                    // Create a file path in the cache directory
                    const fileUri = `${FileSystem.cacheDirectory}${filename}`;
                    
                    // Download the file
                    const downloadResult = await FileSystem.downloadAsync(absoluteFileUrl, fileUri);
                    
                    if (downloadResult.status === 200) {
                      // Check if sharing is available
                      const isAvailable = await Sharing.isAvailableAsync();
                      if (isAvailable) {
                        await Sharing.shareAsync(downloadResult.uri);
                      } else {
                        Alert.alert('Success', 'File downloaded to app cache');
                      }
                    } else {
                      Alert.alert('Error', 'Failed to download file');
                    }
                  } catch (error) {
                    console.error('Download error:', error);
                    Alert.alert('Error', 'Failed to download file');
                  }
                }
              }
            ]
          );
        }
      } catch (error) {
        console.error('Error opening file:', error);
        Alert.alert('Error', 'Could not open file');
      }
    }
  };

  if (isImage) {
    return (
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.8}
        style={[styles.imageContainer, imageDimensions && { width: imageDimensions.width }]}
      >
        <Image
          source={{ uri: absoluteFileUrl }}
          style={[
            styles.attachmentImage,
            imageDimensions && { width: imageDimensions.width, height: imageDimensions.height }
          ]}
          resizeMode="cover"
          onError={(error) => {
            console.error('Image load error:', error.nativeEvent.error);
            console.error('Failed to load image from URL:', absoluteFileUrl);
          }}
        />
      </TouchableOpacity>
    );
  }

  if (isDocument) {
    return (
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.7}
        style={[styles.documentContainer, { 
          backgroundColor: isOwner ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.05)' 
        }]}
      >
        <View style={styles.documentIcon}>
          <Ionicons
            name={mimeType === 'application/pdf' ? 'document-text' : 'document'}
            size={40}
            color={isOwner ? '#fff' : colors.primary}
          />
        </View>
        <View style={styles.documentInfo}>
          <Text 
            style={[styles.documentName, { color: isOwner ? '#fff' : colors.text }]}
            numberOfLines={2}
          >
            {filename || 'Document'}
          </Text>
          {fileSize > 0 && (
            <Text style={[styles.documentSize, { color: isOwner ? 'rgba(255,255,255,0.7)' : '#666' }]}>
              {(fileSize / 1024).toFixed(1)} KB
            </Text>
          )}
          <Text style={[styles.documentAction, { color: isOwner ? 'rgba(255,255,255,0.9)' : colors.primary }]}>
            Tap to open
          </Text>
        </View>
        <Ionicons
          name="open-outline"
          size={28}
          color={isOwner ? '#fff' : colors.primary}
        />
      </TouchableOpacity>
    );
  }

  // For other file types, return null (they should be displayed inside the bubble)
  return null;
};

const styles = StyleSheet.create({
  imageContainer: {
    marginBottom: 8,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  attachmentImage: {
    borderRadius: 12,
  },
  documentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 12,
    marginVertical: 4,
    minWidth: 250,
    maxWidth: 280,
  },
  documentIcon: {
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  documentSize: {
    fontSize: 12,
    marginBottom: 4,
  },
  documentAction: {
    fontSize: 12,
    fontWeight: '500',
    fontStyle: 'italic',
  },
});

export default MessageAttachment;

