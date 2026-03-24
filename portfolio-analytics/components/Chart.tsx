'use client';

import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend 
} from 'recharts';

interface ChartProps {
  data: { date: string, price: number, sma50?: number | null, sma200?: number | null }[];
  currentPrice: number;
}

export default function Chart({ data, currentPrice }: ChartProps) {
  if (!data || data.length === 0) return <div className="h-64 flex items-center justify-center text-gray-500">No chart data available</div>;

  const min = Math.min(...data.map(d => d.price));
  const max = Math.max(...data.map(d => d.price));
  const padding = (max - min) * 0.1;

  return (
    <div className="h-[400px] w-full mt-8">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
          <XAxis 
            dataKey="date" 
            stroke="#6b7280" 
            tickFormatter={(val) => {
              const d = new Date(val);
              return `${d.toLocaleString('default', { month: 'short' })} ${d.getDate()}`;
            }}
            tick={{ fill: '#6b7280', fontSize: 12 }}
            tickMargin={10}
            minTickGap={30}
          />
          <YAxis 
            stroke="#6b7280" 
            domain={[min - padding, max + padding]} 
            tick={{ fill: '#6b7280', fontSize: 12 }}
            tickFormatter={(val) => `₹${val.toFixed(0)}`}
            width={80}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '0.75rem', color: '#fff' }}
            itemStyle={{ color: '#60a5fa', fontWeight: 'bold' }}
            labelStyle={{ color: '#9ca3af', marginBottom: '0.25rem' }}
            formatter={(value: any) => [`₹${Number(value).toFixed(2)}`, '']}
          />
          <Legend verticalAlign="top" height={36}/>
          <ReferenceLine y={currentPrice} stroke="#3b82f6" strokeDasharray="3 3" opacity={0.5} label={{ position: 'top', value: 'Current', fill: '#3b82f6', fontSize: 10 }} />
          <Line 
            name="Price"
            type="monotone" 
            dataKey="price" 
            stroke="#3b82f6" 
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6, fill: '#3b82f6', stroke: '#111827', strokeWidth: 2 }}
          />
          <Line 
            name="50-Day SMA"
            type="monotone" 
            dataKey="sma50" 
            stroke="#f59e0b" 
            strokeWidth={1.5}
            dot={false}
            opacity={0.7}
          />
          <Line 
            name="200-Day SMA"
            type="monotone" 
            dataKey="sma200" 
            stroke="#ef4444" 
            strokeWidth={1.5}
            dot={false}
            opacity={0.7}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
