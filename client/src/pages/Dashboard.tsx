import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, PieChart, Banknote, PiggyBank, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useMembers, useShares, useLoans, useSavings, useTransactions } from "@/hooks/use-coop";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function Dashboard() {
  const { data: members } = useMembers();
  const { data: shares } = useShares();
  const { data: loans } = useLoans();
  const { data: savings } = useSavings();
  const { data: transactions } = useTransactions();

  // Calculate totals
  const totalMembers = members?.length || 0;
  const totalShares = shares?.reduce((acc, curr) => acc + (curr.amount * curr.quantity), 0) || 0;
  const totalLoans = loans?.reduce((acc, curr) => acc + curr.amount, 0) || 0;
  const totalSavings = savings?.reduce((acc, curr) => acc + curr.amount, 0) || 0;

  // Chart data mock (in reality would process transactions)
  const chartData = [
    { name: 'জানুয়ারি', আয়: 4000, ব্যয়: 2400 },
    { name: 'ফেব্রুয়ারি', আয়: 3000, ব্যয়: 1398 },
    { name: 'মার্চ', আয়: 2000, ব্যয়: 9800 },
    { name: 'এপ্রিল', আয়: 2780, ব্যয়: 3908 },
    { name: 'মে', আয়: 1890, ব্যয়: 4800 },
    { name: 'জুন', আয়: 2390, ব্যয়: 3800 },
  ];

  return (
    <div className="p-6 md:p-8 space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-bold text-foreground">ড্যাশবোর্ড</h2>
        <p className="text-muted-foreground mt-2">আপনার সমবায়ের সার্বিক অবস্থা একনজরে দেখুন</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="মোট সদস্য"
          value={totalMembers.toString()}
          icon={Users}
          color="bg-blue-500/10 text-blue-600"
          trend="+৫ জন এই মাসে"
        />
        <StatsCard
          title="মোট শেয়ার মূলধন"
          value={`৳ ${totalShares.toLocaleString()}`}
          icon={PieChart}
          color="bg-purple-500/10 text-purple-600"
          trend="+২.৫% বৃদ্ধি"
        />
        <StatsCard
          title="মোট ঋণ বিতরণ"
          value={`৳ ${totalLoans.toLocaleString()}`}
          icon={Banknote}
          color="bg-orange-500/10 text-orange-600"
          trend="৩টি নতুন ঋণ"
        />
        <StatsCard
          title="মোট সঞ্চয়"
          value={`৳ ${totalSavings.toLocaleString()}`}
          icon={PiggyBank}
          color="bg-green-500/10 text-green-600"
          trend="+১২% বৃদ্ধি"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Income Expense Chart */}
        <Card className="lg:col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl">আয় ও ব্যয় বিশ্লেষণ</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: 'transparent' }}
                />
                <Bar dataKey="আয়" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="ব্যয়" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl">সাম্প্রতিক লেনদেন</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {transactions?.slice(0, 5).map((trx, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${trx.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {trx.type === 'income' ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{trx.description || trx.category}</p>
                      <p className="text-xs text-muted-foreground">{new Date(trx.date || "").toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className={`font-semibold ${trx.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {trx.type === 'income' ? '+' : '-'}৳{trx.amount}
                  </span>
                </div>
              )) || (
                <div className="text-center py-8 text-muted-foreground text-sm">কোন লেনদেন পাওয়া যায়নি</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, color, trend }: any) {
  return (
    <Card className="shadow-sm hover:shadow-md transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <h3 className="text-2xl font-bold mt-2">{value}</h3>
          </div>
          <div className={`p-3 rounded-xl ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full">{trend}</span>
          <span>গত মাসের তুলনায়</span>
        </div>
      </CardContent>
    </Card>
  );
}
