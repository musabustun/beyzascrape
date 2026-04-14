'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'

type ChartData = {
  createdAt: Date
  followersCount: number
  followingCount: number
}

type AccountChartProps = {
  data: ChartData[]
}

export function AccountChart({ data }: AccountChartProps) {
  const chartData = data.map((d) => ({
    date: format(new Date(d.createdAt), 'dd MMM', { locale: tr }),
    Takipçi: d.followersCount,
    TakipEdilen: d.followingCount,
  }))

  return (
    <Card className="col-span-4 mt-6">
      <CardHeader>
        <CardTitle>Takipçi Analizi</CardTitle>
        <CardDescription>
          Günlük takipçi ve takip edilen sayılarının grafiği
        </CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 5,
                right: 10,
                left: 10,
                bottom: 0,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}`}
              />
              <Tooltip
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Line
                type="monotone"
                dataKey="Takipçi"
                strokeWidth={2}
                activeDot={{ r: 8 }}
                stroke="#2563eb"
              />
              <Line
                type="monotone"
                dataKey="TakipEdilen"
                strokeWidth={2}
                stroke="#16a34a"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
