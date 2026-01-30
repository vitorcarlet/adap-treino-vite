// ...existing code...
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { BarChart as BarIcon } from "lucide-react";

const data = [
  { name: "Jan", value: 30 },
  { name: "Feb", value: 45 },
];

function SmallChart() {
  return (
    <div className="w-full h-60">
      <div className="flex items-center gap-2">
        <BarIcon size={20} />
        <span>Progresso</span>
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <LineChart data={data}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#4f46e5"
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
// ...existing code...
export default SmallChart;
