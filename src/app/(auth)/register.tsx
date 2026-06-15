import { zodResolver } from "@hookform/resolvers/zod";
import { Redirect, Link, useRouter } from "expo-router";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { Alert, ScrollView, Text, View } from "react-native";
import * as z from "zod";
import { getApiErrorMessage } from "../../api/client";
import { Button } from "../../components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "../../components/ui/card";
import { Checkbox } from "../../components/ui/checkbox";
import { Input } from "../../components/ui/input";
import { useAuth } from "../../hooks/useAuth";

const registerSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  email: z.email("Invalid email address"),
  phone: z
    .string()
    .regex(
      /^\+[1-9]\d{1,14}$/,
      "Phone number must include country code and be in E.164 format (e.g., +1234567890)",
    ),
  password: z.string().min(6, "Password must be at least 6 characters"),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: "You must accept the Terms of Service.",
  }),
  acceptPrivacy: z.boolean().refine((val) => val === true, {
    message: "You must accept the Privacy Policy.",
  }),
  tosLocale: z.string().default("en"),
});

type RegisterFormData = z.input<typeof registerSchema>;

export default function RegisterScreen() {
  const { signUp, isLoading, user } = useAuth();
  const router = useRouter();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
      acceptTerms: false,
      acceptPrivacy: false,
      tosLocale: "en",
    },
  });

  if (user) {
    return <Redirect href="/home" />;
  }

  const onSubmit: SubmitHandler<RegisterFormData> = async (data) => {
    try {
      await signUp(data);
    } catch (error: any) {
      const errorMessage = getApiErrorMessage(error);
      Alert.alert("Registration Failed", errorMessage);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        padding: 16,
      }}
      className="bg-white"
    >
      <Card className="w-full max-w-sm mx-auto">
        <CardHeader>
          <CardTitle>Create an account</CardTitle>
          <CardDescription>
            Enter your details to get started with Lendly
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <View className="flex-row space-x-2">
            <View className="flex-1">
              <Controller
                control={control}
                name="firstName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="First Name"
                    placeholder="John"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    error={errors.firstName?.message}
                  />
                )}
              />
            </View>
            <View className="flex-1">
              <Controller
                control={control}
                name="lastName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Last Name"
                    placeholder="Doe"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    error={errors.lastName?.message}
                  />
                )}
              />
            </View>
          </View>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Email"
                placeholder="m@example.com"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                autoCapitalize="none"
                keyboardType="email-address"
                error={errors.email?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Phone Number"
                placeholder="+1234567890"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                keyboardType="phone-pad"
                error={errors.phone?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Password"
                placeholder="******"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                secureTextEntry
                error={errors.password?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="acceptTerms"
            render={({ field: { onChange, value } }) => (
              <Checkbox
                checked={value}
                onCheckedChange={onChange}
                error={errors.acceptTerms?.message}
                label={
                  <Text className="text-black/95 text-base flex-wrap shrink">
                    I accept the{" "}
                    <Text
                      className="text-notion-purple underline"
                      onPress={() => router.push("/legal/terms" as any)}
                    >
                      Terms of Service
                    </Text>
                  </Text>
                }
              />
            )}
          />
          <Controller
            control={control}
            name="acceptPrivacy"
            render={({ field: { onChange, value } }) => (
              <Checkbox
                checked={value}
                onCheckedChange={onChange}
                error={errors.acceptPrivacy?.message}
                label={
                  <Text className="text-black/95 text-base flex-wrap shrink">
                    I accept the{" "}
                    <Text
                      className="text-notion-purple underline"
                      onPress={() => router.push("/legal/privacy" as any)}
                    >
                      Privacy Policy
                    </Text>
                  </Text>
                }
              />
            )}
          />
        </CardContent>
        <CardFooter className="flex-col space-y-2">
          <Button
            className="w-full"
            onPress={handleSubmit(onSubmit)}
            disabled={isLoading}
          >
            {isLoading ? "Creating account..." : "Create Account"}
          </Button>
          <View className="flex-row justify-center space-x-1">
            <Text className="text-sm text-notion-warm-gray-500">
              Already have an account?
            </Text>
            <Link href="/(auth)/login" asChild>
              <Text className="text-sm font-medium text-notion-purple underline">
                Sign in
              </Text>
            </Link>
          </View>
        </CardFooter>
      </Card>
    </ScrollView>
  );
}
