"use client";
import { builder, Builder } from "@builder.io/react";
import HomepageAssistant from "./app/components/HomepageAssistant";

builder.init(process.env.NEXT_PUBLIC_BUILDER_API_KEY!);

Builder.registerComponent(HomepageAssistant, {
  name: "Homepage Assistant",
  inputs: [
    { name: "enabled", type: "boolean", defaultValue: true },
    { name: "title", type: "string", defaultValue: "Ask Drata" },
    { name: "subtitle", type: "string", defaultValue: "Get quick answers with sources." },
    { name: "placeholder", type: "string" },
    {
      name: "suggestedQuestions",
      type: "list",
      subFields: [{ name: "question", type: "string" }],
    },
    { name: "ctaLabel", type: "string", defaultValue: "Book a demo" },
    { name: "ctaHref", type: "string", defaultValue: "/demo" },
  ],
});
