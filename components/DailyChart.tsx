"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type DailyChartPoint = {
  date: string;
  amountCents: number;
};

type DailyChartProps = {
  data: DailyChartPoint[];
};

function formatTooltipValue(value: number): string {
  return `$${value.toFixed(2)}`;
}

export function DailyChart({ data }: DailyChartProps) {
  const chartData = data.map((item) => ({
    date: item.date,
    amount: item.amountCents / 100,
  }));

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Daily Spending (Last 15 Days)</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="date" />

              <YAxis />

              <Tooltip formatter={(value) => formatTooltipValue(Number(value))} />

              <Bar dataKey="amount" fill="black" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
