"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  MorphingButton,
  type MorphingButtonState,
} from "@/components/ui/morphing-button";
import {
  contactSchema,
  type ContactFormValues,
} from "@/validations/contact";

const fields = [
  {
    name: "name",
    label: "Full Name",
    placeholder: "Enter your full name",
    type: "text",
  },
  {
    name: "email",
    label: "Email Address",
    placeholder: "you@example.com",
    type: "email",
  },
  {
    name: "business",
    label: "Business Name",
    placeholder: "Your gym or yoga studio",
    type: "text",
  },
  {
    name: "subject",
    label: "Subject",
    placeholder: "How can we help?",
    type: "text",
  },
] as const;

export function ContactForm() {
  const [state, setState] =
    useState<MorphingButtonState>("idle");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      business: "",
      subject: "",
      message: "",
    },
  });

  async function onSubmit() {
    setState("loading");

    await new Promise((resolve) =>
      setTimeout(resolve, 1000)
    );

    setState("success");

    toast.success("Demo form validated successfully", {
      description:
        "No enquiry was transmitted or stored.",
    });

    reset();

    await new Promise((resolve) =>
      setTimeout(resolve, 1500)
    );

    setState("idle");
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
      noValidate
    >
      <div className="grid gap-6 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={field.name}>
              {field.label}
            </Label>

            <Input
              id={field.name}
              type={field.type}
              placeholder={field.placeholder}
              aria-invalid={Boolean(errors[field.name])}
              aria-describedby={
                errors[field.name]
                  ? `${field.name}-error`
                  : undefined
              }
              {...register(field.name)}
              className="h-12"
            />

            {errors[field.name] && (
              <p
                id={`${field.name}-error`}
                className="text-xs text-destructive"
                role="alert"
              >
                {errors[field.name]?.message}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">Your Message</Label>

        <Textarea
          id="message"
          placeholder="Tell us about your communication requirements..."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "message-error" : undefined
          }
          {...register("message")}
          className="min-h-36 resize-y"
        />

        {errors.message && (
          <p
            id="message-error"
            className="text-xs text-destructive"
            role="alert"
          >
            {errors.message.message}
          </p>
        )}
      </div>

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
        <p className="text-xs leading-relaxed text-muted-foreground">
          This form is currently in demonstration mode.
          Please use sample information only. No personal
          information is transmitted or stored.
        </p>
      </div>

      <MorphingButton
        type="submit"
        state={state}
        disabled={isSubmitting}
        icon={<Send className="size-4" />}
      >
        Submit Demo Enquiry
      </MorphingButton>
    </form>
  );
}