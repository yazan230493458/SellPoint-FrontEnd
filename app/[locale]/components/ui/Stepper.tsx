"use client";

import React from "react";
import Button from "./Button";

type StepperProps = {
 className?: string;
 orientation?: "horizontal" | "vertical";
 numberOfSteps?: number;
 activeStep?: number;
 onStepClick?: (step: number) => void;
};

const Stepper = ({
 className = "",
 orientation = "horizontal",
 numberOfSteps = 3,
 activeStep,
 onStepClick,
}: StepperProps) => {
 const [internalActive, setInternalActive] = React.useState<number>(1);
 const currentStep = activeStep ?? internalActive;

 const handleStepClick = (step: number) => {
 if (onStepClick) {
 onStepClick(step);
 } else {
 setInternalActive(step);
 }
 };

 const stepsArray = Array.from({ length: numberOfSteps }, (_, i) => i + 1);
 const isVertical = orientation === "vertical";

 return (
 <div
 className={`flex justify-center items-center ${
 isVertical
 ? "flex-col gap-2 h-auto"
 : "flex-row items-center w-full max-w-xl px-4"
 } ${className}`}
 >
 {stepsArray.map((step, index) => {
 const isCompleted = step < currentStep;
 const isActive = step === currentStep;
 const isLast = index === stepsArray.length - 1;

 return (
 <React.Fragment key={step}>
 <div className="flex items-center gap-2">
 <Button
 type="button"
 onClick={() => handleStepClick(step)}
 className={`w-10 h-10 flex justify-center items-center text-sm font-semibold transition-all duration-300 ${
 isActive
 ? "border border-line bg-surface text-ink ring-4 ring-line scale-105"
 : isCompleted
 ? "bg-raised text-ink dark:bg-raised dark:text-ink"
 : "bg-raised text-subtle dark:bg-raised dark:text-muted-ink"
 }`}
 >
 {step}
 </Button>
 </div>

 {!isLast && (
 <div
 className={`transition-all duration-300 bg-raised dark:bg-raised overflow-hidden ${
 isVertical ? "w-0.5 h-10 my-1" : "flex-1 h-1 mx-2"
 }`}
 >
 <div
 className={`bg-violet-600 transition-all duration-500 ${
 isVertical ? "w-full" : "h-full"
 }`}
 style={{
 [isVertical ? "height" : "width"]: isCompleted
 ? "100%"
 : "0%",
 }}
 />
 </div>
 )}
 </React.Fragment>
 );
 })}
 </div>
 );
};

export default Stepper;