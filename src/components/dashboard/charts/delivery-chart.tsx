"use client";

import { useReducedMotion } from "motion/react";
import { ChartPie } from "lucide-react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  deliveryData,
  deliveryTotal,
} from "@/data/dashboard-demo";

export function DeliveryChart() {
  const reduceMotion = useReducedMotion();

  const delivered =
    deliveryData.find(
      (item) => item.name === "Delivered"
    )?.value ?? 0;

  const deliveryRate = (
    (delivered / deliveryTotal) *
    100
  ).toFixed(1);

  return (
    <section className="min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-lg font-semibold">
          Delivery Performance
        </h2>

        <ChartPie className="size-5 text-primary" />
      </div>

      <p className="mt-1 text-sm text-muted-foreground">
        Message delivery status
      </p>

      <div className="relative mt-5 h-230px w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={deliveryData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="70%"
              outerRadius="90%"
              paddingAngle={3}
              cornerRadius={5}
              stroke="none"
              isAnimationActive={!reduceMotion}
            >
              {deliveryData.map((item) => (
                <Cell
                  key={item.name}
                  fill={item.color}
                />
              ))}
            </Pie>

            <Tooltip
              contentStyle={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "12px",
                color: "var(--foreground)",
                fontSize: "12px",
              }}
              itemStyle={{
                color: "var(--foreground)",
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="font-heading text-3xl font-bold">
            {deliveryRate}%
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Delivery Rate
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {deliveryData.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2">
              <span
                className="size-2.5 rounded-full"
                style={{
                  backgroundColor: item.color,
                }}
              />

              <span className="text-sm text-muted-foreground">
                {item.name}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-sm font-semibold">
                {item.value.toLocaleString("en-IN")}
              </span>

              <span className="w-12 text-right text-xs text-muted-foreground">
                {(
                  (item.value / deliveryTotal) *
                  100
                ).toFixed(1)}
                %
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
        <span className="text-sm text-muted-foreground">
          Total Messages
        </span>

        <span className="font-heading text-lg font-semibold">
          {deliveryTotal.toLocaleString("en-IN")}
        </span>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        Illustrative demo data
      </p>
    </section>
  );
}