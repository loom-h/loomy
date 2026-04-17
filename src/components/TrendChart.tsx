import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from 'recharts';

interface TrendChartProps {
  data?: Array<{ day: string; riskScore: number; interactions: number; mood: number }>;
  type?: 'line' | 'bar';
}

const weeklyData = [
  { day: 'Mon', riskScore: 35, interactions: 5, mood: 3 },
  { day: 'Tue', riskScore: 42, interactions: 4, mood: 2 },
  { day: 'Wed', riskScore: 55, interactions: 3, mood: 2 },
  { day: 'Thu', riskScore: 68, interactions: 2, mood: 1 },
  { day: 'Fri', riskScore: 72, interactions: 2, mood: 1 },
  { day: 'Sat', riskScore: 65, interactions: 3, mood: 2 },
  { day: 'Sun', riskScore: 78, interactions: 1, mood: 1 },
];

export const TrendChart = ({ data = weeklyData, type = 'line' }: TrendChartProps) => {
  if (type === 'bar') {
    return (
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} layout="horizontal">
          <defs>
            <linearGradient id="riskGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f87171" />
              <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
            <linearGradient id="interactionGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="100%" stopColor="#0ea5e9" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
          <XAxis type="number" stroke="#64748b" />
          <YAxis dataKey="day" type="category" stroke="#64748b" width={60} />
          <Tooltip contentStyle={{ background: 'rgba(255, 255, 255, 0.9)', border: '1px solid #e2e8f0' }} />
          <Legend />
          <Bar dataKey="riskScore" fill="url(#riskGradient)" radius={[0, 8, 8, 0]} />
          <Bar dataKey="interactions" fill="url(#interactionGradient)" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="riskAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f87171" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#f87171" stopOpacity={0.1}/>
          </linearGradient>
          <linearGradient id="moodAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#86efac" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#86efac" stopOpacity={0.1}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
        <XAxis dataKey="day" stroke="#64748b" />
        <YAxis stroke="#64748b" />
        <Tooltip contentStyle={{ background: 'rgba(255, 255, 255, 0.9)', border: '1px solid #e2e8f0' }} />
        <Legend />
        <Area type="monotone" dataKey="riskScore" stroke="#f87171" fill="url(#riskAreaGradient)" strokeWidth={3} />
        <Area type="monotone" dataKey="mood" stroke="#86efac" fill="url(#moodAreaGradient)" strokeWidth={3} />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default TrendChart;
