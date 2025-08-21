'use client';

import Link from 'next/link';
import { useScreens } from '@/hooks/useScreens';
import AuthProvider from '@/components/AuthProvider';

export default function Home() {
  const { data: screens, isLoading } = useScreens();

  return (
    <AuthProvider>
      {() => (
        <div className="min-h-screen p-6">
          <div className="max-w-3xl mx-auto space-y-8">
            <header className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">Screen Play</h1>
              <Link href="/admin" className="px-3 py-1 border rounded">Admin</Link>
            </header>

            <section>
              <h2 className="font-semibold mb-2">All Displays</h2>
              {isLoading ? (
                <div className="text-sm text-gray-500">Loading...</div>
              ) : (
                <div className="border rounded">
                  {screens.length === 0 ? (
                    <div className="p-3 text-sm text-gray-500">No displays yet. Go to Admin to add one.</div>
                  ) : (
                    <ul className="divide-y">
                      {screens.map((s) => (
                        <li key={s.id} className="flex items-center justify-between p-3">
                          <div>
                            <div className="font-medium">{s.name}</div>
                            <div className="text-sm text-gray-500">ID: {s.id} • Status: {s.status}</div>
                          </div>
                          <Link href={`/display/${s.id}`} className="px-2 py-1 border rounded">Open</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </AuthProvider>
  );
}
