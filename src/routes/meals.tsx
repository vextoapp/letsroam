import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChefHat, ChevronDown, Flame } from "lucide-react";
import { MEALS, type Meal } from "@/lib/trip-data";
import { CheckItem, ProgressBar, countDone, useCheckMap } from "@/components/CheckItem";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/meals")({
  head: () => ({
    meta: [
      { title: "The Campfire Kitchen | 100% Halal Camp Menu" },
      {
        name: "description",
        content:
          "Halal camp cooking plan for the trip: chicken karahi, chai masala, eggs and pancakes, chicken tikka with raita, and campfire marshmallows.",
      },
      { property: "og:title", content: "The Campfire Kitchen | Halal Camp Menu" },
      {
        property: "og:description",
        content: "Full ingredients and gas-burner method for every meal of the weekend.",
      },
    ],
  }),
  component: Meals;
});

function Meals() {
  return <div />;
}
