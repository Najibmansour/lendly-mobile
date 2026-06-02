import { Text, View } from "react-native";
import { ListingStep } from "../../types/listing";

interface StepperProps {
  currentStep: ListingStep;
  totalSteps: number;
}

export function Stepper({ currentStep, totalSteps }: StepperProps) {
  return (
    <View className="w-full flex-row items-center justify-center">
      <View className="w-full max-w-[260px] flex-row items-center justify-center">
        {Array.from({ length: totalSteps }, (_, index) => {
          const stepNumber = (index + 1) as ListingStep;
          const isActive = stepNumber <= currentStep;
          const isCurrent = stepNumber === currentStep;
          const isLast = stepNumber === totalSteps;

          return (
            <View key={stepNumber} className="flex-row items-center">
              <View
                className={[
                  "h-8 w-8 items-center justify-center rounded-full",
                  isActive ? "bg-notion-purple" : "bg-gray-200",
                  isCurrent ? "border-2 border-notion-purple/30" : "",
                ].join(" ")}
              >
                <Text
                  className={[
                    "text-sm font-bold",
                    isActive ? "text-white" : "text-gray-500",
                  ].join(" ")}
                >
                  {stepNumber}
                </Text>
              </View>

              {!isLast && (
                <View
                  className={[
                    "mx-2 h-0.5 w-6 rounded-full",
                    stepNumber < currentStep
                      ? "bg-notion-purple"
                      : "bg-gray-200",
                  ].join(" ")}
                />
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}
