import WeeklyEarningsTable from '@/components/WeeklyEarningsTable';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50" dir="rtl">
      <div className="container mx-auto px-4 py-8">
        <WeeklyEarningsTable />
      </div>
    </main>
  );
}
