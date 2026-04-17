import * as ImagePicker from "expo-image-picker";
import { Camera, ImageIcon, Upload, X } from "lucide-react-native";
import { useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import DraggableFlatList, {
  RenderItemParams,
} from "react-native-draggable-flatlist";
import Toast from "react-native-toast-message";
import { ListingFormData, UploadedImage } from "../../../types/listing";
import { Button } from "../../ui/button";

interface PhotosStepProps {
  data: ListingFormData;
  onUpdate: (updates: Partial<ListingFormData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

const MAX_IMAGES = 7;

export function PhotosStep({
  data,
  onUpdate,
  onNext,
  onPrev,
}: PhotosStepProps) {
  const [uploading, setUploading] = useState(false);

  const requestPermissions = async () => {
    const { status: cameraStatus } =
      await ImagePicker.requestCameraPermissionsAsync();
    const { status: libraryStatus } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (cameraStatus !== "granted" || libraryStatus !== "granted") {
      Alert.alert(
        "Permissions Required",
        "Camera and photo library permissions are required to upload images.",
        [{ text: "OK" }],
      );
      return false;
    }
    return true;
  };

  const pickImage = async (fromCamera: boolean = false) => {
    if (data.images.length >= MAX_IMAGES) {
      Toast.show({
        type: "error",
        text1: "Maximum images reached",
        text2: `You can upload up to ${MAX_IMAGES} images.`,
      });
      return;
    }

    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const availableSlots = MAX_IMAGES - data.images.length;
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsMultipleSelection: !fromCamera,
      selectionLimit: !fromCamera ? availableSlots : undefined,
      allowsEditing: fromCamera,
      aspect: fromCamera ? [4, 3] : undefined,
    };

    let result;
    if (fromCamera) {
      result = await ImagePicker.launchCameraAsync(options);
    } else {
      result = await ImagePicker.launchImageLibraryAsync(options);
    }

    if (!result.canceled && result.assets?.length) {
      const selectedAssets = result.assets.slice(0, availableSlots);
      const newImages: UploadedImage[] = selectedAssets.map((asset, index) => ({
        id: `${Date.now()}-${index}`,
        uri: asset.uri,
        uploading: true,
      }));

      const updatedImages = [...data.images, ...newImages];
      onUpdate({ images: updatedImages });

      await Promise.all(
        newImages.map((image) => uploadImage(image, updatedImages)),
      );
    }
  };

  const uploadImage = async (
    image: UploadedImage,
    currentImages: UploadedImage[],
  ) => {
    try {
      setUploading(true);

      // Simulate upload delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // In real app, upload to Cloudflare R2
      // const formData = new FormData();
      // formData.append('file', {
      //   uri: image.uri,
      //   type: 'image/jpeg',
      //   name: 'image.jpg',
      // });

      // const response = await fetch('/api/upload', {
      //   method: 'POST',
      //   body: formData,
      // });

      // const result = await response.json();

      // Simulate success
      const uploadedImage = {
        ...image,
        url: `https://example.com/uploaded-${image.id}.jpg`, // In real app: result.url
        uploading: false,
      };

      const updatedImages = currentImages.map((img) =>
        img.id === image.id ? uploadedImage : img,
      );
      onUpdate({ images: updatedImages });

      Toast.show({
        type: "success",
        text1: "Image uploaded",
        text2: "Image uploaded successfully!",
      });
    } catch (error) {
      const errorImage = {
        ...image,
        uploading: false,
        error: "Upload failed. Tap to retry.",
      };

      const updatedImages = currentImages.map((img) =>
        img.id === image.id ? errorImage : img,
      );
      onUpdate({ images: updatedImages });

      Toast.show({
        type: "error",
        text1: "Upload failed",
        text2: "Please try again.",
      });
    } finally {
      setUploading(false);
    }
  };

  const retryUpload = (image: UploadedImage) => {
    const retryImage = { ...image, uploading: true, error: undefined };
    const updatedImages = data.images.map((img) =>
      img.id === image.id ? retryImage : img,
    );
    onUpdate({ images: updatedImages });
    uploadImage(retryImage, updatedImages);
  };

  const removeImage = (imageId: string) => {
    const updatedImages = data.images.filter((img) => img.id !== imageId);
    onUpdate({ images: updatedImages });
  };

  const reorderImages = (newImages: UploadedImage[]) => {
    onUpdate({ images: newImages });
  };

  const renderImage = ({
    item,
    drag,
    isActive,
  }: RenderItemParams<UploadedImage>) => (
    <View className="relative mr-3 mb-3">
      <TouchableOpacity
        onLongPress={drag}
        disabled={isActive}
        className="relative"
      >
        <Image
          source={{ uri: item.uri }}
          className="w-20 h-20 rounded-lg"
          style={{ opacity: item.uploading ? 0.5 : 1 }}
        />
        {item.uploading && (
          <View className="absolute inset-0 bg-black/50 rounded-lg items-center justify-center">
            <Upload size={16} color="white" />
          </View>
        )}
        {item.error && (
          <TouchableOpacity
            onPress={() => retryUpload(item)}
            className="absolute inset-0 bg-red-500/80 rounded-lg items-center justify-center"
          >
            <Text className="text-white text-xs font-medium">Retry</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>

      {!item.uploading && !item.error && (
        <TouchableOpacity
          onPress={() => removeImage(item.id)}
          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full items-center justify-center"
        >
          <X size={12} color="white" />
        </TouchableOpacity>
      )}
    </View>
  );

  const canProceed =
    data.images.length > 0 &&
    data.images.every((img) => !img.uploading && !img.error);

  return (
    <View className="flex-1">
      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        <View className="py-6 space-y-6">
          <View>
            <Text className="text-lg font-semibold text-black/95">
              Add photos of your item
            </Text>
            <Text className="text-sm text-notion-warm-gray-500 mt-1">
              Upload up to {MAX_IMAGES} high-quality photos. Drag to reorder.
            </Text>
          </View>

          {/* Upload Buttons */}
          <View className="flex-row space-x-3">
            <TouchableOpacity
              onPress={() => pickImage(false)}
              disabled={uploading || data.images.length >= MAX_IMAGES}
              className="flex-1 bg-notion-badge-bg border border-notion-purple/20 rounded-lg p-4 items-center"
            >
              <ImageIcon size={24} color="#7c3aed" />
              <Text className="text-notion-purple font-medium mt-2">
                Gallery
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => pickImage(true)}
              disabled={uploading || data.images.length >= MAX_IMAGES}
              className="flex-1 bg-notion-badge-bg border border-notion-purple/20 rounded-lg p-4 items-center"
            >
              <Camera size={24} color="#7c3aed" />
              <Text className="text-notion-purple font-medium mt-2">
                Camera
              </Text>
            </TouchableOpacity>
          </View>

          {/* Image Grid */}
          {data.images.length > 0 && (
            <View>
              <Text className="text-sm font-medium text-black/95 mb-3">
                Photos ({data.images.length}/{MAX_IMAGES})
              </Text>
              <DraggableFlatList
                data={data.images}
                renderItem={renderImage}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                onDragEnd={({ data: newData }) => reorderImages(newData)}
                contentContainerStyle={{ paddingVertical: 4 }}
              />
            </View>
          )}

          {data.images.length === 0 && (
            <View className="items-center py-12">
              <ImageIcon size={48} color="#d1d5db" />
              <Text className="text-notion-warm-gray-500 mt-4 text-center">
                No photos yet. Add some photos to showcase your item.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View className="px-6 py-4 border-t border-gray-200 bg-white">
        <View className="flex-row space-x-3">
          <Button variant="outline" onPress={onPrev} className="flex-1">
            Back
          </Button>
          <Button onPress={onNext} disabled={!canProceed} className="flex-1">
            Next: Location
          </Button>
        </View>
      </View>
    </View>
  );
}
