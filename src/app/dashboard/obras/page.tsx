// src/app/dashboard/obras/page.tsx
import { PropertyCard } from '@/components/features/PropertyCard';
import { mockProperties } from '@/lib/mockData';

export default function ObrasPage() {
  const obras = mockProperties.filter(propriedade => propriedade.type === 'obra');

  return (
    <div className="p-8 min-h-screen bg-gray-50">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Acompanhamento de Obras</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {obras.map((obra) => (
          <PropertyCard key={obra.id} property={obra} />
        ))}
      </div>
    </div>
  );
}