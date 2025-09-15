import React, { useState, useEffect, createContext, useContext } from 'react';
import Chart from 'chart.js/auto';
import salesData from './data/sales.json';
import './App.css';

// Context for state management
const SalesContext = createContext();

const SalesProvider = ({ children }) => {
  const [data, setData] = useState(salesData);
  return <SalesContext.Provider value={{ data, setData }}>{children}</SalesContext.Provider>;
};

// Helper functions
const calculateKPIs = (data) => {
  const totalRevenue = data.reduce((sum, sale) => sum + sale.revenue, 0);
  const totalTarget = data.reduce((sum, sale) => sum + sale.target, 0);
  const targetAchievement = ((totalRevenue / totalTarget) * 100).toFixed(2);
  
  const monthlyRevenue = data.reduce((acc, sale) => {
    const month = sale.date.slice(0, 7);
    acc[month] = (acc[month] || 0) + sale.revenue;
    return acc;
  }, {});
  
  const months = Object.keys(monthlyRevenue).sort();
  const growth = months.length > 1 
    ? ((monthlyRevenue[months[months.length - 1]] - monthlyRevenue[months[months.length - 2]]) 
      / monthlyRevenue[months[months.length - 2]] * 100).toFixed(2)
    : 0;

  return { totalRevenue, targetAchievement, growth };
};

const getTopProducts = (data) => {
  const productRevenue = data.reduce((acc, sale) => {
    acc[sale.product] = (acc[sale.product] || 0) + sale.revenue;
    return acc;
  }, {});
  return Object.entries(productRevenue)
    .map(([name, revenue]) => ({ name, revenue }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);
};

const getTopCustomers = (data) => {
  const customerRevenue = data.reduce((acc, sale) => {
    acc[sale.client] = (acc[sale.client] || 0) + sale.revenue;
    return acc;
  }, {});
  return Object.entries(customerRevenue)
    .map(([name, revenue]) => ({ name, revenue }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);
};

const getMonthlySalesData = (data) => {
  return data.reduce((acc, sale) => {
    const month = sale.date.slice(0, 7);
    if (!acc[month]) acc[month] = { revenue: 0, target: 0 };
    acc[month].revenue += sale.revenue;
    acc[month].target += sale.target;
    return acc;
  }, {});
};

// Components
const KPICard = ({ title, value, icon }) => (
  <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg border-2 border-blue-400 hover:shadow-xl transition-shadow duration-300 transform hover:-translate-y-1">
    <div className="flex items-center gap-4">
      <div className="text-3xl">{icon}</div>
      <div>
        <h3 className="text-lg font-semibold opacity-90">{title}</h3>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  </div>
);

const SalesTable = ({ data }) => (
  <div className="bg-white p-6 rounded-xl shadow-lg border-2 border-gray-200">
    <h2 className="text-2xl font-bold text-gray-800 mb-4">Sales Data</h2>
    <div className="overflow-x-auto">
      <table className="w-full text-left text-gray-700 border-separate border-spacing-0">
        <thead>
          <tr className="bg-gray-100 text-gray-800 uppercase text-sm border-b-2 border-gray-300">
            <th className="p-3 border-r border-gray-300">Date</th>
            <th className="p-3 border-r border-gray-300">Sales Rep</th>
            <th className="p-3 border-r border-gray-300">Client</th>
            <th className="p-3 border-r border-gray-300">Product</th>
            <th className="p-3 border-r border-gray-300">Units Sold</th>
            <th className="p-3 border-r border-gray-300">Revenue</th>
            <th className="p-3">Target</th>
          </tr>
        </thead>
        <tbody>
          {data.map((sale, index) => (
            <tr key={index} className="border-b border-gray-200 hover:bg-gray-50 transition-colors duration-200">
              <td className="p-3 border-r border-gray-200">{sale.date}</td>
              <td className="p-3 border-r border-gray-200">{sale.rep}</td>
              <td className="p-3 border-r border-gray-200">{sale.client}</td>
              <td className="p-3 border-r border-gray-200">{sale.product}</td>
              <td className="p-3 border-r border-gray-200">{sale.units}</td>
              <td className="p-3 border-r border-gray-200">${sale.revenue.toLocaleString()}</td>
              <td className="p-3">${sale.target.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const ChartComponent = ({ id, type, data, options }) => {
  useEffect(() => {
    const ctx = document.getElementById(id).getContext('2d');
    const chart = new Chart(ctx, { type, data, options });
    return () => chart.destroy();
  }, [id, type, data, options]);
  return <canvas id={id} className="w-full h-80 border border-gray-200 rounded-lg"></canvas>;
};

const Footer = () => (
  <footer className="mt-8 py-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white border-t-4 border-blue-400">
    <div className="container mx-auto px-4 text-center">
      <h2 className="text-2xl font-extrabold mb-2">Krowd</h2>
      <p className="text-sm opacity-90">Empowering businesses with data-driven insights</p>
      <p className="text-sm mt-2">© {new Date().getFullYear()} Krowd. All rights reserved.</p>
    </div>
  </footer>
);

const App = () => {
  const { data } = useContext(SalesContext);
  const { totalRevenue, targetAchievement, growth } = calculateKPIs(data);
  const topProducts = getTopProducts(data);
  const topCustomers = getTopCustomers(data);
  const monthlyData = getMonthlySalesData(data);

  const lineChartData = {
    labels: Object.keys(monthlyData),
    datasets: [
      {
        label: 'Sales',
        data: Object.values(monthlyData).map(d => d.revenue),
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Target',
        data: Object.values(monthlyData).map(d => d.target),
        borderColor: '#EF4444',
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const pieChartData = {
    labels: topProducts.map(p => p.name),
    datasets: [{
      data: topProducts.map(p => p.revenue),
      backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'],
      borderColor: '#ffffff',
      borderWidth: 2,
    }],
  };

  const barChartData = {
    labels: topCustomers.map(c => c.name),
    datasets: [{
      label: 'Revenue',
      data: topCustomers.map(c => c.revenue),
      backgroundColor: '#10B981',
      borderColor: '#047857',
      borderWidth: 1,
      borderRadius: 4,
    }],
  };

  const chartOptions = {
    plugins: {
      legend: { position: 'top', labels: { font: { size: 14 } } },
    },
    scales: {
      y: { beginAtZero: true },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8 flex flex-col">
      <header className="mb-8 border-b-2 border-gray-200 pb-4">
        <h1 className="text-4xl font-extrabold text-gray-800 text-center">Sales & Revenue Dashboard</h1>
        <p className="text-gray-600 text-center mt-2">Track performance, analyze trends, and optimize sales</p>
      </header>
      
      <main className="flex-grow">
        {/* KPI Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <KPICard title="Total Revenue" value={`$${totalRevenue.toLocaleString()}`} icon="💰" />
          <KPICard title="Target Achievement" value={`${targetAchievement}%`} icon="🎯" />
          <KPICard title="Revenue Growth" value={`${growth}%`} icon="📈" />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-xl transition-shadow duration-300">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">Monthly Sales vs Target</h2>
            <ChartComponent id="lineChart" type="line" data={lineChartData} options={chartOptions} />
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-xl transition-shadow duration-300">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">Product Share</h2>
            <ChartComponent id="pieChart" type="pie" data={pieChartData} options={chartOptions} />
          </div>
        </div>

        {/* Tables Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg border-2 border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">Top 5 Products</h2>
            <table className="w-full text-left text-gray-700 border-separate border-spacing-0">
              <thead>
                <tr className="bg-gray-100 text-gray-800 uppercase text-sm border-b-2 border-gray-300">
                  <th className="p-3 border-r border-gray-300">Product</th>
                  <th className="p-3">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((product, index) => (
                  <tr key={index} className="border-b border-gray-200 hover:bg-gray-50 transition-colors duration-200">
                    <td className="p-3 border-r border-gray-200">{product.name}</td>
                    <td className="p-3">${product.revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg border-2 border-gray-200 hover:shadow-xl transition-shadow duration-300">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b border-gray-300 pb-2">Top 5 Customers</h2>
            <ChartComponent id="barChart" type="bar" data={barChartData} options={chartOptions} />
          </div>
        </div>

        {/* Sales Data Table */}
        <SalesTable data={data} />
      </main>

      <Footer />
    </div>
  );
};

const Root = () => (
  <SalesProvider>
    <App />
  </SalesProvider>
);

export default Root;