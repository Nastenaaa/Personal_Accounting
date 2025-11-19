import React from "react";
import { Card } from "react-bootstrap";
import { PieChart, Pie, Cell, Tooltip as RTooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#00c49f", "#0088fe", "#ff8042"];

interface Props {
  donutData: { name: string; value: number }[];
}

const HouseholdFundPageDonutCard: React.FC<Props> = ({ donutData }) => {
  return (
    <Card style={{ height: 360 }} className="shadow-sm border-0">
      <Card.Body>
        <Card.Title>Розподіл джерел (поточні рахунки)</Card.Title>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie data={donutData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100}>
              {donutData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <RTooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </Card.Body>
    </Card>
  );
};

export default HouseholdFundPageDonutCard;

