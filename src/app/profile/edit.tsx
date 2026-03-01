import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Stack, useRouter } from 'expo-router';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, ScrollView, View } from 'react-native';
import * as z from 'zod';
import { apiClient } from '../../api/client'; // Need a dedicated updateUser endpoint in api/users.ts
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { useAuth } from '../../hooks/useAuth';

const editProfileSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  // email: z.string().email(), // Usually email change requires verification, skipping for now
});

type EditProfileFormData = z.infer<typeof editProfileSchema>;

// Quick inline API call for updating user
const updateUser = async (data: Partial<EditProfileFormData>) => {
    const response = await apiClient.patch('/users/me', data);
    return response.data;
};

export default function EditProfileScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { control, handleSubmit, formState: { errors } } = useForm<EditProfileFormData>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      // Invalidate user query or update context? 
      // AuthContext loads user on mount. We might need to force reload or just update local state if we exposed a setter.
      // For now, alert and simple return.
      Alert.alert('Success', 'Profile updated');
      router.back();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to update profile');
    }
  });

  const onSubmit = (data: EditProfileFormData) => {
    mutate(data);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} className="flex-1 bg-background">
      <Stack.Screen options={{ title: 'Edit Profile' }} />
      <View className="space-y-4">
        <Controller
            control={control}
            name="firstName"
            render={({ field: { onChange, onBlur, value } }: { field: any }) => (
            <Input
                label="First Name"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.firstName?.message}
            />
            )}
        />
        <Controller
            control={control}
            name="lastName"
            render={({ field: { onChange, onBlur, value } }: { field: any }) => (
            <Input
                label="Last Name"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.lastName?.message}
            />
            )}
        />
        
        <Button onPress={handleSubmit(onSubmit)} disabled={isPending} className="mt-4">
            {isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </View>
    </ScrollView>
  );
}
