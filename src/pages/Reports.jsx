import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { 
  FileDown, 
  Download, 
  Table, 
  FileSpreadsheet, 
  AlertCircle,
  Clock,
  Fuel,
  TrendingUp,
  Loader2 
} from 'lucide-react';

export const Reports = () => {
  const [activeReport, setActiveReport] = useState('deliveries');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReportData = async (type) => {
    try {
      setLoading(true);
      if (type === 'fuel') {
        const res = await API.get('/fuel');
        if (res.data.success) setData(res.data.data);
      } else if (type === 'drivers') {
        const res = await API.get('/drivers');
        if (res.data.success) setData(res.data.data);
      } else {
        const res = await API.get('/shipments');
        if (res.data.success) setData(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData(activeReport);
  }, [activeReport]);

  const handleExportCsv = (type) => {
    const token = localStorage.getItem('token');
    const exportUrl = `http://localhost:5000/api/analytics/export/csv?type=${type}&token=${token}`;
    
    // We can open in a new window or trigger download via direct fetch with headers. Let's do direct download using fetch!
    API.get(`/analytics/export/csv?type=${type}`, { responseType: 'blob' })
      .then((response) => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${type}_report_${new Date().toISOString().substring(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      })
      .catch((err) => alert('CSV Export transaction failed.'));
  };

  return (
    <div className="space-y-6 select-none text-xs">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-textPrimary">Reports & Analytics</h2>
        <p className="text-sm text-textSecondary mt-0.5">Export operational metrics, audit fuel log efficiency ratios, and verify driver performance ledger sheets.</p>
      </div>

      {/* Selector Panels and Export Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Deliveries Report Card */}
        <div 
          onClick={() => setActiveReport('deliveries')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
            activeReport === 'deliveries' 
              ? 'bg-accent/10 border-accent/40 shadow-md shadow-accent/5' 
              : 'bg-bgSecondary/85 border-gray-700/20 hover:border-gray-650'
          }`}
        >
          <div className="flex justify-between items-start mb-3">
            <span className="font-bold text-white text-sm">Logistics Deliveries Report</span>
            <FileSpreadsheet size={20} className="text-accent" />
          </div>
          <p className="text-textSecondary leading-snug mb-4">Contains pickup depots, destinations, dispatch priority levels, weight loads, and delivery duration statistics.</p>
          <button
            onClick={(e) => { e.stopPropagation(); handleExportCsv('deliveries'); }}
            className="flex items-center justify-center space-x-1.5 py-2 w-full rounded-xl bg-accent text-white font-semibold hover:bg-blue-600 transition-colors shadow-md shadow-accent/15 cursor-pointer text-xs"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Fuel Card */}
        <div 
          onClick={() => setActiveReport('fuel')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
            activeReport === 'fuel' 
              ? 'bg-accent/10 border-accent/40 shadow-md shadow-accent/5' 
              : 'bg-bgSecondary/85 border-gray-700/20 hover:border-gray-650'
          }`}
        >
          <div className="flex justify-between items-start mb-3">
            <span className="font-bold text-white text-sm">Fuel Efficiency Report</span>
            <Fuel size={20} className="text-warning" />
          </div>
          <p className="text-textSecondary leading-snug mb-4">Tracks fleet fuel fill-up logs, odometer entries, efficiency trends, and financial refuel expenditures.</p>
          <button
            onClick={(e) => { e.stopPropagation(); handleExportCsv('fuel'); }}
            className="flex items-center justify-center space-x-1.5 py-2 w-full rounded-xl bg-warning text-black font-bold hover:bg-amber-500 transition-colors shadow-md shadow-warning/15 cursor-pointer text-xs"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Drivers Card */}
        <div 
          onClick={() => setActiveReport('drivers')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
            activeReport === 'drivers' 
              ? 'bg-accent/10 border-accent/40 shadow-md shadow-accent/5' 
              : 'bg-bgSecondary/85 border-gray-700/20 hover:border-gray-650'
          }`}
        >
          <div className="flex justify-between items-start mb-3">
            <span className="font-bold text-white text-sm">Driver Performance Report</span>
            <TrendingUp size={20} className="text-purple-400" />
          </div>
          <p className="text-textSecondary leading-snug mb-4">Audit driver shift logs, active/leave availability statistics, licenses, and wages ledger registers.</p>
          <button
            onClick={(e) => { e.stopPropagation(); handleExportCsv('drivers'); }}
            className="flex items-center justify-center space-x-1.5 py-2 w-full rounded-xl bg-purple-650 text-white font-semibold hover:bg-purple-700 transition-colors shadow-md shadow-purple-500/15 cursor-pointer text-xs"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Interactive Spreadsheet Style Table */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div className="flex items-center space-x-2">
            <Table size={18} className="text-accent" />
            <h3 className="font-bold text-sm text-white capitalize">{activeReport} Data Spreadsheet</h3>
          </div>
          <span className="text-[10px] text-textSecondary">Real-time DB query view</span>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-16 space-x-2 text-textSecondary">
            <Loader2 className="animate-spin text-accent" />
            <span>Querying terminal report parameters...</span>
          </div>
        ) : data.length === 0 ? (
          <p className="text-center text-textSecondary py-8">No records available in database for this spreadsheet query.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-800 text-[10px] uppercase font-bold text-textSecondary tracking-wider">
                  {activeReport === 'deliveries' && (
                    <>
                      <th className="py-2 px-3">Shipment ID</th>
                      <th className="py-2 px-3">From</th>
                      <th className="py-2 px-3">To</th>
                      <th className="py-2 px-3">Priority</th>
                      <th className="py-2 px-3">Weight</th>
                      <th className="py-2 px-3">Status</th>
                    </>
                  )}
                  {activeReport === 'fuel' && (
                    <>
                      <th className="py-2 px-3">Refuel Date</th>
                      <th className="py-2 px-3">Vehicle</th>
                      <th className="py-2 px-3">Fuel Amount</th>
                      <th className="py-2 px-3">Odometer</th>
                      <th className="py-2 px-3">Total Cost</th>
                    </>
                  )}
                  {activeReport === 'drivers' && (
                    <>
                      <th className="py-2 px-3">Operator Name</th>
                      <th className="py-2 px-3">Licence</th>
                      <th className="py-2 px-3">Phone</th>
                      <th className="py-2 px-3">Experience</th>
                      <th className="py-2 px-3">Base Wages</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/30 text-white">
                {data.map((row, index) => (
                  <tr key={index} className="hover:bg-bgPrimary/30 transition-colors">
                    {activeReport === 'deliveries' && (
                      <>
                        <td className="py-2.5 px-3 font-semibold text-accent">{row.shipmentId}</td>
                        <td className="py-2.5 px-3 truncate max-w-[150px]">{row.pickupLocation.name}</td>
                        <td className="py-2.5 px-3 truncate max-w-[150px]">{row.destination.name}</td>
                        <td className="py-2.5 px-3">{row.priority}</td>
                        <td className="py-2.5 px-3">{(row.weight / 1000).toFixed(1)}t</td>
                        <td className="py-2.5 px-3 uppercase">{row.status}</td>
                      </>
                    )}
                    {activeReport === 'fuel' && (
                      <>
                        <td className="py-2.5 px-3">{new Date(row.date).toLocaleDateString()}</td>
                        <td className="py-2.5 px-3 font-semibold text-accent">{row.vehicle?.vehicleNumber || 'Deleted'}</td>
                        <td className="py-2.5 px-3">{row.fuelAmount} Liters</td>
                        <td className="py-2.5 px-3">{row.mileage.toLocaleString()} km</td>
                        <td className="py-2.5 px-3">₹{row.cost.toLocaleString()}</td>
                      </>
                    )}
                    {activeReport === 'drivers' && (
                      <>
                        <td className="py-2.5 px-3 font-semibold">{row.name}</td>
                        <td className="py-2.5 px-3 uppercase">{row.licenseNumber}</td>
                        <td className="py-2.5 px-3">{row.phone}</td>
                        <td className="py-2.5 px-3">{row.experience} Yrs</td>
                        <td className="py-2.5 px-3">₹{row.salary.toLocaleString()}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
