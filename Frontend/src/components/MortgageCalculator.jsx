import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { Calculator } from 'lucide-react';

export default function MortgageCalculator({ propertyPrice }) {
  const [price, setPrice] = useState(propertyPrice || 10000000);
  const [downPaymentPerc, setDownPaymentPerc] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [loanTerm, setLoanTerm] = useState(20);

  const [emi, setEmi] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [totalPayment, setTotalPayment] = useState(0);

  useEffect(() => {
    if (propertyPrice) setPrice(propertyPrice);
  }, [propertyPrice]);

  useEffect(() => {
    const downPayment = (price * downPaymentPerc) / 100;
    const principal = price - downPayment;
    
    // EMI Calculation: P x R x (1+R)^N / [(1+R)^N-1]
    const r = interestRate / 12 / 100;
    const n = loanTerm * 12;
    
    if (r === 0) {
      setEmi(principal / n);
      setTotalInterest(0);
      setTotalPayment(principal);
    } else {
      const emiValue = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      setEmi(emiValue);
      setTotalPayment(emiValue * n);
      setTotalInterest((emiValue * n) - principal);
    }
  }, [price, downPaymentPerc, interestRate, loanTerm]);

  const downPaymentAmt = (price * downPaymentPerc) / 100;
  const principalAmt = price - downPaymentAmt;

  const chartData = [
    { name: 'Principal Loan', value: principalAmt, color: '#3b82f6' },
    { name: 'Total Interest', value: totalInterest, color: '#f59e0b' },
  ];

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'NPR', maximumFractionDigits: 0 }).format(val || 0);
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-xl border border-gray-100 overflow-hidden relative group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Calculator size={100} className="text-blue-500" />
      </div>
      
      <div className="relative z-10">
        <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <Calculator className="text-blue-600" size={24} />
          Mortgage Calculator
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Sliders Section */}
          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">Property Price</label>
                <span className="font-bold text-gray-900">{formatCurrency(price)}</span>
              </div>
              <input 
                type="range" 
                min={1000000} 
                max={100000000} 
                step={500000}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">Down Payment ({downPaymentPerc}%)</label>
                <span className="font-bold text-gray-900">{formatCurrency(downPaymentAmt)}</span>
              </div>
              <input 
                type="range" 
                min={0} 
                max={90} 
                step={5}
                value={downPaymentPerc}
                onChange={(e) => setDownPaymentPerc(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">Interest Rate</label>
                <span className="font-bold text-gray-900">{interestRate}%</span>
              </div>
              <input 
                type="range" 
                min={1} 
                max={20} 
                step={0.1}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">Loan Term</label>
                <span className="font-bold text-gray-900">{loanTerm} Years</span>
              </div>
              <input 
                type="range" 
                min={1} 
                max={30} 
                step={1}
                value={loanTerm}
                onChange={(e) => setLoanTerm(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>
          </div>

          {/* Chart Section */}
          <div className="flex flex-col items-center justify-center p-6 bg-gray-50 rounded-xl border border-gray-100">
            <div className="text-center mb-4">
              <p className="text-sm text-gray-500 font-medium">Estimated EMI</p>
              <h4 className="text-4xl font-extrabold text-blue-600 my-1">{formatCurrency(emi)}</h4>
              <p className="text-xs text-gray-400">per month</p>
            </div>

            <div className="h-48 w-full max-w-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    formatter={(value) => formatCurrency(value)}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="w-full space-y-2 mt-4 text-sm">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-gray-600">Principal</span>
                </div>
                <span className="font-semibold">{formatCurrency(principalAmt)}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <span className="text-gray-600">Interest</span>
                </div>
                <span className="font-semibold">{formatCurrency(totalInterest)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
