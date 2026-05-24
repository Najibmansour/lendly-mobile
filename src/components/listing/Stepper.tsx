import React from "react";
import { Text, View } from "react-native";
import { ListingStep } from "../../types/listing";

interface StepperProps {
  currentStep: ListingStep;
  totalSteps: number;
}

const stepLabels = ["Basic Info", "Pricing", "Photos", "Location", "Review"];

export function Stepper({ currentStep, totalSteps }: StepperProps) {
  return (
    <View className="flex-row items-center justify-center mt-4  ">
      {Array.from({ length: totalSteps }, (_, i) => {
        const stepNumber = (i + 1) as ListingStep;
        const isCompleted = stepNumber < currentStep;
        const isCurrent = stepNumber === currentStep;

        return (
          <React.Fragment key={stepNumber}>
            <View className="flex-row items-center ">
              <View
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  isCompleted
                    ? "bg-notion-purple"
                    : isCurrent
                      ? "bg-notion-purple border-2 border-notion-purple-active"
                      : "bg-gray-200"
                }`}
              >
                <Text
                  className={`text-sm font-medium ${
                    isCompleted || isCurrent ? "text-white" : "text-gray-500"
                  }`}
                >
                  {stepNumber}
                </Text>
              </View>
              {stepNumber < totalSteps && (
                <View
                  className={`flex-1 h-0.5 mx-2 ${
                    isCompleted ? "bg-notion-purple" : "bg-gray-200"
                  }`}
                  style={{ minWidth: 20 }}
                />
              )}
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}
