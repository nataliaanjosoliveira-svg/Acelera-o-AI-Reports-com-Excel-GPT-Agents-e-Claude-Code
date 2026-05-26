export default function PorscheDashboard() {
  const React = require('react');
  const { useState, useMemo } = React;
  const XLSX = require('xlsx');
  const { Card, CardContent } = require('@/components/ui/card');
  const { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } = require('@/components/ui/select');
  const { Input } = require('@/components/ui/input');
  const { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } = require('recharts');
  const { CarFront, Building2, CreditCard, TrendingUp } = require('lucide-react');

  const sampleData = [
    { porsche_model: '911 Carrera', model_year: 2024, city: 'São Paulo', payment_method: 'Financing', sale_price: 950000 },
    { porsche_model: 'Cayenne', model_year: 2023, city: 'Rio de Janeiro', payment_method: 'Cash', sale_price: 720000 },
    { porsche_model: 'Macan', model_year: 2024, city: 'São Paulo', payment_method: 'Financing', sale_price: 590000 },
    { porsche_model: 'Panamera', model_year: 2022, city: 'Curitiba', payment_method: 'Leasing', sale_price: 880000 },
    { porsche_model: 'Taycan', model_year: 2024, city: 'Belo Horizonte', payment_method: 'Cash', sale_price: 990000 },
    { porsche_model: 'Macan', model_year: 2023, city: 'São Paulo', payment_method: 'Credit', sale_price: 560000 },
    { porsche_model: '911 Carrera', model_year: 2022, city: 'Rio de Janeiro', payment_method: 'Financing', sale_price: 900000 },
    { porsche_model: 'Cayenne', model_year: 2024, city: 'Brasília', payment_method: 'Cash', sale_price: 780000 },
    { porsche_model: 'Macan', model_year: 2024, city: 'Curitiba', payment_method: 'Financing', sale_price: 610000 },
  ];

  const [data, setData] = useState(sampleData);
  const [filters, setFilters] = useState({
    model: 'all',
    year: 'all',
    city: 'all',
    payment: 'all',
  });

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const workbook = XLSX.read(evt.target.result, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      const normalized = jsonData.map((item) => ({
        porsche_model: item.porsche_model || item.PorscheModelSanitized || 'Unknown',
        model_year: item.model_year || item.ModelYearSanitized || 'N/A',
        city: item.city || item.CitySanitized || 'Unknown',
        payment_method: item.payment_method || item.PayMethodSanitized || 'Unknown',
        sale_price: Number(item.sale_price || item.SalesPriceSanitized || 0),
      }));

      setData(normalized);
    };

    reader.readAsBinaryString(file);
  };

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      return (
        (filters.model === 'all' || item.porsche_model === filters.model) &&
        (filters.year === 'all' || String(item.model_year) === filters.year) &&
        (filters.city === 'all' || item.city === filters.city) &&
        (filters.payment === 'all' || item.payment_method === filters.payment)
      );
    });
  }, [data, filters]);

  const uniqueValues = (key) => [...new Set(data.map((d) => d[key]))];

  const salesByCityAndModel = useMemo(() => {
    const grouped = {};

    filteredData.forEach((item) => {
      const key = `${item.city} - ${item.porsche_model}`;
      grouped[key] = (grouped[key] || 0) + 1;
    });

    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  const modelYearTrend = useMemo(() => {
    const grouped = {};

    filteredData.forEach((item) => {
      grouped[item.model_year] = (grouped[item.model_year] || 0) + 1;
    });

    return Object.entries(grouped)
      .map(([year, sales]) => ({ year, sales }))
      .sort((a, b) => a.year - b.year);
  }, [filteredData]);

  const popularCarsByCity = useMemo(() => {
    const grouped = {};

    filteredData.forEach((item) => {
      if (!grouped[item.city]) grouped[item.city] = {};
      grouped[item.city][item.porsche_model] = (grouped[item.city][item.porsche_model] || 0) + 1;
    });

    return Object.entries(grouped).map(([city, models]) => {
      const topModel = Object.entries(models).sort((a, b) => b[1] - a[1])[0];
      return {
        city,
        model: topModel?.[0],
        sales: topModel?.[1],
      };
    });
  }, [filteredData]);

  const totalSales = filteredData.length;
  const totalRevenue = filteredData.reduce((acc, item) => acc + item.sale_price, 0);

  return (
    <div className="min-h-screen bg-black text-white p-8 font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),transparent_40%)] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 border-b border-white/10 pb-6">
          <div>
            <p className="uppercase tracking-[0.4em] text-white/50 text-xs mb-2">Porsche Brasil Analytics</p>
            <h1 className="text-5xl font-light tracking-tight">Luxury Sales Intelligence</h1>
            <p className="text-white/60 mt-3 max-w-2xl leading-relaxed">
              Uma experiência analítica refinada para compreender padrões de vendas, tendências de modelos e comportamento regional da Porsche no Brasil.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-3xl p-5 backdrop-blur-md shadow-2xl">
            <p className="text-sm text-white/60 mb-3">Upload do dataset (.xlsx)</p>
            <Input type="file" accept=".xlsx,.xls" onChange={handleUpload} className="bg-black border-white/20" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <FilterCard title="Modelo da Porsche">
            <Select onValueChange={(v) => setFilters({ ...filters, model: v })}>
              <SelectTrigger className="bg-black border-white/20 text-white">
                <SelectValue placeholder="Selecionar modelo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {uniqueValues('porsche_model').map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterCard>

          <FilterCard title="Model Year">
            <Select onValueChange={(v) => setFilters({ ...filters, year: v })}>
              <SelectTrigger className="bg-black border-white/20 text-white">
                <SelectValue placeholder="Selecionar ano" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {uniqueValues('model_year').map((item) => (
                  <SelectItem key={item} value={String(item)}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterCard>

          <FilterCard title="City">
            <Select onValueChange={(v) => setFilters({ ...filters, city: v })}>
              <SelectTrigger className="bg-black border-white/20 text-white">
                <SelectValue placeholder="Selecionar cidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                {uniqueValues('city').map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterCard>

          <FilterCard title="Pay Method">
            <Select onValueChange={(v) => setFilters({ ...filters, payment: v })}>
              <SelectTrigger className="bg-black border-white/20 text-white">
                <SelectValue placeholder="Selecionar método" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {uniqueValues('payment_method').map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterCard>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          <KpiCard icon={<CarFront size={22} />} title="Total de Veículos" value={totalSales} />
          <KpiCard icon={<TrendingUp size={22} />} title="Receita Total" value={`R$ ${totalRevenue.toLocaleString('pt-BR')}`} />
          <KpiCard icon={<Building2 size={22} />} title="Cidades Ativas" value={uniqueValues('city').length} />
          <KpiCard icon={<CreditCard size={22} />} title="Métodos de Pagamento" value={uniqueValues('payment_method').length} />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Card className="bg-white/5 border border-white/10 rounded-3xl shadow-2xl backdrop-blur-md">
            <CardContent className="p-6">
              <div className="mb-6">
                <h2 className="text-2xl font-light">Principais modelos vendidos por cidade</h2>
                <p className="text-white/50 mt-1 text-sm">Distribuição estratégica das vendas premium.</p>
              </div>

              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={salesByCityAndModel}>
                  <XAxis dataKey="name" stroke="#aaa" />
                  <YAxis stroke="#aaa" />
                  <Tooltip />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#d4af37" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-white/5 border border-white/10 rounded-3xl shadow-2xl backdrop-blur-md">
            <CardContent className="p-6">
              <div className="mb-6">
                <h2 className="text-2xl font-light">Ano de modelo com maior saída</h2>
                <p className="text-white/50 mt-1 text-sm">Performance temporal e preferência de mercado.</p>
              </div>

              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={modelYearTrend}>
                  <XAxis dataKey="year" stroke="#aaa" />
                  <YAxis stroke="#aaa" />
                  <Tooltip />
                  <Line type="monotone" dataKey="sales" stroke="#ffffff" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-gradient-to-br from-white/10 to-white/5 border border-white/10 rounded-3xl shadow-2xl overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-light">Insights de carros populares por cidade</h2>
                <p className="text-white/50 mt-1 text-sm">Leitura executiva das preferências regionais.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {popularCarsByCity.map((item, index) => (
                <div key={index} className="rounded-3xl border border-white/10 bg-black/40 p-5 hover:bg-white/10 transition-all duration-300">
                  <p className="uppercase tracking-[0.3em] text-xs text-white/40">Cidade</p>
                  <h3 className="text-3xl font-light mt-2">{item.city}</h3>

                  <div className="mt-6 space-y-2">
                    <p className="text-white/50 text-sm">Modelo mais vendido</p>
                    <p className="text-xl">{item.model}</p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-white/50">Volume de vendas</span>
                    <span className="text-2xl font-semibold">{item.sales}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="text-center text-white/30 text-xs tracking-[0.3em] pt-4">
          PORSCHE BRAZIL • PREMIUM ANALYTICS EXPERIENCE
        </div>
      </div>
    </div>
  );
}

function FilterCard({ title, children }) {
  const { Card, CardContent } = require('@/components/ui/card');

  return (
    <Card className="bg-white/5 border border-white/10 rounded-3xl shadow-xl backdrop-blur-md">
      <CardContent className="p-5 space-y-3">
        <p className="uppercase tracking-[0.25em] text-xs text-white/40">{title}</p>
        {children}
      </CardContent>
    </Card>
  );
}

function KpiCard({ icon, title, value }) {
  const { Card, CardContent } = require('@/components/ui/card');

  return (
    <Card className="bg-gradient-to-br from-white/10 to-black border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-[#d4af37]">
            {icon}
          </div>
        </div>

        <div className="mt-6">
          <p className="text-white/50 text-sm">{title}</p>
          <h3 className="text-3xl font-light mt-2 break-words">{value}</h3>
        </div>
      </CardContent>
    </Card>
  );
}
