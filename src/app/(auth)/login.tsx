import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { Alert, Text, View } from "react-native";
import * as z from "zod";
import { Button } from "../../components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { useAuth } from "../../hooks/useAuth";

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const { signIn, isLoading } = useAuth();
  const router = useRouter();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await signIn(data);
      // Navigate to home after successful sign in
      router.replace("/(tabs)/home");
    } catch (error: any) {
      const msg = error.response?.data?.message;
      const errorMessage = Array.isArray(msg)
        ? msg.join("\n")
        : msg || "Something went wrong";

      Alert.alert("Login Failed", errorMessage);
    }
  };

  return (
    <View className="flex-1 justify-center items-center bg-white p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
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
        </CardContent>
        <CardFooter className="flex-col space-y-2">
          <Button
            className="w-full"
            onPress={handleSubmit(onSubmit)}
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>
          <View className="flex-row justify-center space-x-1">
            <Text className="text-sm text-notion-warm-gray-500">
              Don&apos;t have an account?
            </Text>
            <Link href="/(auth)/register" asChild>
              <Text className="text-sm font-medium text-notion-purple underline">
                Sign up
              </Text>
            </Link>
          </View>
        </CardFooter>
      </Card>
    </View>
  );
}
